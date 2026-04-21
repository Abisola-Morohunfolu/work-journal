import { describe, expect, it } from "vitest";

import { updateWorkspaceInputSchema, workspaceResponseSchema } from "./workspace";

describe("workspace contracts", () => {
  it("accepts a valid workspace response", () => {
    const parsed = workspaceResponseSchema.parse({
      workspace: {
        id: "ws_123",
        name: "Mac's Journal",
        timezone: "Africa/Lagos"
      }
    });

    expect(parsed.workspace.id).toBe("ws_123");
  });

  it("rejects empty workspace updates", () => {
    expect(() => updateWorkspaceInputSchema.parse({})).toThrowError(
      "Provide at least one editable workspace field.",
    );
  });
});
