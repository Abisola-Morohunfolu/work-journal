import {
  updateWorkspaceInputSchema,
  workspaceResponseSchema,
  type WorkspaceResponse
} from "@work-journal/domain/workspace";
import type { FastifyPluginCallback } from "fastify";

import type { ApiAuthService } from "../auth/service";
import type { WorkspaceBootstrapService } from "../workspace/service";

export interface WorkspaceRoutesOptions {
  authService: ApiAuthService;
  workspaceBootstrapService: WorkspaceBootstrapService;
}

export const workspaceRoutes: FastifyPluginCallback<WorkspaceRoutesOptions> = (
  app,
  options,
  done
) => {
  app.get("/", async (request, reply) => {
    const session = await options.authService.getSession(request);

    if (!session) {
      return reply.code(401).send({
        message: "Authentication required"
      });
    }

    const workspace =
      await options.workspaceBootstrapService.getWorkspaceForSession(session);
    const response: WorkspaceResponse = {
      workspace
    };

    return workspaceResponseSchema.parse(response);
  });

  app.patch("/", async (request, reply) => {
    const session = await options.authService.getSession(request);

    if (!session) {
      return reply.code(401).send({
        message: "Authentication required"
      });
    }

    const input = updateWorkspaceInputSchema.parse(request.body);
    const workspace =
      await options.workspaceBootstrapService.updateWorkspaceForSession(
        session,
        input
      );
    const response: WorkspaceResponse = {
      workspace
    };

    return workspaceResponseSchema.parse(response);
  });

  done();
};
