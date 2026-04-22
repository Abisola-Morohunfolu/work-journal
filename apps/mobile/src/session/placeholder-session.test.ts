import { describe, expect, it } from "vitest";

import {
  defaultPlaceholderSession,
  resolveInitialHref
} from "./placeholder-session";

describe("placeholder session", () => {
  it("defaults to a signed-in shell context", () => {
    expect(defaultPlaceholderSession.status).toBe("signed-in");
    expect(defaultPlaceholderSession.workspace.name).toBe("Acme Product Engineering");
  });

  it("resolves the initial route from auth state", () => {
    expect(resolveInitialHref("signed-in")).toBe("/(app)");
    expect(resolveInitialHref("signed-out")).toBe("/sign-in");
  });
});

