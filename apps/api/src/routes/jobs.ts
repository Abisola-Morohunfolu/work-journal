import {
  enqueueClusterRefreshJobInputSchema,
  enqueueConnectionSyncJobInputSchema,
  enqueueJobResponseSchema,
  enqueueSampleJobInputSchema,
  enqueueSummaryGenerateJobInputSchema,
  type EnqueueJobResponse
} from "@work-journal/domain/queue";
import {
  clusterRefreshJobContract,
  connectionSyncJobContract,
  sampleJobContract,
  summaryGenerateJobContract
} from "@work-journal/queue";
import type { FastifyPluginCallback } from "fastify";

import type { ApiAuthService } from "../auth/service";
import type { PlatformJobQueueService } from "../queue/service";
import type { WorkspaceBootstrapService } from "../workspace/service";

interface AuthenticatedJobContext {
  localUserId: string;
  workspaceId: string;
}

export interface JobRoutesOptions {
  authService: ApiAuthService;
  platformJobQueueService: PlatformJobQueueService;
  workspaceBootstrapService: WorkspaceBootstrapService;
}

async function resolveJobContext(
  options: JobRoutesOptions,
  request: Parameters<ApiAuthService["getSession"]>[0],
  reply: { code: (statusCode: number) => { send: (body: object) => object } }
): Promise<AuthenticatedJobContext | null> {
  const session = await options.authService.getSession(request);

  if (!session) {
    reply.code(401).send({
      message: "Authentication required"
    });

    return null;
  }

  const resolvedSession =
    await options.workspaceBootstrapService.ensureWorkspaceForSession(session);

  return {
    localUserId: resolvedSession.localUserId,
    workspaceId: resolvedSession.workspace.id
  };
}

function buildResponse(jobId: string | null, jobName: string): EnqueueJobResponse {
  return enqueueJobResponseSchema.parse({
    jobId,
    jobName
  });
}

export const jobRoutes: FastifyPluginCallback<JobRoutesOptions> = (
  app,
  options,
  done
) => {
  app.post("/sample", async (request, reply) => {
    const context = await resolveJobContext(options, request, reply);

    if (!context) {
      return;
    }

    const input = enqueueSampleJobInputSchema.parse(request.body);
    const jobId = await options.platformJobQueueService.enqueueSampleJob({
      failMode: input.failMode,
      requestedByUserId: context.localUserId,
      workspaceId: context.workspaceId
    });

    return buildResponse(jobId, sampleJobContract.name);
  });

  app.post("/connection-sync", async (request, reply) => {
    const context = await resolveJobContext(options, request, reply);

    if (!context) {
      return;
    }

    const input = enqueueConnectionSyncJobInputSchema.parse(request.body);
    const jobId =
      await options.platformJobQueueService.enqueueConnectionSyncJob({
        provider: input.provider,
        requestedByUserId: context.localUserId,
        workspaceId: context.workspaceId
      });

    return buildResponse(jobId, connectionSyncJobContract.name);
  });

  app.post("/cluster-refresh", async (request, reply) => {
    const context = await resolveJobContext(options, request, reply);

    if (!context) {
      return;
    }

    const input = enqueueClusterRefreshJobInputSchema.parse(request.body);
    const jobId =
      await options.platformJobQueueService.enqueueClusterRefreshJob({
        localDate: input.localDate,
        requestedByUserId: context.localUserId,
        workspaceId: context.workspaceId
      });

    return buildResponse(jobId, clusterRefreshJobContract.name);
  });

  app.post("/summary-generate", async (request, reply) => {
    const context = await resolveJobContext(options, request, reply);

    if (!context) {
      return;
    }

    const input = enqueueSummaryGenerateJobInputSchema.parse(request.body);
    const jobId =
      await options.platformJobQueueService.enqueueSummaryGenerateJob({
        clusterIds: input.clusterIds,
        periodEnd: input.periodEnd,
        periodStart: input.periodStart,
        requestedByUserId: context.localUserId,
        summaryType: input.summaryType,
        workspaceId: context.workspaceId
      });

    return buildResponse(jobId, summaryGenerateJobContract.name);
  });

  done();
};
