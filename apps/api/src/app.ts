import Fastify from "fastify";

import { getHealthSnapshot } from "./routes/health";
import { v1Routes } from "./routes/v1";

export interface BuildApiAppOptions {
  logger?: boolean;
  now?: () => Date;
}

export function buildApiApp(options: BuildApiAppOptions = {}) {
  const now = options.now ?? (() => new Date());
  const app = Fastify({
    logger: options.logger ?? false
  });

  app.get("/health", () => {
    return getHealthSnapshot(now);
  });

  app.register(v1Routes, {
    prefix: "/api/v1",
    now
  });

  return app;
}
