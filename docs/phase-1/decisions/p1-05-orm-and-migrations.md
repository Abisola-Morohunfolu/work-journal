# P1-05 ORM and Migrations Decision

## Status

Accepted

## Date

April 20, 2026

## Decision

Use the following database stack for the MVP backend:

- ORM / query layer: `drizzle-orm`
- PostgreSQL driver: `pg` via Drizzle's `node-postgres` adapter
- migration tool: `drizzle-kit`
- migration workflow: `generate` SQL migrations, commit them, then apply them with `migrate`

This means the baseline schema workflow is:

1. define schema in TypeScript
2. generate SQL migrations with `drizzle-kit generate`
3. commit the migration files
4. apply migrations with `drizzle-kit migrate`

`drizzle-kit push` is allowed only for disposable local experimentation, not as the main team migration workflow.

## Why This Is The Right Choice

Work Journal needs a database layer that fits:

- a Fastify backend
- a Postgres-first data model
- code-first schema ownership
- migrations tracked in version control
- likely SQL-heavy querying as clustering, filtering, and summary features grow
- a small team optimizing for implementation speed without hiding SQL too aggressively

`Drizzle` is the best fit for that shape.

## Decision Details

## 1. Query and schema model

Use `Drizzle` as a code-first TypeScript schema and query layer.

Reason:

- schema lives in TypeScript instead of a separate DSL
- queries stay closer to SQL than a heavier ORM abstraction
- the product will likely need increasingly custom relational queries over time

This is a strong fit for Work Journal because future features will likely need:

- event-to-cluster joins
- time-window filtering
- evidence aggregation
- summary source resolution
- connector and sync state lookups

Those patterns benefit from a SQL-friendly tool rather than a more abstracted data API.

## 2. Driver choice

Use `node-postgres` through Drizzle’s `node-postgres` adapter.

Reason:

- this is a Node-first API and worker architecture
- Drizzle officially documents native PostgreSQL support with both `node-postgres` and `postgres.js`
- `node-postgres` is the most conventional choice for a Fastify API and worker running on Node

This keeps the database transport boring and predictable, which is what Phase 1 needs.

## 3. Migration workflow

Use `drizzle-kit generate` plus `drizzle-kit migrate` as the team workflow.

Reason:

- it generates SQL migration files from the schema
- it keeps migration history explicit in version control
- it applies migrations against the database and records them in a migrations log table
- it supports multiple config files later if we need environment-specific workflows

This is the right workflow for a collaborative project. It preserves visibility and reduces “silent drift” between schema intent and actual SQL changes.

## 4. Scope of database ownership

For Phase 1, the database schema should live with the backend implementation, not in a shared frontend package.

Recommended initial structure:

```text
apps/api/
  src/
    db/
      schema/
      index.ts
  drizzle.config.ts
  drizzle/
```

This keeps schema and DB access near the API until the worker or later phases justify extracting them into a shared server-side package.

## Options Considered

- `Drizzle ORM`
- `Prisma ORM`
- `Kysely`

## Why We Chose Drizzle

## 1. Best balance between SQL control and TypeScript ergonomics

Drizzle gives us:

- code-first schema definitions
- type-safe queries
- SQL migrations
- direct PostgreSQL support

without forcing a separate schema language or an especially heavy runtime model.

## 2. Better fit than Prisma for this backend

`Prisma` is strong on generated types and migrations, but it is a heavier fit for Work Journal’s backend shape.

For this project, the tradeoff is not ideal because:

- Prisma adds a schema DSL separate from TypeScript
- Prisma adds a generated client step as a core part of the workflow
- the product is likely to want more direct SQL-shaped control as the evidence and clustering model becomes more complex

Prisma would work, but it is not the most natural fit for a Fastify service that will likely grow into more custom relational queries.

## 3. Better fit than Kysely for this stage

`Kysely` is excellent as a thin, type-safe SQL query builder and includes optional migration primitives.

But for this project, it is a weaker Phase 1 fit than Drizzle because:

- Drizzle gives us schema declarations, migrations, and query tooling in one coherent toolchain
- Kysely is more query-builder-first and less integrated for code-first schema management
- for a greenfield app, Drizzle reduces setup decisions and keeps the schema pipeline simpler

Kysely would be a strong choice for teams that want maximum SQL control and are comfortable assembling more of the schema workflow themselves. That is not the best optimization for this phase.

## Why We Rejected Prisma For Now

`Prisma` is rejected for this phase, not because it is weak, but because it is not the best fit for the product’s likely query shape and implementation style.

Why not now:

- requires a separate Prisma schema model
- depends on client generation as a central workflow step
- encourages a more ORM-centric model than we need
- less aligned with the SQL-heavy direction this product is likely to grow into

Official Prisma docs also emphasize Prisma Client as an auto-generated query builder tailored to the schema, and Prisma Migrate as the main schema migration workflow. That is a valid model, but it adds more framework surface than we need for this service.

## Why We Rejected Kysely For Now

`Kysely` is rejected because it is slightly too bare for the current phase.

Why not now:

- stronger as a query builder than as a complete greenfield schema-management workflow
- requires more team decisions around schema ownership and migration conventions
- less turnkey than Drizzle for code-first schema plus migrations

Official Kysely docs present it as a type-safe SQL query builder with optional migration primitives, which is attractive, but not the simplest foundation choice here.

## Implementation Consequences

### Positive

- schema and queries stay in TypeScript
- good fit for custom Postgres queries
- migration SQL stays visible and reviewable
- simpler runtime story than a heavier ORM stack
- easy fit with Fastify and Node workers

### Negative

- less high-level abstraction than Prisma
- the team must keep schema and query conventions disciplined
- some advanced patterns may require more explicit SQL thinking

## Phase 1 Implementation Guidance

### Packages

Install:

- runtime: `drizzle-orm`, `pg`
- dev: `drizzle-kit`, `tsx`, `@types/pg`

### Baseline files

- `apps/api/drizzle.config.ts`
- `apps/api/src/db/index.ts`
- `apps/api/src/db/schema/*.ts`
- `apps/api/drizzle/*`

### Script contract

The API app should eventually expose scripts like:

- `db:generate`
- `db:migrate`
- `db:push`
- `db:check`

The repo root can then map those into higher-level workspace commands later.

### Migration policy

Use:

- `generate` for committed schema changes
- `migrate` to apply committed migrations

Avoid using:

- `push` as the primary team workflow

`push` is acceptable only for throwaway local experiments before the real migration is generated.

## Verified Sources

I verified this decision against official documentation:

- Drizzle PostgreSQL support:
  - [Get Started with Drizzle and PostgreSQL](https://orm.drizzle.team/docs/get-started/postgresql-new)
- Drizzle migration generation:
  - [drizzle-kit generate](https://orm.drizzle.team/docs/drizzle-kit-generate)
- Drizzle migration application:
  - [drizzle-kit migrate](https://orm.drizzle.team/docs/drizzle-kit-migrate)
- Drizzle custom migrations:
  - [Custom migrations](https://orm.drizzle.team/docs/kit-custom-migrations)
- Prisma client and migrate for comparison:
  - [Introduction to Prisma Client](https://www.prisma.io/docs/orm/prisma-client)
  - [Generating Prisma Client](https://www.prisma.io/docs/orm/prisma-client/setup-and-configuration/generating-prisma-client)
  - [Prisma Migrate getting started](https://www.prisma.io/docs/orm/prisma-migrate/getting-started)
- Kysely for comparison:
  - [Kysely](https://kysely.dev/)

## Output Of P1-05

`P1-05` is complete once this decision record is accepted and the Phase 1 task board is updated.

The recommended next task is `P1-06 Choose queue and worker runtime`.
