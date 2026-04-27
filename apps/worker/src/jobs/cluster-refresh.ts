import {
  clusterRefreshJobContract,
  type ClusterRefreshJobPayload
} from "@work-journal/queue";

import type { WorkerJobDefinition } from "./types";

export const clusterRefreshJobDefinition: WorkerJobDefinition<ClusterRefreshJobPayload> =
  {
    ...clusterRefreshJobContract,
    description:
      "Placeholder cluster refresh handler used to prove queue coverage for regrouping work.",
    handler(payload) {
      console.info(
        `[worker] cluster refresh placeholder received payload: ${JSON.stringify(payload ?? {})}`
      );
    }
  };
