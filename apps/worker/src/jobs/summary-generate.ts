import {
  summaryGenerateJobContract,
  type SummaryGenerateJobPayload
} from "@work-journal/queue";

import type { WorkerJobDefinition } from "./types";

export const summaryGenerateJobDefinition: WorkerJobDefinition<SummaryGenerateJobPayload> =
  {
    ...summaryGenerateJobContract,
    description:
      "Placeholder summary generation handler used to prove queue coverage for derived outputs.",
    handler(payload) {
      console.info(
        `[worker] summary generation placeholder received payload: ${JSON.stringify(payload ?? {})}`
      );
    }
  };
