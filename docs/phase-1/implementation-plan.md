# Phase 1 Implementation Plan

## Objective

Create the technical base needed to ship Work Journal on web and mobile with a separate backend API, Postgres, background workers, and shared TypeScript packages.

## Phase 1 Outcome

At the end of this phase:

- the monorepo exists and is runnable
- web and mobile shells exist through the universal Expo client behind auth
- API and worker services are scaffolded
- Postgres and migrations are connected
- shared packages exist for domain contracts, config, UI primitives, and API client
- CI and environment setup are usable enough for implementation to continue safely

## Constraints From Phase 0

- keep web and mobile on a shared React Native plus Expo direction where practical
- use a separate backend service
- use Postgres as the source of truth
- design for async jobs from the beginning
- optimize Phase 1 for implementation speed without blocking future integrations

## Workstreams

### 1. Technical Decisions

Resolve the open choices deferred by ADR-001:

- exact API framework
- auth provider
- ORM and migration tooling
- queue technology
- deployment target

### 2. Monorepo Foundation

Set up the repo layout, package manager, TypeScript configs, linting, formatting, testing defaults, and shared scripts.

### 3. Client Shells

Create `apps/mobile` as a universal Expo client with shared navigation and authenticated shells for mobile and web.

### 4. Backend Foundation

Create `apps/api` and connect auth, database, migrations, and basic service structure.

### 5. Worker Foundation

Create `apps/worker`, queue connectivity, job registration, and basic job observability.

### 6. Shared Packages

Create:

- `packages/domain`
- `packages/api-client`
- `packages/ui`
- `packages/config`

### 7. Delivery and Operations

Set up local environment conventions, CI, logging, health checks, and deployment baseline.

## Milestones

## Milestone M1: Decisions Locked

### Goal

Freeze the implementation choices that would otherwise cause rework.

### Output

- package manager and workspace strategy chosen
- API framework chosen
- auth approach chosen
- ORM and migration approach chosen
- queue approach chosen
- deployment baseline chosen

## Milestone M2: Repo Skeleton Running

### Goal

Make the monorepo boot and run with all top-level apps and packages present.

### Output

- repo structure created
- root scripts exist
- universal client, API, and worker apps start locally
- shared packages compile

## Milestone M3: Backend and Auth Baseline

### Goal

Create a real backend foundation instead of a placeholder scaffold.

### Output

- auth is working
- Postgres is connected
- migrations run
- workspace bootstrap works after sign-in
- API health endpoints exist

## Milestone M4: Queue and Worker Baseline

### Goal

Prove async processing infrastructure is ready for Phase 2 and Phase 3.

### Output

- worker starts
- queue client works
- sample jobs run
- retries and failure visibility exist

## Milestone M5: Delivery Baseline

### Goal

Make the platform safe to keep building on.

### Output

- CI runs lint, typecheck, and tests
- environment setup is documented
- deploy targets are defined
- structured logs and basic monitoring hooks exist

## Critical Path

```mermaid
flowchart LR
    D1["M1 Decisions"] --> R1["M2 Repo Skeleton"]
    R1 --> B1["M3 Backend and Auth"]
    B1 --> W1["M4 Queue and Worker"]
    W1 --> O1["M5 Delivery Baseline"]
```

## Recommended Execution Order

1. lock decisions that affect repo shape and infra
2. scaffold the repo and shared packages
3. stand up client shells
4. stand up API with auth and Postgres
5. stand up worker and queue
6. add CI, env, deploy, and observability baseline

## Phase 1 Exit Criteria Mapping

### Exit Criterion

`a signed-in user can open the app on web and mobile`

Covered by:

- client shell tasks
- auth tasks
- workspace bootstrap tasks

### Exit Criterion

`backend deploys cleanly across environments`

Covered by:

- API foundation tasks
- deployment tasks
- environment strategy tasks

### Exit Criterion

`schema changes can be migrated safely`

Covered by:

- ORM and migration tasks
- Postgres setup tasks
- CI validation tasks

### Exit Criterion

`background jobs can be scheduled and observed`

Covered by:

- queue choice
- worker scaffold
- sample jobs
- logging and health tasks

## Phase 1 Risks

### Risk: Too many tooling choices delay implementation

Response:

Limit decision work to what changes repo or runtime shape. Defer non-critical preferences.

### Risk: Web and mobile divergence starts too early

Response:

Keep Phase 1 focused on shared shells, shared contracts, and shared packages. Do not over-specialize UI yet.

### Risk: Worker setup is postponed and later blocks integrations

Response:

Include a real worker in Phase 1 even if it only runs sample jobs at first.

## What To Defer

Do not pull these into Phase 1 unless they become blockers:

- production-grade design system depth
- full domain schema implementation
- integration-specific logic
- clustering logic
- summary generation logic
- advanced analytics

## What Phase 2 Should Inherit

Phase 2 should begin with:

- a working repo
- authenticated user context
- workspace bootstrap path
- database and migrations
- worker and queue plumbing
- shared contracts and app shells

If Phase 2 has to rebuild any of the above, Phase 1 was incomplete.
