import { z } from "zod";

import { nullableNonEmptyStringSchema, resourceIdSchema } from "./shared";
import { workspaceSchema } from "./workspace";

export const authProviderSchema = z.enum(["clerk", "development"]);

export const authSessionSchema = z.object({
  status: z.literal("authenticated"),
  provider: authProviderSchema,
  externalUserId: resourceIdSchema,
  email: z.email().nullable(),
  displayName: nullableNonEmptyStringSchema,
  localUserId: resourceIdSchema.nullable(),
  workspace: workspaceSchema.nullable(),
  workspaceId: resourceIdSchema.nullable(),
});

export const authSessionResponseSchema = z.object({
  session: authSessionSchema,
});

export type AuthProvider = z.infer<typeof authProviderSchema>;
export type AuthSession = z.infer<typeof authSessionSchema>;
export type AuthSessionResponse = z.infer<typeof authSessionResponseSchema>;
