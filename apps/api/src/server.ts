import { createQueueClient } from "@work-journal/queue";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import { buildApiApp } from "./app";
import { getApiRuntimeConfig } from "./config";
import { getDatabasePoolConfig, verifyDatabaseConnection } from "./db";
import * as schema from "./db/schema";
import {
  createApiHealthService,
  type ApiHealthCheckSnapshot
} from "./health";
import { logApiEvent } from "./logging";
import { createPgBossPlatformJobQueueService } from "./queue/service";
import { createDatabaseWorkspaceBootstrapService } from "./workspace/service";

export async function startApiServer(
  env: NodeJS.ProcessEnv = process.env,
): Promise<Awaited<ReturnType<typeof buildApiApp>>> {
  const config = getApiRuntimeConfig(env);
  let queueCheck: ApiHealthCheckSnapshot = {
    detail: "queue client not started",
    status: "error"
  };
  const databasePool = new Pool(
    getDatabasePoolConfig({
      databaseSslMode: config.databaseSslMode,
      databaseUrl: config.databaseUrl
    })
  );
  const database = drizzle(databasePool, {
    schema
  });
  const queueClient = createQueueClient({
    databaseUrl: config.databaseUrl,
    queueSchema: config.queueSchema
  });
  const healthService = createApiHealthService({
    checkDatabase: async () => {
      await verifyDatabaseConnection(databasePool);
    },
    getQueueCheck: () => queueCheck
  });
  const app = await buildApiApp({
    env,
    healthService,
    logger: config.nodeEnv !== "test",
    platformJobQueueService: createPgBossPlatformJobQueueService(queueClient),
    workspaceBootstrapService: createDatabaseWorkspaceBootstrapService(database)
  });

  app.addHook("onClose", async () => {
    queueCheck = {
      detail: "queue client stopped",
      status: "error"
    };
    await queueClient.stop();
    await databasePool.end();
  });

  try {
    logApiEvent("info", "api.process.starting", {
      host: config.host,
      nodeEnv: config.nodeEnv,
      port: config.port,
      queueSchema: config.queueSchema
    });
    await verifyDatabaseConnection(databasePool);
    logApiEvent("info", "api.database.connected");
    await queueClient.start();
    queueCheck = {
      detail: "queue client started",
      status: "ok"
    };
    logApiEvent("info", "api.queue.ready", {
      queueSchema: config.queueSchema
    });
    const address = await app.listen({
      host: config.host,
      port: config.port,
    });
    logApiEvent("info", "api.process.started", {
      address
    });
  } catch (error) {
    await app.close();
    throw error;
  }

  return app;
}
