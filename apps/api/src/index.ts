import { startApiServer } from "./server";

void startApiServer().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});

