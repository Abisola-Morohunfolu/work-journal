import {
  generateSummaryInputSchema,
  type GenerateSummaryInput
} from "@work-journal/domain/summary";

import type { QueueJobContract } from "./client";
import {
  platformJobContextSchema,
  type PlatformJobContext
} from "./platform-job-context";

export const summaryGenerateJobName = "summary.generate.requested";

export const summaryGenerateJobPayloadSchema = generateSummaryInputSchema.extend(
  platformJobContextSchema.shape
);

export type SummaryGenerateJobPayload = PlatformJobContext &
  GenerateSummaryInput;

export const summaryGenerateJobContract = {
  name: summaryGenerateJobName,
  options: {
    retryDelay: 1,
    retryLimit: 2
  },
  schema: summaryGenerateJobPayloadSchema
} satisfies QueueJobContract<SummaryGenerateJobPayload>;
