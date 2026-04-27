import { z } from "zod";

import {
  isoDateTimeSchema,
  resourceIdSchema
} from "@work-journal/domain/shared";

import type { QueueJobContract } from "./client";

export const sampleJobName = "worker.sample";

export const sampleJobPayloadSchema = z.object({
  requestedAt: isoDateTimeSchema,
  requestedByUserId: resourceIdSchema,
  workspaceId: resourceIdSchema
});

export type SampleJobPayload = z.infer<typeof sampleJobPayloadSchema>;

export const sampleJobContract = {
  name: sampleJobName,
  schema: sampleJobPayloadSchema
} satisfies QueueJobContract<SampleJobPayload>;
