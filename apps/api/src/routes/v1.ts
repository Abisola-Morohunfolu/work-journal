import type { FastifyPluginCallback } from "fastify";

import { getHealthSnapshot } from "./health";

export interface V1RoutesOptions {
  now?: () => Date;
}

export const v1Routes: FastifyPluginCallback<V1RoutesOptions> = (
  app,
  options,
  done
) => {
  const now = options.now ?? (() => new Date());

  app.get("/health", () => {
    return getHealthSnapshot(now);
  });

  done();
};
