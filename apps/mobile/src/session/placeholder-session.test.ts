import { describe, expect, it } from "vitest";

import { getMobileAuthRuntimeConfig } from "./auth-config";
import {
  applyResolvedAuthSession,
  createBootstrapFallbackSession,
  createDevelopmentSession,
  defaultPlaceholderSession,
  resolveInitialHref
} from "./session-state";

describe("placeholder session", () => {
  it("defaults to a signed-out auth boundary", () => {
    expect(defaultPlaceholderSession.status).toBe("signed-out");
    expect(defaultPlaceholderSession.workspace.name).toBe("Acme Product Engineering");
  });

  it("resolves the initial route from auth state", () => {
    expect(resolveInitialHref("signed-in")).toBe("/(app)");
    expect(resolveInitialHref("signed-out")).toBe("/sign-in");
    expect(resolveInitialHref("loading")).toBe("/sign-in");
  });

  it("applies the resolved auth session to the shell state", () => {
    const runtimeConfig = getMobileAuthRuntimeConfig();
    const session = createDevelopmentSession(runtimeConfig);

    const resolved = applyResolvedAuthSession(session, {
      status: "authenticated",
      provider: "development",
      externalUserId: "user_dev_maya",
      email: "maya@acme.dev",
      displayName: "Maya Adeyemi",
      localUserId: "user_local_maya",
      workspace: {
        id: "ws_local_maya",
        name: "Maya Adeyemi's Work Journal",
        timezone: "Africa/Lagos"
      },
      workspaceId: "ws_local_maya"
    });

    expect(resolved.user.id).toBe("user_local_maya");
    expect(resolved.workspace.name).toBe("Maya Adeyemi's Work Journal");
    expect(resolved.workspace.syncStatus).toBe("Workspace bootstrapped from API");
    expect(resolved.lastErrorMessage).toBeNull();
  });

  it("keeps bootstrap failures visible in the shell state", () => {
    const runtimeConfig = getMobileAuthRuntimeConfig();
    const session = createDevelopmentSession(runtimeConfig);
    const fallback = createBootstrapFallbackSession(
      session,
      "Workspace bootstrap unavailable",
      "Unable to reach the API bootstrap flow."
    );

    expect(fallback.status).toBe("signed-in");
    expect(fallback.workspace.syncStatus).toBe("Workspace bootstrap unavailable");
    expect(fallback.lastErrorMessage).toBe(
      "Unable to reach the API bootstrap flow."
    );
  });
});
