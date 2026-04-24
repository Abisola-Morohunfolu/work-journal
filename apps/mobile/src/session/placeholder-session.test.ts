import { describe, expect, it } from "vitest";

import {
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
});
