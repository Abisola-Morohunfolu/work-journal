import { sampleJobContract, type QueueClient } from "@work-journal/queue";

export interface SampleJobQueueService {
  enqueueSampleJob: (input: {
    requestedByUserId: string;
    workspaceId: string;
  }) => Promise<string | null>;
}

export function createInMemorySampleJobQueueService(): SampleJobQueueService {
  let enqueuedCount = 0;

  return {
    enqueueSampleJob() {
      enqueuedCount += 1;

      return Promise.resolve(`job_sample_${enqueuedCount}`);
    }
  };
}

export function createPgBossSampleJobQueueService(
  queueClient: QueueClient
): SampleJobQueueService {
  return {
    enqueueSampleJob(input) {
      return queueClient.publish(sampleJobContract, {
        requestedAt: new Date().toISOString(),
        requestedByUserId: input.requestedByUserId,
        workspaceId: input.workspaceId
      });
    }
  };
}
