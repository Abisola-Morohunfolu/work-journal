import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import { buildApiApp } from "./app";
import { getApiRuntimeConfig } from "./config";
import { getDatabasePoolConfig, verifyDatabaseConnection } from "./db";
import * as schema from "./db/schema";
import { createDatabaseWorkspaceBootstrapService } from "./workspace/service";

export async function startApiServer(
  env: NodeJS.ProcessEnv = process.env,
): Promise<Awaited<ReturnType<typeof buildApiApp>>> {
  const config = getApiRuntimeConfig(env);
  const databasePool = new Pool(
    getDatabasePoolConfig({
      databaseSslMode: config.databaseSslMode,
      databaseUrl: config.databaseUrl
    })
  );
  const database = drizzle(databasePool, {
    schema
  });
  const app = await buildApiApp({
    env,
    logger: config.nodeEnv !== "test",
    workspaceBootstrapService: createDatabaseWorkspaceBootstrapService(database)
  });

  app.addHook("onClose", async () => {
    await databasePool.end();
  });

  try {
    await verifyDatabaseConnection(databasePool);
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
