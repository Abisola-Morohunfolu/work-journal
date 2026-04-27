import {
  authSessionResponseSchema,
  type AuthSessionResponse
} from "@work-journal/domain/auth";

import type { ApiTransport } from "./types";

export function createAuthClient(transport: ApiTransport) {
  return {
    async getSession() {
      const response = await transport.request<AuthSessionResponse>({
        path: "/api/v1/auth/session"
      });

      return authSessionResponseSchema.parse(response);
    }
  };
}

export type AuthClient = ReturnType<typeof createAuthClient>;
