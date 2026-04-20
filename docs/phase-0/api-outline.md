# Work Journal MVP API Outline

## Purpose

This document defines the first API surface implied by the MVP product and the approved data model.

The goal is not to define every field in final detail. The goal is to lock the resource shape, endpoint responsibilities, and the service boundaries between clients, API, connectors, clustering, and summary generation.

## API Principles

- clients read and write clusters more often than raw events
- raw events remain mostly internal, with limited inspection endpoints
- summaries are derived resources with traceable source clusters
- connector sync work should be asynchronous
- all endpoints are scoped to the authenticated user workspace

## Core Resources

- `workspace`
- `connection`
- `raw_event`
- `cluster`
- `summary`

## Authentication

### Assumption

Session or token-based auth backed by the chosen backend auth system.

### Requirement

Every request is resolved to one active personal workspace for MVP.

## Endpoint Groups

## 1. Workspace

### `GET /api/v1/workspace`

Returns the active workspace profile and user-facing settings.

### `PATCH /api/v1/workspace`

Updates editable workspace fields such as name and timezone.

## 2. Connections

### `GET /api/v1/connections`

Lists configured source connections and their current sync health.

### `POST /api/v1/connections`

Creates a connection setup intent or connection record for a provider.

Request:

```json
{
  "provider": "jira"
}
```

### `POST /api/v1/connections/:id/sync`

Queues a sync job for the connection.

### `PATCH /api/v1/connections/:id`

Updates connection state such as pause or resume.

### `DELETE /api/v1/connections/:id`

Revokes or disconnects a source.

## 3. Manual Evidence

### `POST /api/v1/manual-events`

Creates a manual note or work block that enters the same evidence pipeline as imported data.

Request example:

```json
{
  "type": "note",
  "occurredAt": "2026-04-20T14:30:00Z",
  "title": "Paired with backend on token refresh bug",
  "bodyText": "Found the redirect issue was caused by stale refresh token handling."
}
```

### `GET /api/v1/manual-events`

Returns user-created manual evidence for inspection or editing.

### `PATCH /api/v1/manual-events/:id`

Updates user-created manual evidence.

## 4. Raw Events

### `GET /api/v1/raw-events`

Limited inspection endpoint for debugging and traceability.

Supported query params:

- `date`
- `provider`
- `clusterId`
- `visibility`

This is not a primary end-user screen endpoint. It mainly supports internal tools and evidence inspection in Cluster Detail.

## 5. Clusters

### `GET /api/v1/clusters`

Primary read endpoint for Today and related views.

Supported query params:

- `date`
- `status`
- `pinned`

Response example:

```json
{
  "items": [
    {
      "id": "clu_123",
      "localDate": "2026-04-20",
      "status": "proposed",
      "title": "Fixed auth redirect bug",
      "summary": "Worked on ENG-123 and pushed code updates.",
      "groupingConfidence": 0.87,
      "eventCount": 5,
      "sourceCount": 2,
      "tags": ["bugfix"],
      "pinned": true
    }
  ]
}
```

### `GET /api/v1/clusters/:id`

Returns a detailed cluster plus its evidence and grouping explanation.

### `PATCH /api/v1/clusters/:id`

Updates editable cluster fields.

Editable fields:

- `titleUser`
- `summaryUser`
- `manualContext`
- `clusterKind`
- `tags`
- `pinned`
- `status`

### `POST /api/v1/clusters/:id/merge`

Merges another cluster into the target cluster.

Request:

```json
{
  "sourceClusterId": "clu_456"
}
```

### `POST /api/v1/clusters/:id/split`

Splits selected events into a new cluster.

Request:

```json
{
  "eventIds": ["evt_1", "evt_2"]
}
```

### `POST /api/v1/clusters/:id/events`

Adds an event into a cluster by user action.

### `DELETE /api/v1/clusters/:id/events/:eventId`

Removes an event from a cluster without deleting the source event.

## 6. Summaries

### `GET /api/v1/summaries`

Lists summaries for the workspace.

Supported query params:

- `summaryType`
- `periodStart`
- `periodEnd`

### `POST /api/v1/summaries/generate`

Generates a summary for a period and type from cluster inputs.

Request example:

```json
{
  "summaryType": "standup",
  "periodStart": "2026-04-20",
  "periodEnd": "2026-04-20",
  "clusterIds": ["clu_123", "clu_124"]
}
```

### `GET /api/v1/summaries/:id`

Returns a detailed summary plus linked clusters.

### `PATCH /api/v1/summaries/:id`

Updates user-editable summary fields such as `contentUser` or title.

### `POST /api/v1/summaries/:id/regenerate`

Regenerates system content while preserving user-edited content unless reset is explicitly requested.

## 7. Internal Async Jobs

These do not need to be public HTTP endpoints for end users, but they are required service operations.

- connector sync job
- raw event normalization job
- cluster recomputation job
- summary generation job

## View Models

The client should not resolve field precedence by itself everywhere. The API should return effective fields for convenience.

### Effective Cluster Shape

```json
{
  "id": "clu_123",
  "title": "Fixed auth redirect bug",
  "summary": "Worked on ENG-123 and pushed code updates.",
  "titleGenerated": "Fixed auth redirect bug",
  "titleUser": null,
  "summaryGenerated": "Worked on ENG-123 and pushed code updates.",
  "summaryUser": null
}
```

### Effective Summary Shape

```json
{
  "id": "sum_123",
  "summaryType": "weekly_review",
  "title": "Weekly Review Apr 20 to Apr 24",
  "content": "- Finished ENG-123.\n- Reviewed billing retry PR.",
  "contentGenerated": "- Finished ENG-123.\n- Reviewed billing retry PR.",
  "contentUser": null
}
```

## Phase 0 Decisions Locked By This Outline

- clusters are the primary frontend resource
- manual notes enter the same evidence system as imported data
- connector sync is asynchronous
- cluster shaping actions are explicit API operations
- summary generation reads clusters, not raw events
