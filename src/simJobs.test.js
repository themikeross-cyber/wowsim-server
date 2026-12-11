import assert from "node:assert/strict";
import test from "node:test";
import { createSimJobs, parseProgress, parseSimcReport, SimQueueFullError } from "./simJobs.js";

const report = {
  version: "1210-01",
  sim: {
    options: { iterations: 1000 },
    players: [
      {
        name: "Liadra",
        collected_data: {
          dps: { mean: 15234.5, mean_std_dev: 42.25, count: 1000 },
          fight_length: { mean: 300 },
        },
      },
      {
        name: "Other",
        collected_data: {
          dps: { mean: 1, mean_std_dev: 0 },
        },
      },
    ],
  },
};

test("reads DPS from the first player in a json2 report", () => {
  assert.deepEqual(parseSimcReport(report), {
    dps: 15234.5,
    dpsError: 42.25,
    iterations: 1000,
    fightLength: 300,
    simcVersion: "1210-01",
  });
  assert.equal(parseSimcReport({ sim: { players: [] } }), null);
});

test("parses the latest N/M progress line", () => {
  assert.equal(parseProgress("Generating Baseline: 250/1000 [25%]\n"), 25);
  assert.equal(parseProgress("1/1000\n500/1000\n"), 50);
  assert.equal(parseProgress("Simulating: 1000/1000"), 100);
  assert.equal(parseProgress("nothing to count"), null);
  assert.equal(parseProgress("1/0"), null);
});

function character(name, realm = "Area 52") {
  return { region: "us", realm, name, game: "midnight" };
}

async function waitFor(read) {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const value = read();
    if (value) return value;
    await new Promise((resolve) => setImmediate(resolve));
  }
  throw new Error("job did not settle");
}

test("reuses a running job and a recent successful job for the same character", async () => {
  let releaseFetch;
  const gate = new Promise((resolve) => {
    releaseFetch = resolve;
  });
  const running = createSimJobs({
    fetchCharacter: () => gate,
    buildSimcProfile: () => "profile",
    runSimulation: async () => report,
  });

  const first = running.enqueue(character("Liadra"));
  const again = running.enqueue(character("liadra", "area 52"));
  assert.equal(again.jobId, first.jobId);
  assert.equal(running.get(first.jobId).body.status, "running");
  assert.equal(running.get(first.jobId).body.stage, "Fetching character");
  releaseFetch({ game: "midnight" });

  let clock = 1_700_000_000_000;
  const finished = createSimJobs({
    now: () => clock,
    fetchCharacter: async () => ({ game: "midnight" }),
    buildSimcProfile: () => "profile",
    runSimulation: async () => report,
  });
  const done = finished.enqueue(character("Liadra"));
  const settled = await waitFor(() => {
    const job = finished.get(done.jobId).body;
    return job.status === "done" ? job : null;
  });
  assert.equal(settled.progress, 100);
  assert.equal(settled.result.dps, 15234.5);
  assert.equal(finished.enqueue(character("LIADRA")).jobId, done.jobId);

  clock += 10 * 60 * 1000 + 1;
  const later = finished.enqueue(character("Liadra"));
  assert.notEqual(later.jobId, done.jobId);
});

test("rejects a sixth waiting job and still reuses a character already in the queue", async () => {
  const blockers = [];
  const jobs = createSimJobs({
    fetchCharacter: () => new Promise((resolve) => {
      blockers.push(resolve);
    }),
    buildSimcProfile: () => "profile",
    runSimulation: async () => report,
  });

  const ids = [];
  for (let index = 0; index < 6; index += 1) {
    ids.push(jobs.enqueue(character(`Toon${index}`, `Realm ${index}`)).jobId);
  }

  assert.equal(jobs.get(ids[0]).body.status, "running");
  assert.equal(jobs.get(ids[0]).body.queuePosition, 0);
  assert.equal(jobs.get(ids[1]).body.status, "queued");
  assert.equal(jobs.get(ids[1]).body.queuePosition, 1);
  assert.equal(jobs.get(ids[5]).body.queuePosition, 5);
  assert.throws(
    () => jobs.enqueue(character("Extra", "Somewhere")),
    (error) => error instanceof SimQueueFullError && error.status === 429,
  );
  assert.equal(jobs.enqueue(character("Toon3", "Realm 3")).jobId, ids[3]);

  for (const release of blockers) release({ game: "midnight" });
});

test("simulating progress ignores a lower parsed value", async () => {
  let reportProgress;
  const jobs = createSimJobs({
    fetchCharacter: async () => ({ game: "midnight" }),
    buildSimcProfile: () => "profile",
    runSimulation: (_profile, onProgress) => new Promise(() => {
      reportProgress = onProgress;
    }),
  });

  const { jobId } = jobs.enqueue(character("Liadra"));
  await waitFor(() => (reportProgress ? true : null));
  reportProgress(40);
  reportProgress(10);
  assert.equal(jobs.get(jobId).body.progress, 40);
  assert.equal(jobs.get(jobId).body.stage, "Simulating");
  reportProgress(70);
  assert.equal(jobs.get(jobId).body.progress, 70);
});

test("a finished sim is saved once for each signed-in user", async () => {
  const saved = [];
  const jobs = createSimJobs({
    fetchCharacter: async () => ({ game: "midnight" }),
    buildSimcProfile: () => "profile",
    runSimulation: async () => report,
    onSimFinished: (job) => {
      saved.push(job.userIds.slice());
    },
  });

  const first = jobs.enqueue({ ...character("Liadra"), userId: 4 });
  await waitFor(() => (saved.length > 0 ? true : null));
  assert.deepEqual(saved, [[4]]);
  assert.equal(jobs.get(first.jobId).body.status, "done");

  jobs.enqueue({ ...character("Liadra"), userId: 4 });
  jobs.enqueue({ ...character("Liadra"), userId: 9 });
  await waitFor(() => (saved.length > 1 ? true : null));
  assert.deepEqual(saved, [[4], [9]]);
});
