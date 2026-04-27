import {
  connectionSyncJobContract,
  type ConnectionSyncJobPayload
} from "@work-journal/queue";

import { logWorkerEvent } from "../logging";
import type { WorkerJobDefinition } from "./types";

export const connectionSyncJobDefinition: WorkerJobDefinition<ConnectionSyncJobPayload> =
  {
    ...connectionSyncJobContract,
    description:
      "Placeholder connection sync handler used to prove queue coverage for connector work.",
    handler(payload, context) {
      logWorkerEvent("info", "worker.job.connection_sync_placeholder", {
        jobId: context.jobId,
        jobName: context.jobName,
        payload
      });
    }
  };
