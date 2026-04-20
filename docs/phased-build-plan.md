# Work Journal Phased Build Plan

## Goal

Build Work Journal in a way that proves the core product value early:

`turn noisy work activity into a useful, editable work story`

The main delivery risk is not UI polish or connector count. It is whether grouping, deduping, and summarization actually save users time. This plan is sequenced to validate that first.

## Planning Assumptions

- MVP user is an individual software engineer
- primary platforms are web and mobile through a shared React Native codebase
- backend is a separate API plus background job workers
- first integrations are Jira and git-based sources
- summary types for MVP are daily journal, standup, and weekly review

## Recommended Build Sequence

```mermaid
flowchart LR
    P0["Phase 0\nProduct and UX Lock"] --> P1["Phase 1\nPlatform Foundation"]
    P1 --> P2["Phase 2\nCore Journal Engine"]
    P2 --> P3["Phase 3\nFirst Integrations"]
    P3 --> P4["Phase 4\nSummaries and Output"]
    P4 --> P5["Phase 5\nBeta Hardening"]
    P5 --> P6["Phase 6\nExpansion"]
```

## Release Milestones

- Internal prototype: end of Phase 2
- Usable alpha with real source data: end of Phase 3
- Closed beta with summaries: end of Phase 4
- MVP launch candidate: end of Phase 5

## Phase 0: Product and UX Lock

### Objective

Freeze the MVP product shape before implementation starts.

### Scope

- finalize the primary persona and use cases
- define MVP success metrics
- confirm the first 3 screens: Today, Cluster Detail, Summaries
- confirm cross-platform direction and backend stack
- define the connector order: Jira first, then git-based source
- convert the data model into API and UX requirements

### Deliverables

- PRD
- screen flows and low-fidelity wireframes
- approved v1 data model
- API surface outline
- technical architecture decision record

### Exit Criteria

- the team can describe the MVP in one paragraph
- there is no ambiguity about what is in or out of v1
- design and backend can start without reopening core product questions

## Phase 1: Platform Foundation

### Objective

Create the technical base for shipping web, mobile, backend, and shared domain code.

### Scope

- monorepo setup
- `apps/mobile` with Expo and React Native
- `apps/web` or shared Expo web target, depending on chosen delivery model
- shared packages for UI tokens, types, API client, and domain models
- backend service with auth, database, migrations, and job queue
- environment management, CI, logging, error tracking, and deployment setup

### Deliverables

- running web app shell
- running mobile app shell
- authenticated user session flow
- database connected with migrations
- background worker scaffold
- basic observability and CI pipeline

### Exit Criteria

- a signed-in user can open the app on web and mobile
- backend deploys cleanly across environments
- schema changes can be migrated safely
- background jobs can be scheduled and observed

## Phase 2: Core Journal Engine

### Objective

Build the product core without depending on full external integrations.

### Scope

- implement `workspaces`, `connections`, `raw_events`, `clusters`, `cluster_events`, `summaries`, and `summary_clusters`
- manual note entry and manual work block entry
- event normalization pipeline
- deterministic grouping and dedupe engine
- Today screen with grouped clusters
- Cluster Detail screen with merge, split, rename, dismiss, and add-context actions
- seed and fixture data for realistic product testing

### Deliverables

- user can create manual work evidence
- raw events can be clustered into day-based work items
- user can shape cluster title, contents, and context
- system records enough traceability to explain cluster composition

### Exit Criteria

- the product works end-to-end with manual data only
- a user can reconstruct a day in under 5 minutes using the interface
- cluster edits persist cleanly and do not mutate raw evidence

### Why This Phase Matters

If this phase does not feel useful, more integrations will only add better noise. This is the phase that proves the journaling engine.

## Phase 3: First Integrations

### Objective

Connect real source systems and prove that imported work can feed the journal engine.

### Scope

- Jira connector with auth, sync cursor handling, and normalized events
- first git-based connector
- connection management UI
- source sync status, sync errors, and reconnect flows
- dedupe against repeated imports
- noise suppression for low-value or bot-generated events

### Recommended Order

1. Jira
2. GitHub or GitLab activity
3. optional local git ingestion if it still looks necessary after hosted git support

### Deliverables

- connected account flow
- imported real events visible in Today
- first-pass grouping from Jira plus git activity
- sync auditability and retry behavior

### Exit Criteria

- a real user can connect Jira and one git source
- new events sync reliably into the workspace
- imported noise is low enough that the cluster view is still usable

## Phase 4: Summaries and Output

### Objective

Turn shaped clusters into reusable daily and weekly outputs.

### Scope

- summary generation service
- daily journal generation
- standup summary generation
- weekly review generation
- summary editing and regeneration rules
- copy, export, and share-ready formatting
- cluster pinning and notable-work handling

### Deliverables

- Summaries screen
- generated outputs backed by cluster evidence
- user overrides for summary text
- regeneration flow that preserves edits safely

### Exit Criteria

- users can generate a credible standup from one day of work
- users can generate a useful weekly review from clustered activity
- summaries are traceable back to supporting clusters

## Phase 5: Beta Hardening

### Objective

Make the MVP reliable enough for regular real-world use.

### Scope

- performance tuning for clustering and summary reads
- onboarding improvements
- empty and failure states
- mobile interaction polish
- sync monitoring and operational alerts
- security review for auth and connector secrets
- analytics for retention, cluster correction rate, summary usage, and sync health

### Deliverables

- beta onboarding flow
- operational dashboards and alerts
- event replay or reprocessing tools
- stable release checklist

### Exit Criteria

- sync failures are visible and recoverable
- the app is stable on web and mobile
- usage data is available to evaluate MVP success
- the team is confident inviting closed beta users

## Phase 6: Expansion

### Objective

Add coverage and intelligence after the MVP loop is validated.

### Scope

- Asana and Trello connectors
- better clustering heuristics and hybrid AI grouping
- richer review outputs and performance-review mode
- calendar or meeting ingestion if justified by user demand
- search improvements and advanced filters
- manager or shared views only if the product direction expands beyond personal use

### Exit Criteria

- new integrations slot into the existing evidence-to-cluster pipeline cleanly
- added intelligence improves correction rate instead of reducing trust

## Suggested Team Focus By Phase

### Early phases

- one product/design lead
- one frontend engineer
- one backend engineer

### Integration and beta phases

- add stronger backend and infra focus
- keep design involved around shaping, summaries, and onboarding

## Key Risks and How the Plan Handles Them

### Risk: Too much connector work before the product is useful

Response:

Phase 2 proves value with manual and seeded data before heavy integration work.

### Risk: Raw activity feels noisy and untrustworthy

Response:

The data model and Phase 2 center on deterministic grouping, dedupe, and user correction flows before adding smarter AI.

### Risk: Cross-platform delivery slows everything down

Response:

Phase 1 establishes a shared codebase strategy early so platform overhead is managed once, not repeatedly.

### Risk: Summaries sound impressive but are not grounded

Response:

Phase 4 only generates from clusters that are already editable and traceable to evidence.

## Recommended Next Artifact

The next concrete planning step should be a `Phase 0 PRD` that includes:

- problem statement
- target user
- MVP feature list
- non-goals
- primary user flows
- success metrics
- first release architecture

That PRD should become the decision document used to start implementation.
