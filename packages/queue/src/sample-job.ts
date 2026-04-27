import { z } from "zod";

import {
  isoDateTimeSchema,
  resourceIdSchema
} from "@work-journal/domain/shared";

import type { QueueJobContract } from "./client";

export const sampleJobName = "worker.sample";

export const sampleJobPayloadSchema = z.object({
  failMode: z.enum(["never", "always"]).default("never"),
  requestedAt: isoDateTimeSchema,
  requestedByUserId: resourceIdSchema,
  workspaceId: resourceIdSchema
});

export type SampleJobPayload = z.infer<typeof sampleJobPayloadSchema>;

export const sampleJobContract = {
  name: sampleJobName,
  options: {
    retryDelay: 1,
    retryLimit: 2
  },
  schema: sampleJobPayloadSchema
} satisfies QueueJobContract<SampleJobPayload>;
