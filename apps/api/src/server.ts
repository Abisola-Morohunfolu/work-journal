import { buildApiApp } from "./app";
import { getApiRuntimeConfig } from "./config";
import { createDatabasePool, verifyDatabaseConnection } from "./db";

export async function startApiServer(
  env: NodeJS.ProcessEnv = process.env,
): Promise<Awaited<ReturnType<typeof buildApiApp>>> {
  const config = getApiRuntimeConfig(env);
  const database = createDatabasePool({
    databaseSslMode: config.databaseSslMode,
    databaseUrl: config.databaseUrl,
  });
  const app = await buildApiApp({
    env,
    logger: config.nodeEnv !== "test",
  });

  app.addHook("onClose", async () => {
    await database.end();
  });

  try {
    await verifyDatabaseConnection(database);
    app.log.info("connected to postgres");
    await app.listen({
      host: config.host,
      port: config.port,
    });
  } catch (error) {
    await app.close();
    throw error;
  }

  return app;
}
