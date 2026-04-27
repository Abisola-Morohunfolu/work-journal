import { z } from "zod";

import { connectionProviderSchema } from "./enums";
import { generateSummaryInputSchema } from "./summary";
import { localDateSchema, nonEmptyStringSchema } from "./shared";

export const enqueueJobResponseSchema = z.object({
  jobId: nonEmptyStringSchema.nullable(),
  jobName: nonEmptyStringSchema
});

export const enqueueSampleJobInputSchema = z
  .strictObject({
    failMode: z.enum(["never", "always"]).default("never")
  })
  .default({
    failMode: "never"
  });

export const enqueueConnectionSyncJobInputSchema = z.strictObject({
  provider: connectionProviderSchema
});

export const enqueueClusterRefreshJobInputSchema = z.strictObject({
  localDate: localDateSchema
});

export const enqueueSummaryGenerateJobInputSchema = generateSummaryInputSchema;

export type EnqueueJobResponse = z.infer<typeof enqueueJobResponseSchema>;
export type EnqueueSampleJobInput = z.infer<typeof enqueueSampleJobInputSchema>;
export type EnqueueConnectionSyncJobInput = z.infer<
  typeof enqueueConnectionSyncJobInputSchema
>;
export type EnqueueClusterRefreshJobInput = z.infer<
  typeof enqueueClusterRefreshJobInputSchema
>;
export type EnqueueSummaryGenerateJobInput = z.infer<
  typeof enqueueSummaryGenerateJobInputSchema
>;
