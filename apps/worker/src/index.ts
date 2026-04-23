import { startWorkerProcess } from "./process";

async function main() {
  const handle = await startWorkerProcess();
  let shuttingDown = false;

  const shutdown = async (signal: string) => {
    if (shuttingDown) {
      return;
    }

    shuttingDown = true;
    console.info(`[worker] received ${signal}, shutting down`);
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
  console.error(error);
  process.exitCode = 1;
});

