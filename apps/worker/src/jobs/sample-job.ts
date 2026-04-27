import {
  sampleJobContract,
  type QueueJobHandler,
  type SampleJobPayload
} from "@work-journal/queue";

export interface WorkerJobDefinition<TPayload extends object = object>
  extends QueueJobHandler<TPayload> {
  description: string;
}

export const sampleJobName = sampleJobContract.name;

export const sampleJobDefinition: WorkerJobDefinition<SampleJobPayload> = {
  ...sampleJobContract,
  description: "Baseline sample handler used to prove worker registration during Phase 1.",
  handler: (payload) => {
    console.info(
      `[worker] sample job received payload: ${JSON.stringify(payload ?? {})}`
    );
  },
};

export const defaultWorkerJobs: WorkerJobDefinition<object>[] = [
  sampleJobDefinition
];
