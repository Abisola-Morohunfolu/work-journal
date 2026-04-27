import { describe, expect, it, vi } from "vitest";

import { createApiClient } from "./client";
import { ApiError } from "./errors";

const clusterDetailResponse = {
  id: "clu_123",
  localDate: "2026-04-20",
  status: "proposed",
  title: "Fixed auth redirect bug",
  summary: "Worked on ENG-123 and pushed code updates.",
  titleGenerated: "Fixed auth redirect bug",
  titleUser: null,
  summaryGenerated: "Worked on ENG-123 and pushed code updates.",
  summaryUser: null,
  clusterKind: "bugfix",
  manualContext: null,
  primaryTicketKey: "ENG-123",
  primaryRepoName: "work-journal",
  startedAt: "2026-04-20T08:00:00Z",
  endedAt: "2026-04-20T10:00:00Z",
  eventCount: 5,
  sourceCount: 2,
  groupingStrategy: "rules_v1",
  groupingConfidence: 0.87,
  importanceScore: 0.91,
  tags: ["bugfix"],
  pinned: true,
  events: [
    {
      id: "evt_1",
      title: "ENG-123 updated",
      occurredAt: "2026-04-20T08:30:00Z",
      sourceProvider: "jira",
      sourceObjectType: "issue",
      sourceEventType: "issue_updated",
      sourceUrl: "https://jira.example.com/browse/ENG-123",
      ticketKey: "ENG-123",
      repoName: "work-journal",
      branchName: "fix/auth-redirect",
      commitSha: "abcdef1",
      pullRequestRef: null,
      membershipRole: "primary",
      inclusionReason: "same_ticket_key"
    }
  ],
  groupingExplanation: {
    strategy: "rules_v1",
    confidence: 0.87,
    reasons: ["same_ticket_key", "time_window"]
  }
} as const;

function createJsonResponse(body: unknown, init?: ResponseInit) {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: {
      "content-type": "application/json"
    },
    ...init
  });
}

describe("api client", () => {
  it("fetches the authenticated session through the shared auth client", async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
      createJsonResponse({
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
      })
    );

    const client = createApiClient({
      baseUrl: "https://api.example.com/",
      fetch: fetchMock,
      getAccessToken: () => Promise.resolve("token_123")
    });

    const response = await client.auth.getSession();
    const [calledUrl, calledInit] = fetchMock.mock.calls[0] ?? [];

    expect(response.session.localUserId).toBe("user_local_maya");
    expect(calledUrl).toBe("https://api.example.com/api/v1/auth/session");
    expect(calledInit).toMatchObject({
      headers: {
        Authorization: "Bearer token_123"
      }
    });
  });

  it("adds the bearer token and validates workspace responses", async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
      createJsonResponse({
        workspace: {
          id: "ws_123",
          name: "Mac's Journal",
          timezone: "Africa/Lagos"
        }
      }),
    );

    const client = createApiClient({
      baseUrl: "https://api.example.com/",
      fetch: fetchMock,
      getAccessToken: () => Promise.resolve("token_123")
    });

    const response = await client.workspace.getWorkspace();
    const [calledUrl, calledInit] = fetchMock.mock.calls[0] ?? [];

    expect(response.workspace.name).toBe("Mac's Journal");
    expect(calledUrl).toBe("https://api.example.com/api/v1/workspace");
    expect(calledInit).toMatchObject({
      headers: {
        Authorization: "Bearer token_123"
      }
    });
  });

  it("serializes cluster list query params", async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
      createJsonResponse({
        items: [
          {
            id: "clu_123",
            localDate: "2026-04-20",
            status: "proposed",
            title: "Fixed auth redirect bug",
            summary: "Worked on ENG-123 and pushed code updates.",
            titleGenerated: "Fixed auth redirect bug",
            titleUser: null,
            summaryGenerated: "Worked on ENG-123 and pushed code updates.",
            summaryUser: null,
            groupingConfidence: 0.87,
            eventCount: 5,
            sourceCount: 2,
            tags: ["bugfix"],
            pinned: true
          }
        ]
      }),
    );

    const client = createApiClient({
      baseUrl: "https://api.example.com",
      fetch: fetchMock
    });

    await client.clusters.listClusters({
      date: "2026-04-20",
      status: "proposed",
      pinned: true
    });

    const [calledUrl] = fetchMock.mock.calls[0] ?? [];

    expect(calledUrl).toBe(
      "https://api.example.com/api/v1/clusters?date=2026-04-20&status=proposed&pinned=true",
    );
  });

  it("parses detailed cluster responses", async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(createJsonResponse(clusterDetailResponse));
    const client = createApiClient({
      baseUrl: "https://api.example.com",
      fetch: fetchMock
    });

    const response = await client.clusters.getCluster("clu_123");

    expect(response.events[0]?.ticketKey).toBe("ENG-123");
  });

  it("throws a typed api error for non-ok responses", async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
      createJsonResponse(
        { message: "bad request" },
        {
          status: 400
        },
      ),
    );

    const client = createApiClient({
      baseUrl: "https://api.example.com",
      fetch: fetchMock
    });

    await expect(
      client.summaries.generateSummary({
        summaryType: "standup",
        periodStart: "2026-04-20",
        periodEnd: "2026-04-20",
        clusterIds: ["clu_123"]
      }),
    ).rejects.toBeInstanceOf(ApiError);
  });
});
