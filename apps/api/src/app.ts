import Fastify from "fastify";

import { getApiAuthRuntimeConfig } from "./auth/config";
import { createApiAuthService } from "./auth/service";
import { getHealthSnapshot } from "./routes/health";
import { v1Routes } from "./routes/v1";

export interface BuildApiAppOptions {
  env?: NodeJS.ProcessEnv;
  logger?: boolean;
  now?: () => Date;
}

export async function buildApiApp(options: BuildApiAppOptions = {}) {
  const now = options.now ?? (() => new Date());
  const authService = createApiAuthService(
    getApiAuthRuntimeConfig(options.env ?? process.env)
  );
  const app = Fastify({
    logger: options.logger ?? false
  });

  app.get("/health", () => {
    return getHealthSnapshot(now);
  });

  await authService.register(app);

  app.register(v1Routes, {
    authService,
    prefix: "/api/v1",
    now
  });

  await app.ready();

  return app;
}
