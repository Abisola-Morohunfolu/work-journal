import { logApiEvent, serializeApiError } from "./logging";
import { startApiServer } from "./server";

async function main() {
  const app = await startApiServer();
  let shuttingDown = false;

  const shutdown = async (signal: string) => {
    if (shuttingDown) {
      return;
    }

    shuttingDown = true;
    logApiEvent("info", "api.process.shutdown_requested", {
      signal
    });
    await app.close();
    logApiEvent("info", "api.process.stopped", {
      signal
    });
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
  logApiEvent("error", "api.process.crashed", {
    error: serializeApiError(error)
  });
  process.exitCode = 1;
});
