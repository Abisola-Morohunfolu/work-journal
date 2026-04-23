export const sampleJobName = "worker.sample";

export interface WorkerJobDefinition {
  description: string;
  handler: (payload: unknown) => Promise<void> | void;
  name: string;
}

export const sampleJobDefinition: WorkerJobDefinition = {
  description: "Baseline sample handler used to prove worker registration during Phase 1.",
  handler: (payload) => {
    console.info(
      `[worker] sample job received payload: ${JSON.stringify(payload ?? {})}`
    );
  },
  name: sampleJobName
};

export const defaultWorkerJobs: WorkerJobDefinition[] = [sampleJobDefinition];

