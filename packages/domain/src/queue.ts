import { z } from "zod";

import { nonEmptyStringSchema } from "./shared";

export const enqueueJobResponseSchema = z.object({
  jobId: nonEmptyStringSchema.nullable(),
  jobName: nonEmptyStringSchema
});

export type EnqueueJobResponse = z.infer<typeof enqueueJobResponseSchema>;
