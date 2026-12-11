import { execFile } from "node:child_process";

const versionPattern = /SimulationCraft\s+(\S+)/;

let cachedVersion;
let pending;

function versionFromOutput(stdout, stderr) {
  const match = `${stdout ?? ""}\n${stderr ?? ""}`.match(versionPattern);
  return match?.[1] ?? null;
}

function runSimc() {
  return new Promise((resolve) => {
    execFile("simc", [], { timeout: 5000 }, (_error, stdout, stderr) => {
      resolve(versionFromOutput(stdout, stderr));
    });
  });
}

export function getSimcVersion() {
  if (cachedVersion !== undefined) return Promise.resolve(cachedVersion);
  if (!pending) {
    pending = runSimc()
      .then((version) => {
        if (version !== null) cachedVersion = version;
        return version;
      })
      .finally(() => {
        pending = null;
      });
  }
  return pending;
}
