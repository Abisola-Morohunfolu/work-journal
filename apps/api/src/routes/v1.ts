import type { FastifyPluginAsync } from "fastify";

import type { ApiAuthService } from "../auth/service";
import { authRoutes } from "./auth";
import { getHealthSnapshot } from "./health";

export interface V1RoutesOptions {
  authService: ApiAuthService;
  now?: () => Date;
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
    prefix: "/auth"
  });
};
