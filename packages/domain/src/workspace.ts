import { z } from "zod";

import {
  nonEmptyStringSchema,
  requireAtLeastOneKey,
  resourceIdSchema,
  timezoneSchema
} from "./shared.js";

export const workspaceSchema = z.object({
  id: resourceIdSchema,
  name: nonEmptyStringSchema,
  timezone: timezoneSchema
});

export const workspaceResponseSchema = z.object({
  workspace: workspaceSchema
});

export const updateWorkspaceInputSchema = requireAtLeastOneKey(
  z.strictObject({
    name: nonEmptyStringSchema.optional(),
    timezone: timezoneSchema.optional()
  }),
  "Provide at least one editable workspace field.",
);

export type Workspace = z.infer<typeof workspaceSchema>;
export type WorkspaceResponse = z.infer<typeof workspaceResponseSchema>;
export type UpdateWorkspaceInput = z.infer<typeof updateWorkspaceInputSchema>;
