import {
  authSessionResponseSchema,
  type AuthSessionResponse
} from "@work-journal/domain/auth";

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

  const response = await fetchImpl(`${apiUrl.replace(/\/+$/, "")}/api/v1/auth/session`, {
    headers: {
      Authorization: `Bearer ${accessToken}`
    }
  });
  const responseBody = (await response.json()) as unknown;

  if (!response.ok) {
    throw new Error(
      `Auth session bootstrap failed with status ${response.status}.`
    );
  }

  return authSessionResponseSchema.parse(responseBody);
}
