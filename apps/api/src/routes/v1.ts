import type { FastifyPluginAsync } from "fastify";

import type { ApiAuthService } from "../auth/service";
import type { ApiHealthService } from "../health";
import { authRoutes } from "./auth";
import { jobRoutes } from "./jobs";
import { workspaceRoutes } from "./workspace";
import type { PlatformJobQueueService } from "../queue/service";
import type { WorkspaceBootstrapService } from "../workspace/service";

export interface V1RoutesOptions {
  authService: ApiAuthService;
  healthService: ApiHealthService;
  platformJobQueueService: PlatformJobQueueService;
  workspaceBootstrapService: WorkspaceBootstrapService;
}

export const v1Routes: FastifyPluginAsync<V1RoutesOptions> = async (
  app,
  options
) => {
  app.get("/health", () => {
    return options.healthService.getLivenessSnapshot();
  });

  app.get("/ready", async (_request, reply) => {
    const snapshot = await options.healthService.getReadinessSnapshot();

    reply.status(snapshot.status === "ok" ? 200 : 503);

    return snapshot;
  });

  await app.register(authRoutes, {
    authService: options.authService,
    workspaceBootstrapService: options.workspaceBootstrapService,
    prefix: "/auth"
  });

  await app.register(workspaceRoutes, {
    authService: options.authService,
    workspaceBootstrapService: options.workspaceBootstrapService,
    prefix: "/workspace"
  });

  await app.register(jobRoutes, {
    authService: options.authService,
    platformJobQueueService: options.platformJobQueueService,
    workspaceBootstrapService: options.workspaceBootstrapService,
    prefix: "/jobs"
  });
};
