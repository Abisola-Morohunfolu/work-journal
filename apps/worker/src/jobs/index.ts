import { clusterRefreshJobDefinition } from "./cluster-refresh";
import { connectionSyncJobDefinition } from "./connection-sync";
import { sampleJobDefinition } from "./sample-job";
import { summaryGenerateJobDefinition } from "./summary-generate";
import type { WorkerJobDefinition } from "./types";

export * from "./cluster-refresh";
export * from "./connection-sync";
export * from "./sample-job";
export * from "./summary-generate";
export * from "./types";

export const defaultWorkerJobs: WorkerJobDefinition<object>[] = [
  sampleJobDefinition,
  connectionSyncJobDefinition,
  clusterRefreshJobDefinition,
  summaryGenerateJobDefinition
];
