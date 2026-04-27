import { connectionProviderSchema } from "@work-journal/domain/enums";

import type { QueueJobContract } from "./client";
import {
  platformJobContextSchema,
  type PlatformJobContext
} from "./platform-job-context";

export const connectionSyncJobName = "connection.sync.requested";

export const connectionSyncJobPayloadSchema = platformJobContextSchema.extend({
  provider: connectionProviderSchema
});

export type ConnectionSyncJobPayload = PlatformJobContext & {
  provider: (typeof connectionProviderSchema)["_output"];
};

export const connectionSyncJobContract = {
  name: connectionSyncJobName,
  options: {
    retryDelay: 1,
    retryLimit: 2
  },
  schema: connectionSyncJobPayloadSchema
} satisfies QueueJobContract<ConnectionSyncJobPayload>;
