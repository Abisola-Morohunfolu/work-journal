import { z } from "zod";

import {
  isoDateTimeSchema,
  resourceIdSchema
} from "@work-journal/domain/shared";

export const platformJobContextSchema = z.object({
  requestedAt: isoDateTimeSchema,
  requestedByUserId: resourceIdSchema,
  workspaceId: resourceIdSchema
});

export type PlatformJobContext = z.infer<typeof platformJobContextSchema>;
