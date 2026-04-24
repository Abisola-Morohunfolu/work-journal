import { describe, expect, it } from "vitest";

import { createInMemoryWorkspaceBootstrapService } from "./service";

describe("createInMemoryWorkspaceBootstrapService", () => {
  it("creates a local user and workspace for a first-time identity", async () => {
    const service = createInMemoryWorkspaceBootstrapService();

    const resolved = await service.ensureWorkspaceForSession({
      displayName: "Maya Adeyemi",
      email: "maya@acme.dev",
      externalUserId: "user_ext_maya",
      provider: "development"
    });

    expect(resolved.localUserId).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    );
    expect(resolved.workspace.id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    );
    expect(resolved.workspace.name).toBe("Maya Adeyemi's Work Journal");
    expect(resolved.workspace.timezone).toBe("Africa/Lagos");
  });

  it("reuses and updates the same local workspace for repeat requests", async () => {
    const service = createInMemoryWorkspaceBootstrapService();

    const first = await service.ensureWorkspaceForSession({
      displayName: "Maya Adeyemi",
      email: "maya@acme.dev",
      externalUserId: "user_ext_maya",
      provider: "development"
    });

    const second = await service.ensureWorkspaceForSession({
      displayName: "Maya A.",
      email: "maya@acme.dev",
      externalUserId: "user_ext_maya",
      provider: "development"
    });

    const fetched = await service.getWorkspaceForSession({
      displayName: "Maya A.",
      email: "maya@acme.dev",
      externalUserId: "user_ext_maya",
      provider: "development"
    });

    const updated = await service.updateWorkspaceForSession(
      {
        displayName: "Maya A.",
        email: "maya@acme.dev",
        externalUserId: "user_ext_maya",
        provider: "development"
      },
      {
        name: "Acme Platform Core",
        timezone: "UTC"
      }
    );

    expect(second).toEqual(first);
    expect(fetched).toEqual(first.workspace);
    expect(updated).toEqual({
      id: first.workspace.id,
      name: "Acme Platform Core",
      timezone: "UTC"
    });
  });
});
