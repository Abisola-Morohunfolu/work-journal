import {
  authSessionResponseSchema,
  type AuthSessionResponse,
} from "@work-journal/domain";
import type { FastifyPluginCallback } from "fastify";

import type { ApiAuthService } from "../auth/service";

export interface AuthRoutesOptions {
  authService: ApiAuthService;
}

export const authRoutes: FastifyPluginCallback<AuthRoutesOptions> = (
  app,
  options,
  done,
) => {
  app.get("/session", async (request, reply) => {
    const session = await options.authService.getSession(request);

    if (!session) {
      return reply.code(401).send({
        message: "Authentication required",
      });
    }

    const response: AuthSessionResponse = {
      session: {
        status: "authenticated",
        provider: session.provider,
        externalUserId: session.externalUserId,
        email: session.email,
        displayName: session.displayName,
        localUserId: null,
        workspaceId: null,
      },
    };

    return authSessionResponseSchema.parse(response);
  });

  done();
};
