import Fastify, { type FastifyError } from "fastify";

import { getApiAuthRuntimeConfig } from "./auth/config";
import { createApiAuthService } from "./auth/service";
import { createApiHealthService, type ApiHealthService } from "./health";
import { createApiFastifyLoggerOptions } from "./logging";
import {
  createInMemoryPlatformJobQueueService,
  type PlatformJobQueueService
} from "./queue/service";
import { v1Routes } from "./routes/v1";
import {
  createInMemoryWorkspaceBootstrapService,
  type WorkspaceBootstrapService
} from "./workspace/service";

export interface BuildApiAppOptions {
  env?: NodeJS.ProcessEnv;
  healthService?: ApiHealthService;
  logger?: boolean;
  now?: () => Date;
  platformJobQueueService?: PlatformJobQueueService;
  workspaceBootstrapService?: WorkspaceBootstrapService;
}

export async function buildApiApp(options: BuildApiAppOptions = {}) {
  const now = options.now ?? (() => new Date());
  const authService = createApiAuthService(
    getApiAuthRuntimeConfig(options.env ?? process.env)
  );
  const workspaceBootstrapService =
    options.workspaceBootstrapService ??
    createInMemoryWorkspaceBootstrapService();
  const platformJobQueueService =
    options.platformJobQueueService ??
    createInMemoryPlatformJobQueueService();
  const healthService =
    options.healthService ?? createApiHealthService({ now });
  const logger = createApiFastifyLoggerOptions(options.logger ?? false);
  const app = logger ? Fastify({ logger }) : Fastify();

  app.get("/health", () => {
    return healthService.getLivenessSnapshot();
  });

  app.get("/ready", async (_request, reply) => {
    const snapshot = await healthService.getReadinessSnapshot();

    reply.status(snapshot.status === "ok" ? 200 : 503);

    return snapshot;
  });

  await authService.register(app);

  app.setErrorHandler((error: FastifyError, request, reply) => {
    request.log.error(
      {
        err: error,
        event: "api.request.failed",
        requestId: request.id
      },
      "request failed"
    );

    const statusCode =
      typeof error.statusCode === "number" && error.statusCode >= 400
        ? error.statusCode
        : 500;

    void reply.status(statusCode).send({
      message: statusCode >= 500 ? "Internal server error" : error.message,
      requestId: request.id
    });
  });

  app.register(v1Routes, {
    authService,
    healthService,
    platformJobQueueService,
    workspaceBootstrapService,
    prefix: "/api/v1"
  });

  return app;
}
