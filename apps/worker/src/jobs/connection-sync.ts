import {
  connectionSyncJobContract,
  type ConnectionSyncJobPayload
} from "@work-journal/queue";

import type { WorkerJobDefinition } from "./types";

export const connectionSyncJobDefinition: WorkerJobDefinition<ConnectionSyncJobPayload> =
  {
    ...connectionSyncJobContract,
    description:
      "Placeholder connection sync handler used to prove queue coverage for connector work.",
    handler(payload) {
      console.info(
        `[worker] connection sync placeholder received payload: ${JSON.stringify(payload ?? {})}`
      );
    }
  };
