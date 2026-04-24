import {
  authSessionResponseSchema,
  type AuthSessionResponse,
} from "@work-journal/domain/auth";
import type { FastifyPluginCallback } from "fastify";

import type { ApiAuthService } from "../auth/service";
import type { WorkspaceBootstrapService } from "../workspace/service";

export interface AuthRoutesOptions {
  authService: ApiAuthService;
  workspaceBootstrapService: WorkspaceBootstrapService;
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

    const resolvedSession =
      await options.workspaceBootstrapService.ensureWorkspaceForSession(session);

    const response: AuthSessionResponse = {
      session: {
        status: "authenticated",
        provider: session.provider,
        externalUserId: session.externalUserId,
        email: session.email,
        displayName: session.displayName,
        localUserId: resolvedSession.localUserId,
        workspace: resolvedSession.workspace,
        workspaceId: resolvedSession.workspace.id,
      },
    };

    return authSessionResponseSchema.parse(response);
  });

  done();
};
