# P1-06 Queue and Worker Runtime Decision

## Status

Accepted

## Date

April 20, 2026

## Decision

Use `pg-boss` as the MVP background job queue and run jobs from a dedicated Node worker service in `apps/worker`.

For Phase 1 and MVP:

- queue library: `pg-boss`
- queue backing store: the primary PostgreSQL instance, isolated in the `pgboss` schema
- producer model: `apps/api` and later server-side services enqueue jobs through a shared queue module
- consumer model: a separate long-running Node process in `apps/worker`
- visibility baseline: enable `persistWarnings`, use structured logs, and treat `@pg-boss/dashboard` as the default admin/debug UI when queue inspection is needed
- scheduling baseline: use delayed jobs and cron only for internal product jobs, not user-facing automation

Normal runtime policy:

- the API enqueues work, but does not execute jobs inline in normal development or production
- the worker owns job execution and retry handling
- job handlers must be idempotent and payloads should be small and ID-based

## Why This Is The Right Queue Shape

Work Journal needs async infrastructure for:

- connector sync jobs
- cluster refresh and regrouping
- summary generation
- cleanup and repair tasks
- scheduled internal maintenance

The project already chose:

- `Fastify`
- `Postgres`
- `Drizzle`
- `Node 22.x LTS`

The queue choice should preserve that simplicity.

The MVP does not need:

- Redis as a second stateful dependency
- a hosted workflow platform as another control plane
- a workflow engine that is broader than our immediate needs

It does need:

- retries
- delayed jobs
- basic scheduling
- failure visibility
- a clean API producer plus worker consumer model

`pg-boss` is the best fit for that shape.

## Decision Details

## 1. Infrastructure model

Use a `Postgres-backed queue` rather than introducing Redis or a hosted orchestration platform.

Reason:

- we already depend on Postgres as the source of truth
- Phase 1 is optimizing for the smallest reliable infra surface
- connector sync, cluster refresh, and summary jobs do not require a separate queue datastore yet

This keeps the platform simpler to run in local development and in the first deployed environments.

## 2. Queue library

Use `pg-boss` as the queue implementation.

Reason:

- it is built on PostgreSQL and Node.js
- it supports retries with exponential backoff
- it supports delayed jobs and cron scheduling
- it includes dead letter queue support
- it exposes a direct producer and worker API that matches our Fastify plus worker service layout
- it now has an official dashboard package for inspection and admin operations

This is a better Phase 1 fit than introducing a broader workflow platform or a Redis dependency.

## 3. Worker runtime

Run jobs from a dedicated `apps/worker` service, not from inside `apps/api`.

Reason:

- it keeps HTTP latency independent from job execution
- it gives us a clean place to own concurrency, retries, and backpressure
- it matches the architecture already outlined in Phase 0 and Phase 1

The worker should:

- boot a single `PgBoss` instance
- register named job handlers
- control per-job or per-queue concurrency explicitly
- expose structured startup and error logs

The API should:

- enqueue jobs
- return quickly
- avoid embedded job execution in normal runtime

For tests or local experiments we can add narrow inline helpers later, but that is not the baseline runtime model.

## 4. Visibility and operations model

Use `pg-boss` operational visibility as an engineering concern, not as part of the end-user product surface.

Baseline visibility for Phase 1:

- structured logs for enqueue, start, complete, fail, and retry events
- `persistWarnings: true`
- direct SQL inspection when needed
- optional use of `@pg-boss/dashboard` for local debugging or protected internal admin access

This is enough for the MVP. We do not need a user-facing job operations screen.

## 5. Job contract conventions

Adopt the following runtime conventions from the start:

- queue names are stable, explicit, and environment-safe
- payloads contain IDs and minimal context, not large denormalized documents
- handlers must be idempotent because retries are expected
- retry policy should be explicit per job type rather than relying entirely on defaults
- side effects should happen after handler validation, with durable state updates recorded clearly

Representative queue names:

- `connection.sync.requested`
- `cluster.refresh.requested`
- `summary.generate.requested`
- `maintenance.cleanup.requested`

## Options Considered

- `pg-boss`
- `Graphile Worker`
- `BullMQ`
- `Trigger.dev`
- `Inngest`

## Why We Chose `pg-boss`

## 1. It preserves the current infrastructure shape

`pg-boss` uses Postgres, which means:

- no Redis requirement
- no extra queue datastore to provision in Phase 1
- easier local setup
- simpler deploy story for the first environments

That is the strongest reason to choose it now.

## 2. It matches the producer and consumer split we already want

Work Journal already expects:

- a dedicated API service
- a dedicated worker service

`pg-boss` maps cleanly onto that shape:

- API publishes jobs
- worker consumes jobs
- both talk to the same database

That is more direct than adopting a more platform-centric task system.

## 3. It has the minimum operations features we need

The official project documentation and repository material show support for:

- retries with exponential backoff
- delayed and cron jobs
- dead letter queues
- warning persistence
- an official dashboard package

That covers the MVP baseline without requiring us to build queue inspection from scratch.

## 4. It aligns with the repo runtime target

The current `pg-boss` project requires:

- Node `22.12+`
- PostgreSQL `13+`

That is compatible with the repo direction we already chose around modern Node, and it gives P1-07 a clear deployment constraint to document.

## Why We Rejected `Graphile Worker` For Now

`Graphile Worker` is a strong option and remains the best fallback if we later want a more SQL-first queue model.

Why not now:

- its operating model is slightly more database-centric than we need for the current Fastify producer plus worker service split
- its task-directory and SQL-oriented control surface are less direct for the application-facing queue API we want in Phase 1
- its open-source visibility model is more DIY, whereas `pg-boss` now has an official dashboard package for queue inspection

Why it was close:

- excellent PostgreSQL fit
- automatic retries with exponential backoff
- stable `jobs` view and admin functions
- low infrastructure complexity

This was the closest alternative.

## Why We Rejected `BullMQ` For Now

`BullMQ` is rejected because it adds a second infrastructure dependency too early.

Why not now:

- it requires Redis
- its docs explicitly state that BullMQ classes require Redis connections, and some worker-related components need blocking connections
- that adds operational surface area before the product has proven it needs Redis-backed queue throughput

When it would have been a better fit:

- if we had already chosen Redis
- if queue volume or queue semantics clearly outgrew a Postgres-backed approach

## Why We Rejected `Trigger.dev` For Now

`Trigger.dev` is rejected because it is broader than the current Phase 1 need.

Why not now:

- it introduces a separate task platform model, whether cloud-hosted or self-hosted
- it expects us to adopt its own task runtime and control plane
- that is more platform surface than we need for connector syncs and product jobs in the MVP

When it would have been a better fit:

- if the product needed longer-running workflow orchestration very early
- if run dashboards, realtime status, and task orchestration were worth the extra platform adoption cost from day one

## Why We Rejected `Inngest` For Now

`Inngest` is rejected because it intentionally replaces queue infrastructure with its own durable execution platform.

Why not now:

- the docs explicitly position it as handling queueing, scaling, concurrency, and observability for us
- that is useful, but it moves the MVP onto another platform model before we have validated our own simpler worker foundation
- it is a larger architectural commitment than we need right now

When it would have been a better fit:

- if we wanted event-driven orchestration as a platform decision, not just an internal job queue
- if we wanted to avoid owning workers entirely

## Implementation Consequences

### Positive

- keeps infra surface small
- avoids Redis in Phase 1
- fits a dedicated worker process cleanly
- provides retries, scheduling, and queue visibility without much custom work
- keeps the API and worker both inside normal Node plus Postgres operational patterns

### Negative

- queue load now shares the main Postgres cluster
- we still need idempotent handlers and explicit retry discipline
- this is not the best long-term choice for extremely high job throughput
- deploy strategy must support PostgreSQL `13+` and Node `22.12+`

## Phase 1 Implementation Guidance

### Packages

Install:

- runtime: `pg-boss`
- optional later admin tooling: `@pg-boss/dashboard`

### Worker baseline

`apps/worker` should own:

- `PgBoss` startup and shutdown
- queue and schedule registration
- job handler registry
- structured logs for job lifecycle

Recommended initial shape:

```text
apps/worker/src/
  index.ts
  boss.ts
  jobs/
    connection-sync.ts
    cluster-refresh.ts
    summary-generate.ts
```

### API baseline

`apps/api` should expose a queue producer module or plugin that:

- starts a producer-capable `PgBoss` client
- publishes typed jobs
- never hides enqueue failures silently

Recommended initial shape:

```text
apps/api/src/
  plugins/
    queue.ts
```

### Runtime policy

- keep queue writes explicit in application services
- prefer enqueueing after durable state changes are committed
- use queue names and payload schemas from shared server-side constants
- treat retries as normal behavior, not exceptional behavior

## Required Follow-Up

This decision unlocks:

- `P1-07 Choose deploy and environment strategy`
- `P1-18 Scaffold worker service`

It also sharpens:

- `P1-17 Scaffold API service`
- `P1-20 Set up Postgres and local data services`

## Verified Sources

I verified this decision against official documentation and project sources:

- `pg-boss` official project materials:
  - [GitHub repository README](https://github.com/timgit/pg-boss)
  - [Dashboard README](https://github.com/timgit/pg-boss/blob/master/packages/dashboard/README.md)
- `Graphile Worker` docs:
  - [Introduction](https://worker.graphile.org/docs)
  - [Task executors](https://worker.graphile.org/docs/tasks)
  - [Adding jobs through SQL](https://worker.graphile.org/docs/sql-add-job)
  - [Administrative functions](https://worker.graphile.org/docs/admin-functions)
  - [The jobs view](https://worker.graphile.org/docs/jobs-view)
  - [Requirements](https://worker.graphile.org/docs/requirements)
- `BullMQ` docs:
  - [Connections](https://docs.bullmq.io/guide/connections)
- `Trigger.dev` docs:
  - [Introduction](https://trigger.dev/docs/introduction)
  - [Errors & Retrying](https://trigger.dev/docs/errors-retrying)
- `Inngest` docs:
  - [Documentation overview](https://www.inngest.com/docs)
  - [Retries](https://www.inngest.com/docs/features/inngest-functions/error-retries/retries)

## Output Of P1-06

`P1-06` is complete once this decision record is accepted and the task board is updated.

The next recommended task is `P1-07 Choose deploy and environment strategy`.
