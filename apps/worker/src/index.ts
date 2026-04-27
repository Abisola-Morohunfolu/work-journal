import { startWorkerProcess } from "./process";
import { logWorkerEvent, serializeWorkerError } from "./logging";

async function main() {
  const handle = await startWorkerProcess();
  let shuttingDown = false;

  const shutdown = async (signal: string) => {
    if (shuttingDown) {
      return;
    }

    shuttingDown = true;
    logWorkerEvent("info", "worker.process.shutdown_requested", {
      signal
    });
    await handle.stop();
    process.exitCode = 0;
  };

  process.on("SIGINT", () => {
    void shutdown("SIGINT");
  });

  process.on("SIGTERM", () => {
    void shutdown("SIGTERM");
  });
}

void main().catch((error: unknown) => {
  logWorkerEvent("error", "worker.process.crashed", {
    error: serializeWorkerError(error)
  });
  process.exitCode = 1;
});
