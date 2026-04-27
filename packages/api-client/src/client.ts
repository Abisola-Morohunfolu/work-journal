import { createAuthClient } from "./auth";
import { createClustersClient } from "./clusters";
import { createSummariesClient } from "./summaries";
import { createApiTransport } from "./transport";
import type { CreateApiClientOptions } from "./types";
import { createWorkspaceClient } from "./workspace";

export function createApiClient(options: CreateApiClientOptions) {
  const transport = createApiTransport(options);

  return {
    transport,
    auth: createAuthClient(transport),
    workspace: createWorkspaceClient(transport),
    clusters: createClustersClient(transport),
    summaries: createSummariesClient(transport)
  };
}

export type ApiClient = ReturnType<typeof createApiClient>;
