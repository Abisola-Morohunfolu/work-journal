import {
  summaryGenerateJobContract,
  type SummaryGenerateJobPayload
} from "@work-journal/queue";

import { logWorkerEvent } from "../logging";
import type { WorkerJobDefinition } from "./types";

export const summaryGenerateJobDefinition: WorkerJobDefinition<SummaryGenerateJobPayload> =
  {
    ...summaryGenerateJobContract,
    description:
      "Placeholder summary generation handler used to prove queue coverage for derived outputs.",
    handler(payload, context) {
      logWorkerEvent("info", "worker.job.summary_generate_placeholder", {
        jobId: context.jobId,
        jobName: context.jobName,
        payload
      });
    }
  };
