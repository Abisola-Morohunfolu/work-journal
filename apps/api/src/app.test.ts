import { afterEach, describe, expect, it } from "vitest";

import { buildApiApp } from "./app";
import type { PlatformJobQueueService } from "./queue/service";
import type { WorkspaceBootstrapService } from "./workspace/service";

const fixedNow = () => new Date("2026-04-23T08:30:00.000Z");

function createWorkspaceBootstrapService(): WorkspaceBootstrapService {
  let workspace = {
    id: "ws_local_maya",
    name: "Maya Adeyemi's Work Journal",
    timezone: "Africa/Lagos"
  };

  return {
    ensureWorkspaceForSession: () =>
      Promise.resolve({
        localUserId: "user_local_maya",
        workspace
      }),
    getWorkspaceForSession: () => Promise.resolve(workspace),
    updateWorkspaceForSession: (_session, input) => {
      workspace = {
        id: workspace.id,
        name: input.name ?? workspace.name,
        timezone: input.timezone ?? workspace.timezone
      };

      return Promise.resolve(workspace);
    }
  };
}

async function createApp() {
  const platformJobQueueService: PlatformJobQueueService = {
    enqueueSampleJob: () => Promise.resolve("job_sample_1"),
    enqueueConnectionSyncJob: () => Promise.resolve("job_connection_sync_1"),
    enqueueClusterRefreshJob: () => Promise.resolve("job_cluster_refresh_1"),
    enqueueSummaryGenerateJob: () => Promise.resolve("job_summary_generate_1")
  };
  const app = await buildApiApp({
    now: fixedNow,
    platformJobQueueService,
    workspaceBootstrapService: createWorkspaceBootstrapService()
  });

  appsUnderTest.push(app);

  return app;
}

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
    const app = await createApp();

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
    const app = await createApp();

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
    const app = await createApp();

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
    const app = await createApp();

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

  it("returns the authenticated workspace for the development auth token", async () => {
    const app = await createApp();

    const response = await app.inject({
      method: "GET",
      url: "/api/v1/workspace",
      headers: {
        authorization: "Bearer dev-work-journal-token"
      }
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      workspace: {
        id: "ws_local_maya",
        name: "Maya Adeyemi's Work Journal",
        timezone: "Africa/Lagos"
      }
    });
  });

  it("updates the authenticated workspace", async () => {
    const app = await createApp();

    const response = await app.inject({
      method: "PATCH",
      url: "/api/v1/workspace",
      headers: {
        authorization: "Bearer dev-work-journal-token"
      },
      payload: {
        name: "Acme Platform Core",
        timezone: "UTC"
      }
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      workspace: {
        id: "ws_local_maya",
        name: "Acme Platform Core",
        timezone: "UTC"
      }
    });
  });

  it("enqueues the sample job for the authenticated workspace", async () => {
    const app = await createApp();

    const response = await app.inject({
      method: "POST",
      url: "/api/v1/jobs/sample",
      headers: {
        authorization: "Bearer dev-work-journal-token"
      }
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      jobId: "job_sample_1",
      jobName: "worker.sample"
    });
  });

  it("enqueues the connector sync placeholder job", async () => {
    const app = await createApp();

    const response = await app.inject({
      method: "POST",
      url: "/api/v1/jobs/connection-sync",
      headers: {
        authorization: "Bearer dev-work-journal-token"
      },
      payload: {
        provider: "github"
      }
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      jobId: "job_connection_sync_1",
      jobName: "connection.sync.requested"
    });
  });

  it("enqueues the cluster refresh placeholder job", async () => {
    const app = await createApp();

    const response = await app.inject({
      method: "POST",
      url: "/api/v1/jobs/cluster-refresh",
      headers: {
        authorization: "Bearer dev-work-journal-token"
      },
      payload: {
        localDate: "2026-04-25"
      }
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      jobId: "job_cluster_refresh_1",
      jobName: "cluster.refresh.requested"
    });
  });

  it("enqueues the summary generation placeholder job", async () => {
    const app = await createApp();

    const response = await app.inject({
      method: "POST",
      url: "/api/v1/jobs/summary-generate",
      headers: {
        authorization: "Bearer dev-work-journal-token"
      },
      payload: {
        summaryType: "standup",
        periodStart: "2026-04-21",
        periodEnd: "2026-04-25",
        clusterIds: ["clu_123"]
      }
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      jobId: "job_summary_generate_1",
      jobName: "summary.generate.requested"
    });
  });
});
