import type { FastifyPluginAsync } from "fastify";

import type { ApiAuthService } from "../auth/service";
import { authRoutes } from "./auth";
import { getHealthSnapshot } from "./health";
import { jobRoutes } from "./jobs";
import { workspaceRoutes } from "./workspace";
import type { SampleJobQueueService } from "../queue/service";
import type { WorkspaceBootstrapService } from "../workspace/service";

export interface V1RoutesOptions {
  authService: ApiAuthService;
  now?: () => Date;
  sampleJobQueueService: SampleJobQueueService;
  workspaceBootstrapService: WorkspaceBootstrapService;
}

export const v1Routes: FastifyPluginAsync<V1RoutesOptions> = async (
  app,
  options
) => {
  const now = options.now ?? (() => new Date());

  app.get("/health", () => {
    return getHealthSnapshot(now);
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
    sampleJobQueueService: options.sampleJobQueueService,
    workspaceBootstrapService: options.workspaceBootstrapService,
    prefix: "/jobs"
  });
};
