# P1-03 API Framework Decision

## Status

Accepted

## Date

April 20, 2026

## Decision

Use `Fastify` as the backend API framework for `apps/api`.

## Context

Work Journal needs a backend that supports:

- a separate API service
- REST-first endpoints
- auth and workspace resolution
- Postgres-backed persistence
- async workers for sync, clustering, and summary jobs
- shared TypeScript contracts with web and mobile clients
- fast Phase 1 scaffolding without locking the project into heavy framework ceremony

The framework choice must optimize for:

- implementation speed
- clear service boundaries
- TypeScript ergonomics
- validation and error handling
- structured modularity without over-abstracting the MVP

## Options Considered

- `Fastify`
- `NestJS`
- `Hono`

## Why `Fastify`

## 1. It matches the architecture we already chose

The accepted MVP architecture is:

- separate API service
- Postgres
- background workers
- shared monorepo packages

`Fastify` fits this model directly. It is a Node-first backend framework with a clear plugin system, a straightforward route model, and no pressure to adopt a larger application architecture than we currently need.

## 2. Its plugin and encapsulation model is a good fit for Work Journal

Work Journal will need clear boundaries around:

- auth
- workspace resolution
- route groups
- data access
- integration-specific modules later

Fastify’s `register` API and encapsulation model are strong here. They allow isolated route and plugin scopes while keeping the service modular without introducing a full dependency-injection framework.

That fits the product well because the API will likely grow by capability slices:

- auth and workspace
- manual events
- clusters
- summaries
- connections

## 3. Validation is built into the framework model

Fastify’s schema-based validation and serialization are a good fit for a contracts-heavy product.

Work Journal already expects:

- shared request and response contracts
- careful input validation
- explicit response shapes

Fastify’s route schema model lines up well with this, especially when paired with shared TypeScript and validation schemas in `packages/domain`.

## 4. It stays light without being too thin

`Hono` is attractive for minimal APIs, but for this project it is slightly too thin and slightly too adapter-oriented on Node.

The official Hono docs make clear that Node support is provided through a Node adapter, and its validation story is intentionally lightweight and often paired with third-party tooling.

That is not disqualifying, but it means we would still be assembling more of the backend conventions ourselves for a fairly standard Node service.

`Fastify` gives us a better middle ground:

- lighter than NestJS
- more backend-native and structured than Hono for this use case

## 5. It avoids NestJS overhead for the MVP

`NestJS` is capable and has strong patterns for controllers, modules, guards, and authentication.

But for Work Journal’s MVP, it adds more structure than we need right now:

- module and provider ceremony
- stronger framework conventions
- more indirection for a small, focused service

That overhead makes more sense when the API surface and team size already justify it. At this stage, it is more likely to slow down the foundation phase than help it.

## Decision Summary

Choose `Fastify` because it provides:

- Node-first API ergonomics
- a clean plugin architecture
- strong route validation support
- straightforward TypeScript backend development
- enough structure for growth without NestJS-level ceremony

## Rejected Options

## `NestJS`

Rejected for now because it is too heavy for the current phase and product size.

Why not now:

- more ceremony than the MVP needs
- more abstraction before the domain has stabilized
- slower path from Phase 1 scaffolding to usable backend endpoints

When it would have been a better fit:

- larger backend team
- more complex internal platform patterns
- heavier use of decorators, DI layers, and module-driven architecture

## `Hono`

Rejected for now because it is a less natural fit for a Node-first service foundation.

Why not now:

- Node support depends on the Node adapter
- validation is intentionally thin and expects more assembly with third-party tools
- better suited when we want fetch-style minimalism or edge-first portability as the primary design goal

When it would have been a better fit:

- edge-first deployment strategy
- extremely small HTTP layer
- strong preference for fetch-native handler style over a more conventional Node backend framework

## Implementation Consequences

### Positive

- simpler Phase 1 API scaffold
- good fit for route-by-route schema validation
- easy modularization through plugins
- clean alignment with REST endpoints in the Phase 0 API outline
- low friction for adding auth, database, and queue integrations

### Negative

- less built-in application structure than NestJS
- the team must define its own folder and plugin conventions
- schema discipline must be enforced by project conventions, not by a heavier framework shell

## Expected API Shape Under This Decision

The API should be organized around Fastify plugins, likely along these lines:

```text
apps/api/src/
  app.ts
  plugins/
    auth.ts
    db.ts
    logger.ts
    queue.ts
  routes/
    workspace.ts
    connections.ts
    manual-events.ts
    clusters.ts
    summaries.ts
  domain/
    workspace/
    clusters/
    summaries/
```

This keeps the service modular while staying simple enough for MVP.

## Required Follow-Up

This decision unlocks:

- `P1-04 Choose auth approach`
- `P1-05 Choose ORM and migrations`
- `P1-06 Choose queue and worker runtime`

It also allows `P1-10 Initialize monorepo structure` to proceed once `P1-02 Choose web delivery strategy` is complete.

## Verified Sources

I verified this decision against official framework documentation:

- Fastify getting started, plugins, encapsulation, hooks, and validation docs:
  - [Getting Started](https://fastify.dev/docs/latest/Guides/Getting-Started/)
  - [Plugins](https://fastify.dev/docs/latest/Reference/Plugins/)
  - [Encapsulation](https://fastify.dev/docs/latest/Reference/Encapsulation/)
  - [Hooks](https://fastify.dev/docs/latest/Reference/Hooks/)
  - [Validation and Serialization](https://fastify.dev/docs/latest/Reference/Validation-and-Serialization/)
- Hono Node and validation docs:
  - [Node.js](https://hono.dev/docs/getting-started/nodejs)
  - [Middleware](https://hono.dev/docs/guides/middleware)
  - [Validation](https://hono.dev/guides/validation)
- NestJS docs for its application structure and auth model:
  - [Controllers](https://docs.nestjs.com/controllers)
  - [Modules](https://docs.nestjs.com/modules)
  - [Guards](https://docs.nestjs.com/guards)
  - [Authentication](https://docs.nestjs.com/security/authentication)

## Output Of P1-03

`P1-03` is complete once this decision record is accepted and the task board is updated.

The recommended next task is `P1-02 Choose web delivery strategy`, because it is now the remaining direct blocker for monorepo initialization in `P1-10`.
