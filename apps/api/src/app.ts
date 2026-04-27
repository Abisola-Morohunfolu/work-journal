import Fastify from "fastify";

import { getApiAuthRuntimeConfig } from "./auth/config";
import { createApiAuthService } from "./auth/service";
import {
  createInMemoryPlatformJobQueueService,
  type PlatformJobQueueService
} from "./queue/service";
import { getHealthSnapshot } from "./routes/health";
import { v1Routes } from "./routes/v1";
import {
  createInMemoryWorkspaceBootstrapService,
  type WorkspaceBootstrapService
} from "./workspace/service";

export interface BuildApiAppOptions {
  env?: NodeJS.ProcessEnv;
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
  const app = Fastify({
    logger: options.logger ?? false
  });

  app.get("/health", () => {
    return getHealthSnapshot(now);
  });

  await authService.register(app);

  app.register(v1Routes, {
    authService,
    platformJobQueueService,
    workspaceBootstrapService,
    prefix: "/api/v1",
    now
  });

  return app;
}
