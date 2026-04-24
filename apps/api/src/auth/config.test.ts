import { describe, expect, it } from "vitest";

import { getApiAuthRuntimeConfig } from "./config";

describe("getApiAuthRuntimeConfig", () => {
  it("defaults to development auth when Clerk keys are absent", () => {
    expect(getApiAuthRuntimeConfig({})).toEqual({
      development: {
        bearerToken: "dev-work-journal-token",
        displayName: "Maya Adeyemi",
        email: "maya@acme.dev",
        externalUserId: "user_dev_maya",
      },
      mode: "development",
    });
  });

  it("switches to clerk mode when both Clerk keys are present", () => {
    expect(
      getApiAuthRuntimeConfig({
        CLERK_PUBLISHABLE_KEY: "pk_test_123",
        CLERK_SECRET_KEY: "sk_test_123",
      }),
    ).toMatchObject({
      clerkPublishableKey: "pk_test_123",
      clerkSecretKey: "sk_test_123",
      mode: "clerk",
    });
  });
});
