# ADR-001: MVP Architecture Direction

## Status

Accepted

## Context

Work Journal needs to support:

- web and mobile clients
- a shared product model built around events, clusters, and summaries
- async connector sync and background processing
- future expansion to more providers without changing the main product surface

The MVP must stay simple enough to build quickly, but not so simple that the first integrations or summaries force a rewrite.

## Decision

Use a shared TypeScript monorepo with:

- React Native plus Expo as the mobile foundation
- web delivered through the shared React Native stack where practical
- a separate backend API service
- Postgres as the primary database
- background workers for connector sync, clustering, and summary generation

## Why This Direction

### Shared Client Model

The product surface across web and mobile is highly similar:

- Today screen
- Cluster Detail
- Summaries

Using React Native with Expo allows shared component and state logic while still supporting mobile well. Web can reuse the same domain and UI foundations for MVP instead of building two separate frontend systems.

### Separate Backend

The backend needs responsibilities that should not live in the client:

- auth and workspace resolution
- persistence of evidence, clusters, and summaries
- connector secret handling
- async ingestion and recomputation
- summary generation orchestration

### Postgres

The domain model is relational and traceability-heavy:

- clusters join to many events
- summaries join to many clusters
- sync state and auditability matter

Postgres is the right default for this shape.

### Worker Model

Connector sync and recomputation are async by nature. They should be queue-backed jobs, not client-blocking request flows.

## Initial Monorepo Shape

```text
work-journal/
  apps/
    mobile/
    web/
    api/
    worker/
  packages/
    ui/
    domain/
    api-client/
    config/
```

Phase 1 refinement:

See `docs/phase-1/decisions/p1-02-web-delivery-strategy.md`.
The foundation phase will start with `apps/mobile` as the universal Expo client with web enabled.
A dedicated `apps/web` app is deferred until product needs justify it.

## Service Responsibilities

### `apps/mobile`

- mobile shell
- shared core screens
- manual capture flows

### `apps/web`

- deferred in Phase 1
- can be introduced later if Work Journal needs a dedicated web runtime beyond Expo web

### `apps/api`

- auth and session handling
- REST API
- workspace resolution
- persistence and domain orchestration

### `apps/worker`

- connector sync jobs
- raw event normalization
- cluster recomputation
- summary generation

### `packages/domain`

- shared types
- request and response contracts
- domain enums and validation schemas

### `packages/ui`

- shared visual primitives and design tokens

### `packages/api-client`

- typed API client consumed by web and mobile

## Alternatives Considered

### Alternative 1: Separate web and mobile apps with no shared UI

Rejected because the MVP only has three core screens and a shared domain. Separate stacks would increase delivery cost before product value is proven.

### Alternative 2: Fully serverless backend with no worker service

Rejected because sync, clustering, and summary generation are long-running or retry-heavy operations and need explicit job handling.

### Alternative 3: Client-only prototype first

Rejected because connector auth, sync state, and evidence traceability are core requirements, not add-ons.

## Consequences

### Positive

- clear separation between clients, API, and async processing
- easier to add new integrations later
- shared contracts across web and mobile
- reduced duplication for MVP screens

### Negative

- monorepo and shared package discipline is required early
- Expo web and desktop interaction differences need deliberate UX work
- background job infrastructure adds setup complexity in Phase 1

## Phase 1 Implications

Phase 1 should produce:

- monorepo scaffolding
- app shells for web and mobile
- API service with auth and database connectivity
- worker scaffold with queue integration
- shared packages for domain types, UI tokens, and API client

## Open Questions Deferred To Phase 1

- exact API framework
- exact auth provider
- ORM choice
- queue technology
- deployment platform

These are implementation choices that must fit the accepted architecture direction, but they do not block Phase 0 completion.
