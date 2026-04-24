import { afterEach, describe, expect, it } from "vitest";

import { buildApiApp } from "./app";
import type { WorkspaceBootstrapService } from "./workspace/service";

const fixedNow = () => new Date("2026-04-23T08:30:00.000Z");
const workspaceBootstrapService: WorkspaceBootstrapService = {
  ensureWorkspaceForSession: () =>
    Promise.resolve({
      localUserId: "user_local_maya",
      workspace: {
        id: "ws_local_maya",
        name: "Maya Adeyemi's Work Journal",
        timezone: "Africa/Lagos"
      }
    })
};

const appsUnderTest: Awaited<ReturnType<typeof buildApiApp>>[] = [];

afterEach(async () => {
  await Promise.all(
    appsUnderTest.splice(0).map(async (app) => {
      await app.close();
    })
  );
});

describe("buildApiApp", () => {
  it("serves the root health endpoint", async () => {
    const app = await buildApiApp({
      now: fixedNow,
      workspaceBootstrapService
    });
    appsUnderTest.push(app);

    const response = await app.inject({
      method: "GET",
      url: "/health"
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      service: "api",
      status: "ok",
      timestamp: "2026-04-23T08:30:00.000Z"
    });
  });

  it("serves the versioned health endpoint", async () => {
    const app = await buildApiApp({
      now: fixedNow,
      workspaceBootstrapService
    });
    appsUnderTest.push(app);

    const response = await app.inject({
      method: "GET",
      url: "/api/v1/health"
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      service: "api",
      status: "ok",
      timestamp: "2026-04-23T08:30:00.000Z"
    });
  });

  it("protects the auth session route without a bearer token", async () => {
    const app = await buildApiApp({
      now: fixedNow,
      workspaceBootstrapService
    });
    appsUnderTest.push(app);

    const response = await app.inject({
      method: "GET",
      url: "/api/v1/auth/session"
    });

    expect(response.statusCode).toBe(401);
    expect(response.json()).toEqual({
      message: "Authentication required"
    });
  });

  it("returns the authenticated session for the development auth token", async () => {
    const app = await buildApiApp({
      now: fixedNow,
      workspaceBootstrapService
    });
    appsUnderTest.push(app);

    const response = await app.inject({
      method: "GET",
      url: "/api/v1/auth/session",
      headers: {
        authorization: "Bearer dev-work-journal-token"
      }
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      session: {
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
      }
    });
  });
});
