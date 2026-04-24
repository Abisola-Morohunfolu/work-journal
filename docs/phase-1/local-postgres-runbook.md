# Local Postgres Runbook

## Purpose

This runbook defines the local PostgreSQL baseline for Phase 1.

It keeps local development aligned with the accepted deployment strategy:

- Docker-managed Postgres locally
- Railway PostgreSQL for hosted `staging` and `production`
- the same `DATABASE_URL` contract for API and worker processes

## Local service choice

Use `docker compose` for local Postgres.

Reason:

- it keeps the developer database isolated from the host machine
- it matches the containerized shape we expect on Railway closely enough for Phase 1
- it gives the repo one repeatable command surface for start, stop, logs, and status

## Prerequisites

- Docker Desktop or another Docker runtime with Compose support
- Node `22.x`
- Corepack-managed `pnpm`

## Checked-in local service config

The repository now includes:

- root `docker-compose.yml` with one `postgres` service
- root scripts:
  - `pnpm db:start`
  - `pnpm db:stop`
  - `pnpm db:logs`
  - `pnpm db:status`
- app-level env examples:
  - `apps/api/.env.example`
  - `apps/worker/.env.example`

Local database defaults:

- host: `127.0.0.1`
- port: `5432`
- database: `work_journal`
- user: `postgres`
- password: `postgres`

## First-time setup

1. start Postgres:

   ```bash
   pnpm db:start
   ```

2. verify the container is healthy:

   ```bash
   pnpm db:status
   ```

3. create local env files from the checked-in examples:

   ```bash
   cp apps/api/.env.example apps/api/.env.local
   cp apps/worker/.env.example apps/worker/.env.local
   ```

4. start the API:

   ```bash
   pnpm --dir apps/api dev
   ```

5. optionally start the worker against the same database:

   ```bash
   pnpm --dir apps/worker dev
   ```

## API connection behavior

`apps/api` now requires `DATABASE_URL` at startup and verifies a real Postgres connection before the Fastify server begins listening.

This means:

- missing DB config fails fast
- bad credentials fail fast
- unreachable Postgres fails fast

That is intentional. `P1-20` is complete only when local API startup depends on a real database connection instead of a placeholder runtime.

## Drizzle migration workflow

`P1-21` adds the first Drizzle schema and migration baseline in `apps/api`.

The checked-in workflow is:

- generate a migration:

  ```bash
  pnpm db:generate -- --name <migration_name>
  ```

- apply committed migrations:

  ```bash
  pnpm db:migrate
  ```

- verify migration state:

  ```bash
  pnpm db:check
  ```

- optional disposable local sync only:

  ```bash
  pnpm db:push
  ```

Phase 1 schema baseline:

- `users`
- `user_identities`
- `workspaces`

The API package owns:

- `apps/api/drizzle.config.ts`
- `apps/api/src/db/schema/**/*.ts`
- `apps/api/drizzle/*.sql`

## Local rollback and reset

For local development, rollback is handled as a database reset plus reapply:

1. remove the local volume:

   ```bash
   pnpm db:reset
   ```

2. start Postgres again:

   ```bash
   pnpm db:start
   ```

3. reapply committed migrations:

   ```bash
   pnpm db:migrate
   ```

This is the expected local reset path until the project needs more advanced migration reversal tooling.

## SSL mode contract

Use `DATABASE_SSL_MODE=disable` locally.

Use `DATABASE_SSL_MODE=require` in hosted environments when Railway PostgreSQL requires SSL.

This keeps one explicit config switch instead of relying on environment-specific connection behavior.

## Railway mapping

Hosted environments should keep the same variable names:

- `DATABASE_URL`
- `DATABASE_SSL_MODE`

Recommended mapping:

- local: `DATABASE_SSL_MODE=disable`
- staging: `DATABASE_SSL_MODE=require`
- production: `DATABASE_SSL_MODE=require`

## Troubleshooting

If the API exits immediately:

- confirm Postgres is running with `pnpm db:status`
- inspect container logs with `pnpm db:logs`
- confirm `apps/api/.env.local` contains `DATABASE_URL`
- confirm the local URL still targets `127.0.0.1:5432`

If Docker needs a clean database reset:

```bash
pnpm db:reset
pnpm db:start
```

## Next task

`P1-22 Implement auth baseline` should build on the Drizzle user, identity, and workspace tables plus the committed migration workflow from `P1-21`.
