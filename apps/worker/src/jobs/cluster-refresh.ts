import {
  clusterRefreshJobContract,
  type ClusterRefreshJobPayload
} from "@work-journal/queue";

import { logWorkerEvent } from "../logging";
import type { WorkerJobDefinition } from "./types";

export const clusterRefreshJobDefinition: WorkerJobDefinition<ClusterRefreshJobPayload> =
  {
    ...clusterRefreshJobContract,
    description:
      "Placeholder cluster refresh handler used to prove queue coverage for regrouping work.",
    handler(payload, context) {
      logWorkerEvent("info", "worker.job.cluster_refresh_placeholder", {
        jobId: context.jobId,
        jobName: context.jobName,
        payload
      });
    }
  };
