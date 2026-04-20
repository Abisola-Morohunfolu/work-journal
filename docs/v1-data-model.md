# Work Journal V1 Data Model

## Purpose

This document defines the first production data model for Work Journal. The goal is to support the MVP promise:

`raw work activity in, clean work story out`

V1 needs to handle:

- personal journaling for one user per workspace
- imported activity from Jira and git-based sources
- manual notes and manual work context
- grouping, deduping, and shaping work into clusters
- generated daily and weekly summaries backed by evidence

## Design Principles

1. Raw evidence stays separate from user-shaped work stories.
2. Imported events should be mostly immutable after ingestion.
3. Clusters are the main product object, because that is what the user edits.
4. Summaries are derived outputs, not source-of-truth records.
5. Grouping should be traceable. AI can assist with naming and summarization, but the event-to-cluster structure should stay explainable.

## Scope

In scope for V1:

- one personal workspace
- Jira, git, and manual event sources
- daily activity reconstruction
- weekly rollups
- standup and journal-style summaries

Out of scope for V1:

- multi-user team reporting
- collaborative editing
- billing-grade time tracking
- approvals and workflow automation
- deep semantic clustering as the only grouping method

## Core Entity Relationship

```mermaid
erDiagram
    WORKSPACES ||--o{ CONNECTIONS : has
    WORKSPACES ||--o{ RAW_EVENTS : owns
    WORKSPACES ||--o{ CLUSTERS : owns
    WORKSPACES ||--o{ SUMMARIES : owns
    CONNECTIONS ||--o{ RAW_EVENTS : imports
    RAW_EVENTS ||--o{ CLUSTER_EVENTS : participates_in
    CLUSTERS ||--o{ CLUSTER_EVENTS : contains
    CLUSTERS ||--o{ SUMMARY_CLUSTERS : included_in
    SUMMARIES ||--o{ SUMMARY_CLUSTERS : contains
```

## Layer Model

### 1. Evidence Layer

Stores imported or manually created `raw_events`. This is the connector boundary.

### 2. Story Layer

Stores `clusters` plus `cluster_events`. This is the main product surface where grouping, deduping, renaming, merging, and context editing happen.

### 3. Output Layer

Stores `summaries` plus `summary_clusters`. This is where daily journals, standups, and weekly recaps live.

## Supporting Entities

These are not the product center, but they are required to make the core entities usable.

### `workspaces`

Represents one personal journal space for one user.

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `id` | `uuid` | yes | Primary key |
| `owner_user_id` | `uuid` | yes | Auth user reference |
| `name` | `text` | yes | Usually user-defined workspace name |
| `timezone` | `text` | yes | Used for daily and weekly bucketing |
| `created_at` | `timestamptz` | yes | |
| `updated_at` | `timestamptz` | yes | |

### `connections`

Represents an integration or local/manual event source.

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `id` | `uuid` | yes | Primary key |
| `workspace_id` | `uuid` | yes | FK to `workspaces` |
| `provider` | `text` | yes | `jira`, `github`, `gitlab`, `local_git`, `manual`, later `asana`, `trello` |
| `status` | `text` | yes | `active`, `paused`, `error`, `revoked` |
| `external_account_id` | `text` | no | Provider account or site reference |
| `external_account_name` | `text` | no | Human label for UI |
| `sync_cursor` | `jsonb` | no | Stores provider sync checkpoint |
| `settings` | `jsonb` | yes | Connector-specific config |
| `last_synced_at` | `timestamptz` | no | Last successful sync |
| `created_at` | `timestamptz` | yes | |
| `updated_at` | `timestamptz` | yes | |

## Core Entities

## 1. `raw_events`

`raw_events` are the atomic pieces of evidence imported from tools or created manually by the user.

Examples:

- Jira issue status changed
- Jira issue commented on
- Git commit created
- Pull request reviewed
- Manual note added
- Manual deep-work block added

### Why this entity exists

This table gives the system a stable evidence log. Connectors only need to write normalized events into this table. Grouping and summarization operate on top of it.

### Fields

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `id` | `uuid` | yes | Primary key |
| `workspace_id` | `uuid` | yes | FK to `workspaces` |
| `connection_id` | `uuid` | no | FK to `connections`; nullable for internal/manual system events |
| `source_provider` | `text` | yes | `jira`, `github`, `gitlab`, `local_git`, `manual` |
| `source_object_type` | `text` | yes | `issue`, `comment`, `commit`, `pull_request`, `review`, `note`, `work_block` |
| `source_event_type` | `text` | yes | Normalized verb such as `issue_updated`, `commit_pushed`, `manual_note_added` |
| `external_id` | `text` | no | Provider-native identifier when available |
| `dedupe_fingerprint` | `text` | yes | Internal fingerprint for dedupe and idempotent reprocessing |
| `occurred_at` | `timestamptz` | yes | When the event happened in the source system |
| `ingested_at` | `timestamptz` | yes | When we stored it |
| `actor_name` | `text` | no | Human-readable actor |
| `actor_external_id` | `text` | no | Provider-native actor reference |
| `title` | `text` | yes | Short event label for UI |
| `body_text` | `text` | no | Optional detailed text or note body |
| `canonical_text` | `text` | yes | Normalized text used for grouping and summarization |
| `source_url` | `text` | no | Deep link back to Jira, GitHub, etc. |
| `ticket_key` | `text` | no | For Jira-linked work, e.g. `ENG-123` |
| `repo_name` | `text` | no | Repository identifier |
| `branch_name` | `text` | no | Useful for git grouping |
| `commit_sha` | `text` | no | Set for commit events |
| `pull_request_ref` | `text` | no | PR number or external ref |
| `visibility` | `text` | yes | `active`, `suppressed`, `deleted_source` |
| `noise_score` | `numeric(5,4)` | yes | How likely this event is low-value noise |
| `importance_score` | `numeric(5,4)` | yes | Heuristic importance for ranking |
| `grouping_hints` | `jsonb` | yes | Rule hints like `same_ticket_key`, `same_branch`, `time_window` |
| `metadata` | `jsonb` | yes | Structured normalized fields that are still provider-specific |
| `raw_payload` | `jsonb` | yes | Raw provider payload for audit and reprocessing |
| `created_at` | `timestamptz` | yes | |
| `updated_at` | `timestamptz` | yes | |

### V1 Rules

- `raw_events` are append-only for normal product flow.
- We may update enrichment fields such as `noise_score`, `importance_score`, `grouping_hints`, and `visibility`.
- Connectors must not write directly into `clusters` or `summaries`.
- Events should be idempotent on import. Prefer a uniqueness rule around provider identity when possible.

### Suggested uniqueness and indexes

- Unique: `workspace_id + connection_id + external_id` when `external_id` exists
- Index: `workspace_id, occurred_at desc`
- Index: `workspace_id, ticket_key`
- Index: `workspace_id, repo_name, branch_name`
- Index: `workspace_id, dedupe_fingerprint`

## 2. `clusters`

`clusters` are the product’s main work object. They represent a meaningful piece of work built from one or more events.

Examples:

- Fixed login redirect bug
- Reviewed billing PR
- Investigated flaky CI failures
- Prepared sprint planning notes

### Why this entity exists

Users should not have to journal from raw events. The product needs a user-shapeable layer where noisy evidence becomes a coherent work item.

### Fields

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `id` | `uuid` | yes | Primary key |
| `workspace_id` | `uuid` | yes | FK to `workspaces` |
| `local_date` | `date` | yes | Day bucket in workspace timezone |
| `status` | `text` | yes | `proposed`, `confirmed`, `dismissed`, `archived` |
| `cluster_kind` | `text` | no | Optional label such as `feature`, `bugfix`, `review`, `research`, `support` |
| `title_generated` | `text` | no | System-generated cluster title |
| `title_user` | `text` | no | User override title |
| `summary_generated` | `text` | no | System-generated one or two sentence summary |
| `summary_user` | `text` | no | User override summary |
| `manual_context` | `text` | no | Additional context entered by the user |
| `primary_ticket_key` | `text` | no | Most representative ticket key |
| `primary_repo_name` | `text` | no | Most representative repo |
| `started_at` | `timestamptz` | no | Earliest event in cluster |
| `ended_at` | `timestamptz` | no | Latest event in cluster |
| `event_count` | `integer` | yes | Cached count for reads |
| `source_count` | `integer` | yes | Cached distinct source count |
| `grouping_strategy` | `text` | yes | `rules_v1`, later `hybrid_v2` |
| `grouping_confidence` | `numeric(5,4)` | yes | Confidence score for auto-grouping |
| `importance_score` | `numeric(5,4)` | yes | Combined rank score |
| `tags` | `text[]` | yes | User or system tags |
| `pinned` | `boolean` | yes | User marks cluster as notable |
| `created_by` | `text` | yes | `system` or `user` |
| `last_shaped_at` | `timestamptz` | no | Last time user edited cluster composition or text |
| `created_at` | `timestamptz` | yes | |
| `updated_at` | `timestamptz` | yes | |

### Title and summary resolution

For UI and exports:

- effective title = `title_user` if present, otherwise `title_generated`
- effective summary = `summary_user` if present, otherwise `summary_generated`

### V1 Rules

- A cluster belongs to one workspace and one local day.
- A cluster can be fully system-generated first, then user-shaped later.
- Dismissed clusters remain stored for audit and future tuning.
- Clusters are allowed to exist with low confidence so the user can quickly correct them.

### Suggested indexes

- Index: `workspace_id, local_date, status`
- Index: `workspace_id, pinned, local_date`
- Index: `workspace_id, primary_ticket_key`

## 3. `cluster_events`

This join table links evidence to story.

### Why this entity exists

We need flexibility to merge, split, and reorder cluster contents without mutating the raw event itself.

### Fields

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `cluster_id` | `uuid` | yes | FK to `clusters` |
| `event_id` | `uuid` | yes | FK to `raw_events` |
| `membership_role` | `text` | yes | `primary`, `supporting`, `context` |
| `inclusion_reason` | `text` | yes | `same_ticket_key`, `same_branch`, `time_window`, `user_merge`, `user_add` |
| `added_by` | `text` | yes | `system` or `user` |
| `position` | `integer` | yes | Stable ordering inside the cluster detail view |
| `created_at` | `timestamptz` | yes | |

### V1 Rules

- An event should belong to at most one active cluster for a given workspace day.
- Weekly views should roll up clusters, not re-cluster raw events from scratch.
- If a user removes an event from a cluster, the system should preserve the raw event and only change membership.

## 4. `summaries`

`summaries` are generated outputs derived from clusters for a defined time window and format.

Examples:

- daily journal
- daily standup update
- weekly review

### Why this entity exists

The product promise is not only to group work, but to turn it into something reusable. Summaries should be saved so users can revisit, edit, and export them.

### Fields

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `id` | `uuid` | yes | Primary key |
| `workspace_id` | `uuid` | yes | FK to `workspaces` |
| `summary_type` | `text` | yes | `daily_journal`, `standup`, `weekly_review` |
| `period_start` | `date` | yes | Inclusive local date |
| `period_end` | `date` | yes | Inclusive local date |
| `timezone` | `text` | yes | Timezone used to compute the period |
| `status` | `text` | yes | `generated`, `edited`, `shared`, `archived` |
| `title` | `text` | yes | UI title for the summary |
| `content_generated` | `text` | yes | Generated markdown or rich text source |
| `content_user` | `text` | no | User-edited override |
| `structure` | `jsonb` | yes | Structured sections and bullets for UI rendering |
| `generation_strategy` | `text` | yes | `template_v1`, `llm_v1`, or hybrid |
| `generated_from_cluster_count` | `integer` | yes | Cached count for traceability |
| `generation_metadata` | `jsonb` | yes | Model, template, token count, warnings |
| `created_at` | `timestamptz` | yes | |
| `updated_at` | `timestamptz` | yes | |

### Content resolution

For UI and export:

- effective content = `content_user` if present, otherwise `content_generated`

### V1 Rules

- Summaries are derived from clusters, not raw events.
- Regenerating a summary should update generated fields without deleting user edits unless the user explicitly resets them.
- Different summary types may point to the same underlying cluster set.

### Suggested indexes

- Index: `workspace_id, summary_type, period_start desc`
- Index: `workspace_id, status`

## 5. `summary_clusters`

This join table links summaries to the clusters they were generated from.

### Why this entity exists

This preserves evidence traceability. A weekly recap should be explainable back to the exact clusters that produced it.

### Fields

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `summary_id` | `uuid` | yes | FK to `summaries` |
| `cluster_id` | `uuid` | yes | FK to `clusters` |
| `position` | `integer` | yes | Display order inside the summary |
| `included_by` | `text` | yes | `system` or `user` |
| `created_at` | `timestamptz` | yes | |

## Lifecycle

### Ingestion flow

1. Connector pulls source data from Jira, git, or manual entry.
2. Source data is normalized into `raw_events`.
3. Dedupe and scoring logic enrich the event.
4. Grouping service assigns events into `clusters`.
5. User reshapes the resulting clusters.
6. Summary service generates `summaries` from selected clusters.

### Mutation boundaries

- Connectors own `connections` and `raw_events`.
- Grouping logic owns `clusters` and `cluster_events` before user edits.
- Users can edit cluster title, summary, tags, context, and composition.
- Summaries can be regenerated, but user overrides remain first-class.

## V1 Grouping and Dedupe Rules

The first version should stay deterministic and explainable.

Group by:

- same Jira ticket key
- same repository plus branch
- linked PR and commit references
- text similarity on normalized title or canonical text
- time proximity within a reasonable activity window

Dedupe or suppress by:

- repeated status churn on the same ticket
- commit bursts that should read as one coding session
- bot or automation events
- tiny events with low information value

This is why `grouping_hints`, `dedupe_fingerprint`, `noise_score`, and `grouping_confidence` exist in the schema.

## Example Objects

### Example raw event

```json
{
  "source_provider": "jira",
  "source_object_type": "issue",
  "source_event_type": "issue_updated",
  "external_id": "10093",
  "occurred_at": "2026-04-06T09:22:00Z",
  "title": "ENG-123 moved to In Review",
  "canonical_text": "eng-123 auth redirect fix moved to in review",
  "ticket_key": "ENG-123",
  "source_url": "https://jira.example.com/browse/ENG-123",
  "grouping_hints": {
    "ticket_key": "ENG-123"
  }
}
```

### Example cluster

```json
{
  "local_date": "2026-04-06",
  "status": "proposed",
  "title_generated": "Fixed auth redirect bug",
  "summary_generated": "Worked on ENG-123, pushed code updates, and moved the ticket toward review.",
  "primary_ticket_key": "ENG-123",
  "grouping_strategy": "rules_v1",
  "grouping_confidence": 0.87,
  "event_count": 5,
  "source_count": 2
}
```

### Example summary

```json
{
  "summary_type": "standup",
  "period_start": "2026-04-06",
  "period_end": "2026-04-06",
  "title": "Standup for Apr 6",
  "content_generated": "- Finished the auth redirect fix on ENG-123.\n- Reviewed the billing retry PR.\n- Investigated flaky CI failures.",
  "generated_from_cluster_count": 3
}
```

## Architecture Consequences

This model implies a clean service split:

- connector workers write `raw_events`
- clustering workers build `clusters`
- summary generation reads clusters and writes `summaries`
- web and mobile clients mainly operate on clusters and summaries

That separation matters because it lets us add new providers like Asana or Trello later without changing the product surface.

## Deferred For V2

- team and manager views
- shared workspaces
- billing-grade durations and approvals
- semantic embeddings for clustering
- per-summary prompt customization
- explicit review cycles and performance review objects

## Recommendation

This should be the baseline schema direction for the MVP:

- make `raw_events` immutable evidence
- make `clusters` the core editable object
- make `summaries` derived and traceable

That gives us the right foundation for both the product UX and the integration architecture.
