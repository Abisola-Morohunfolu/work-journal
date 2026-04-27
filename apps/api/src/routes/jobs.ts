import {
  enqueueJobResponseSchema,
  type EnqueueJobResponse
} from "@work-journal/domain/queue";
import { sampleJobContract } from "@work-journal/queue";
import type { FastifyPluginCallback } from "fastify";

import type { ApiAuthService } from "../auth/service";
import type { SampleJobQueueService } from "../queue/service";
import type { WorkspaceBootstrapService } from "../workspace/service";

export interface JobRoutesOptions {
  authService: ApiAuthService;
  sampleJobQueueService: SampleJobQueueService;
  workspaceBootstrapService: WorkspaceBootstrapService;
}

export const jobRoutes: FastifyPluginCallback<JobRoutesOptions> = (
  app,
  options,
  done
) => {
  app.post("/sample", async (request, reply) => {
    const session = await options.authService.getSession(request);

    if (!session) {
      return reply.code(401).send({
        message: "Authentication required"
      });
    }

    const resolvedSession =
      await options.workspaceBootstrapService.ensureWorkspaceForSession(session);
    const jobId = await options.sampleJobQueueService.enqueueSampleJob({
      requestedByUserId: resolvedSession.localUserId,
      workspaceId: resolvedSession.workspace.id
    });
    const response: EnqueueJobResponse = {
      jobId,
      jobName: sampleJobContract.name
    };

    return enqueueJobResponseSchema.parse(response);
  });

  done();
};
