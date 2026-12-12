import assert from "node:assert/strict";
import { createServer, request as httpRequest } from "node:http";
import test from "node:test";
import express from "express";
import { createSimJobs, parseProgress, parseSimcReport, SimQueueFullError, simSwapKey, validateSimPost } from "./simJobs.js";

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

test("baseline and swapped sims keep distinct cache keys", async () => {
  const head = { slot: "head", itemId: 10, itemLevel: 280 };
  const otherItem = { slot: "head", itemId: 11, itemLevel: 280 };
  const hands = { slot: "hands", itemId: 3, itemLevel: 200 };
  assert.equal(simSwapKey(null), "baseline");
  assert.equal(simSwapKey([]), "baseline");
  assert.equal(simSwapKey(head), "head:10:280");
  assert.equal(simSwapKey([head]), "head:10:280");
  assert.equal(simSwapKey({ slot: "offHand", itemId: 4 }), "offHand:4:");
  assert.equal(simSwapKey([hands, head]), simSwapKey([head, hands]));
  assert.equal(simSwapKey([hands, head]), "hands:3:200,head:10:280");
  assert.notEqual(simSwapKey(null), simSwapKey(head));
  assert.notEqual(simSwapKey(head), simSwapKey({ ...head, itemLevel: 281 }));
  assert.notEqual(simSwapKey(head), simSwapKey(otherItem));
  assert.equal(simSwapKey({ ...head, enchantId: 7334 }), "head:10:280:7334");
  assert.equal(simSwapKey({ ...head, enchantId: null }), "head:10:280:none");
  assert.notEqual(simSwapKey(head), simSwapKey({ ...head, enchantId: 7334 }));
  assert.notEqual(simSwapKey({ ...head, enchantId: 7334 }), simSwapKey({ ...head, enchantId: 8689 }));

  const built = [];
  const jobs = createSimJobs({
    now: () => 1_700_000_000_000,
    fetchCharacter: async () => ({ game: "midnight" }),
    buildSimcProfile: (_character, swap) => {
      built.push(swap);
      return "profile";
    },
    runSimulation: async () => report,
  });
  const baseline = jobs.enqueue(character("Liadra"));
  const swapped = jobs.enqueue({ ...character("Liadra"), swap: head });
  const sameSwap = jobs.enqueue({ ...character("Liadra"), swap: { ...head } });
  const different = jobs.enqueue({ ...character("Liadra"), swap: otherItem });
  assert.notEqual(swapped.jobId, baseline.jobId);
  assert.equal(sameSwap.jobId, swapped.jobId);
  assert.notEqual(different.jobId, swapped.jobId);
  assert.deepEqual(jobs.get(baseline.jobId).body.swaps, []);

  const settled = await waitFor(() => {
    const job = jobs.get(swapped.jobId).body;
    return job.status === "done" && built.length >= 2 ? job : null;
  });
  assert.deepEqual(built.slice(0, 2), [[], [head]]);
  assert.deepEqual(settled.swaps, [head]);
  assert.deepEqual(settled.result.swaps, [head]);
  assert.deepEqual(jobs.get(baseline.jobId).body.result.swaps, []);

  const forward = jobs.enqueue({ ...character("Ordered"), swaps: [hands, head] });
  const reversed = jobs.enqueue({ ...character("Ordered"), swaps: [head, hands] });
  assert.equal(reversed.jobId, forward.jobId);
});

function simBody(swap, game = "midnight") {
  return {
    region: "us",
    realm: game === "forever" ? "" : "Area 52",
    name: "Liadra",
    game,
    ...(swap === undefined ? {} : { swap }),
  };
}

function postSim(port, body) {
  return new Promise((resolve, reject) => {
    const payload = Buffer.from(JSON.stringify(body));
    const req = httpRequest({
      hostname: "127.0.0.1",
      port,
      path: "/api/sim",
      method: "POST",
      headers: {
        "content-type": "application/json",
        "content-length": payload.length,
      },
    }, (res) => {
      const chunks = [];
      res.on("data", (chunk) => chunks.push(chunk));
      res.on("end", () => {
        const text = Buffer.concat(chunks).toString("utf8");
        resolve({ status: res.statusCode, json: text ? JSON.parse(text) : null });
      });
    });
    req.on("error", reject);
    req.write(payload);
    req.end();
  });
}

async function withSimServer(run) {
  const app = express();
  app.use(express.json());
  app.post("/api/sim", (req, res) => {
    const parsed = validateSimPost(req.body ?? {});
    if (parsed.error) {
      res.status(400).json({ error: parsed.error });
      return;
    }
    res.status(202).json({ swaps: parsed.swaps ?? [] });
  });
  const server = createServer(app);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  try {
    return await run(server.address().port);
  } finally {
    await new Promise((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
  }
}

test("POST /api/sim rejects a malformed swap", async () => {
  await withSimServer(async (port) => {
    const rejected = [
      [simBody({ slot: "bag", itemId: 1 }), "Invalid swap slot"],
      [simBody({ slot: "ranged", itemId: 1 }), "Invalid swap slot"],
      [simBody({ slot: "head", itemId: 0 }), "Invalid swap item"],
      [simBody({ slot: "head", itemId: -3 }), "Invalid swap item"],
      [simBody({ slot: "head", itemId: 1.2 }), "Invalid swap item"],
      [simBody({ slot: "head" }), "Invalid swap item"],
      [simBody({ slot: "head", itemId: 5, itemLevel: 0 }), "Invalid swap item level"],
      [simBody({ slot: "head", itemId: 5, itemLevel: 1001 }), "Invalid swap item level"],
      [simBody({ slot: "head", itemId: 5, itemLevel: 2.5 }), "Invalid swap item level"],
      [simBody({ slot: "head", itemId: 5, enchantId: 0 }), "Invalid swap enchant"],
      [simBody({ slot: "head", itemId: 5, enchantId: -1 }), "Invalid swap enchant"],
      [simBody({ slot: "head", itemId: 5, enchantId: 1.5 }), "Invalid swap enchant"],
      [simBody({ slot: "head", itemId: 5, enchantId: "7334" }), "Invalid swap enchant"],
      [simBody("sword"), "Invalid swap"],
      [simBody([]), "Invalid swap"],
      [{ ...simBody(undefined), swaps: [{ slot: "head", itemId: 1 }, { slot: "head", itemId: 2 }] }, "Duplicate swap slot"],
      [{ ...simBody(undefined), swaps: "head" }, "Invalid swaps"],
    ];
    for (const [body, error] of rejected) {
      const response = await postSim(port, body);
      assert.equal(response.status, 400, error);
      assert.deepEqual(response.json, { error });
    }

    const omitted = await postSim(port, simBody(undefined));
    const explicitNull = await postSim(port, simBody(null));
    const withoutLevel = await postSim(port, simBody({ slot: "head", itemId: 5 }));
    const withLevel = await postSim(port, simBody({ slot: "head", itemId: 5, itemLevel: 1000 }));
    const ranged = await postSim(port, simBody({ slot: "ranged", itemId: 8 }, "forever"));
    const many = await postSim(port, {
      ...simBody(undefined),
      swaps: [
        { slot: "hands", itemId: 3, itemLevel: 200 },
        { slot: "head", itemId: 5 },
      ],
    });
    assert.deepEqual(omitted, { status: 202, json: { swaps: [] } });
    assert.deepEqual(explicitNull, { status: 202, json: { swaps: [] } });
    assert.deepEqual(withoutLevel, { status: 202, json: { swaps: [{ slot: "head", itemId: 5 }] } });
    assert.deepEqual(withLevel, { status: 202, json: { swaps: [{ slot: "head", itemId: 5, itemLevel: 1000 }] } });
    const carried = await postSim(port, simBody({ slot: "mainHand", itemId: 259951 }));
    const replacedEnchant = await postSim(port, simBody({ slot: "mainHand", itemId: 259951, enchantId: 8689 }));
    const clearedEnchant = await postSim(port, simBody({ slot: "mainHand", itemId: 259951, enchantId: null }));
    assert.deepEqual(carried, { status: 202, json: { swaps: [{ slot: "mainHand", itemId: 259951 }] } });
    assert.deepEqual(replacedEnchant, { status: 202, json: { swaps: [{ slot: "mainHand", itemId: 259951, enchantId: 8689 }] } });
    assert.deepEqual(clearedEnchant, { status: 202, json: { swaps: [{ slot: "mainHand", itemId: 259951, enchantId: null }] } });
    assert.deepEqual(ranged, { status: 202, json: { swaps: [{ slot: "ranged", itemId: 8 }] } });
    assert.deepEqual(many, {
      status: 202,
      json: {
        swaps: [
          { slot: "hands", itemId: 3, itemLevel: 200 },
          { slot: "head", itemId: 5 },
        ],
      },
    });
  });
});
