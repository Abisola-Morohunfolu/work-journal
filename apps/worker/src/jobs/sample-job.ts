import {
  sampleJobContract,
  type SampleJobPayload
} from "@work-journal/queue";
import type { WorkerJobDefinition } from "./types";

export const sampleJobName = sampleJobContract.name;

export const sampleJobDefinition: WorkerJobDefinition<SampleJobPayload> = {
  ...sampleJobContract,
  description: "Baseline sample handler used to prove worker registration during Phase 1.",
  handler(payload) {
    console.info(
      `[worker] sample job received payload: ${JSON.stringify(payload ?? {})}`
    );
  },
};
