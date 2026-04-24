import { describe, expect, it } from "vitest";

import { authSessionResponseSchema } from "./auth";

describe("auth contracts", () => {
  it("accepts an authenticated session response", () => {
    const parsed = authSessionResponseSchema.parse({
      session: {
        status: "authenticated",
        provider: "development",
        externalUserId: "user_demo",
        email: "maya@acme.dev",
        displayName: "Maya Adeyemi",
        localUserId: null,
        workspaceId: null,
      },
    });

    expect(parsed.session.externalUserId).toBe("user_demo");
  });
});
