import { localDateSchema } from "@work-journal/domain/shared";

import type { QueueJobContract } from "./client";
import {
  platformJobContextSchema,
  type PlatformJobContext
} from "./platform-job-context";

export const clusterRefreshJobName = "cluster.refresh.requested";

export const clusterRefreshJobPayloadSchema = platformJobContextSchema.extend({
  localDate: localDateSchema
});

export type ClusterRefreshJobPayload = PlatformJobContext & {
  localDate: string;
};

export const clusterRefreshJobContract = {
  name: clusterRefreshJobName,
  options: {
    retryDelay: 1,
    retryLimit: 2
  },
  schema: clusterRefreshJobPayloadSchema
} satisfies QueueJobContract<ClusterRefreshJobPayload>;
