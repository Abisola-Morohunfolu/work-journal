import { createApiClient } from "@work-journal/api-client";
import type { AuthSessionResponse } from "@work-journal/domain/auth";

export interface FetchResolvedAuthSessionOptions {
  accessToken: string;
  apiUrl: string;
  fetchImpl?: typeof fetch;
}

export async function fetchResolvedAuthSession({
  accessToken,
  apiUrl,
  fetchImpl = globalThis.fetch
}: FetchResolvedAuthSessionOptions): Promise<AuthSessionResponse> {
  if (!fetchImpl) {
    throw new Error("No fetch implementation was provided for auth session bootstrap.");
  }

  const client = createApiClient({
    baseUrl: apiUrl,
    fetch: fetchImpl,
    getAccessToken: () => Promise.resolve(accessToken)
  });
  const authResponse = await client.auth.getSession();
  const workspaceResponse = await client.workspace.getWorkspace();

  return {
    session: {
      ...authResponse.session,
      workspace: workspaceResponse.workspace,
      workspaceId: workspaceResponse.workspace.id
    }
  };
}
