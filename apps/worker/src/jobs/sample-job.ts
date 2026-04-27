import {
  sampleJobContract,
  type SampleJobPayload
} from "@work-journal/queue";
import { logWorkerEvent } from "../logging";
import type { WorkerJobDefinition } from "./types";

export const sampleJobName = sampleJobContract.name;

export const sampleJobDefinition: WorkerJobDefinition<SampleJobPayload> = {
  ...sampleJobContract,
  description: "Baseline sample handler used to prove worker registration during Phase 1.",
  handler(payload, context) {
    if (payload.failMode === "always") {
      throw new Error(
        `Simulated sample job failure for ${context.jobId}.`
      );
    }

    logWorkerEvent("info", "worker.job.sample_payload", {
      jobId: context.jobId,
      jobName: context.jobName,
      payload
    });
  }
};
