import type {
  EnqueueClusterRefreshJobInput,
  EnqueueConnectionSyncJobInput,
  EnqueueSampleJobInput,
  EnqueueSummaryGenerateJobInput
} from "@work-journal/domain/queue";
import {
  clusterRefreshJobContract,
  connectionSyncJobContract,
  sampleJobContract,
  summaryGenerateJobContract,
  type QueueClient
} from "@work-journal/queue";

interface AuthenticatedJobContext {
  requestedByUserId: string;
  workspaceId: string;
}

export interface PlatformJobQueueService {
  enqueueSampleJob: (
    input: AuthenticatedJobContext & EnqueueSampleJobInput
  ) => Promise<string | null>;
  enqueueConnectionSyncJob: (
    input: AuthenticatedJobContext & EnqueueConnectionSyncJobInput
  ) => Promise<string | null>;
  enqueueClusterRefreshJob: (
    input: AuthenticatedJobContext & EnqueueClusterRefreshJobInput
  ) => Promise<string | null>;
  enqueueSummaryGenerateJob: (
    input: AuthenticatedJobContext & EnqueueSummaryGenerateJobInput
  ) => Promise<string | null>;
}

export function createInMemoryPlatformJobQueueService(): PlatformJobQueueService {
  const counts = {
    clusterRefresh: 0,
    connectionSync: 0,
    sample: 0,
    summaryGenerate: 0
  };

  return {
    enqueueSampleJob() {
      counts.sample += 1;

      return Promise.resolve(`job_sample_${counts.sample}`);
    },
    enqueueConnectionSyncJob() {
      counts.connectionSync += 1;

      return Promise.resolve(`job_connection_sync_${counts.connectionSync}`);
    },
    enqueueClusterRefreshJob() {
      counts.clusterRefresh += 1;

      return Promise.resolve(`job_cluster_refresh_${counts.clusterRefresh}`);
    },
    enqueueSummaryGenerateJob() {
      counts.summaryGenerate += 1;

      return Promise.resolve(`job_summary_generate_${counts.summaryGenerate}`);
    }
  };
}

export function createPgBossPlatformJobQueueService(
  queueClient: QueueClient
): PlatformJobQueueService {
  return {
    enqueueSampleJob(input) {
      return queueClient.publish(sampleJobContract, {
        failMode: input.failMode,
        requestedAt: new Date().toISOString(),
        requestedByUserId: input.requestedByUserId,
        workspaceId: input.workspaceId
      });
    },
    enqueueConnectionSyncJob(input) {
      return queueClient.publish(connectionSyncJobContract, {
        provider: input.provider,
        requestedAt: new Date().toISOString(),
        requestedByUserId: input.requestedByUserId,
        workspaceId: input.workspaceId
      });
    },
    enqueueClusterRefreshJob(input) {
      return queueClient.publish(clusterRefreshJobContract, {
        localDate: input.localDate,
        requestedAt: new Date().toISOString(),
        requestedByUserId: input.requestedByUserId,
        workspaceId: input.workspaceId
      });
    },
    enqueueSummaryGenerateJob(input) {
      return queueClient.publish(summaryGenerateJobContract, {
        clusterIds: input.clusterIds,
        periodEnd: input.periodEnd,
        periodStart: input.periodStart,
        requestedAt: new Date().toISOString(),
        requestedByUserId: input.requestedByUserId,
        summaryType: input.summaryType,
        workspaceId: input.workspaceId
      });
    }
  };
}
