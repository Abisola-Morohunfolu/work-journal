import { buildApiApp } from "./app";
import { getApiRuntimeConfig } from "./config";

export async function startApiServer(
  env: NodeJS.ProcessEnv = process.env
): Promise<ReturnType<typeof buildApiApp>> {
  const config = getApiRuntimeConfig(env);
  const app = buildApiApp({
    logger: config.nodeEnv !== "test"
  });

  try {
    await app.listen({
      host: config.host,
      port: config.port
    });
  } catch (error) {
    await app.close();
    throw error;
  }

  return app;
}
