# Local Developer Runbook

## Purpose

This runbook is the single Phase 1 guide for starting the local stack:

- Postgres
- API
- worker
- Expo web client
- Expo native client

Use it when booting the repo for the first time or when resetting a broken local environment.

## Prerequisites

- Node `22.x`
- Corepack-managed `pnpm`
- Docker Desktop or another Docker runtime with Compose support
- Xcode Simulator or Android Emulator if you want to open the native Expo client

Recommended checks:

```bash
node -v
pnpm -v
docker --version
```

## First-Time Setup

1. Install dependencies:

   ```bash
   pnpm install --no-frozen-lockfile
   ```

2. Create local env files:

   ```bash
   cp apps/api/.env.example apps/api/.env.local
   cp apps/worker/.env.example apps/worker/.env.local
   cp apps/mobile/.env.example apps/mobile/.env.local
   ```

3. Start Postgres:

   ```bash
   pnpm db:start
   ```

4. Apply migrations:

   ```bash
   pnpm db:migrate
   ```

## Recommended Terminal Layout

Use four terminals.

Terminal 1: Postgres lifecycle

```bash
pnpm db:start
pnpm db:status
```

Terminal 2: API

```bash
pnpm --dir apps/api dev
```

Expected result:

- Fastify logs `connected to postgres`
- Fastify listens on `http://127.0.0.1:4000`

Terminal 3: worker

```bash
pnpm --dir apps/worker dev
```

Expected result:

- structured `worker.job.registered` logs for:
  - `worker.sample`
  - `connection.sync.requested`
  - `cluster.refresh.requested`
  - `summary.generate.requested`
- structured `worker.runtime.started` log in `pg-boss` mode

Terminal 4: client

For web:

```bash
pnpm --dir apps/mobile dev:web
```

For native Expo:

```bash
pnpm --dir apps/mobile dev:mobile
```

If you prefer one root command for the app processes, you can use:

```bash
pnpm dev
```

That starts mobile, API, and worker together, but you still need Postgres running first.

## Local Environment Defaults

### API

- host: `127.0.0.1`
- port: `4000`
- bearer token: `dev-work-journal-token`
- auth mode: development fallback unless Clerk keys are set

### Postgres

- host: `127.0.0.1`
- port: `5432`
- database: `work_journal`
- user: `postgres`
- password: `postgres`

### Worker

- queue schema: `pgboss`
- worker name: `work-journal-worker`

### Mobile and web shell

- API base URL: `http://127.0.0.1:4000`
- development auth token: `dev-work-journal-token`

## Quick Smoke Check

1. Open the Expo web shell or native client.
2. Use the development sign-in flow if Clerk is not configured.
3. Confirm the signed-in shell resolves to:
   - Today
   - Cluster Detail
   - Summaries
4. Confirm the shell header shows a bootstrapped workspace state from the API.
5. Check the API health route:

   ```bash
   curl -sS http://127.0.0.1:4000/health
   ```

6. Check the authenticated workspace route:

   ```bash
   curl -sS -H 'Authorization: Bearer dev-work-journal-token' http://127.0.0.1:4000/api/v1/workspace
   ```

7. Enqueue a placeholder worker job:

   ```bash
   curl -sS -X POST \
     -H 'Authorization: Bearer dev-work-journal-token' \
     -H 'Content-Type: application/json' \
     --data '{"provider":"github"}' \
     http://127.0.0.1:4000/api/v1/jobs/connection-sync
   ```

8. Confirm the worker logs:
   - `worker.job.started`
   - `worker.job.connection_sync_placeholder`
   - `worker.job.succeeded`

## Development Failure Check

Use this when you want to verify retry visibility:

```bash
curl -sS -X POST \
  -H 'Authorization: Bearer dev-work-journal-token' \
  -H 'Content-Type: application/json' \
  --data '{"failMode":"always"}' \
  http://127.0.0.1:4000/api/v1/jobs/sample
```

Expected worker behavior:

- repeated `worker.job.started` logs with the same job id
- repeated `worker.job.failed` logs with the same job id
- the error payload includes the simulated failure message

## Common Commands

Validation:

```bash
pnpm test
pnpm typecheck
pnpm lint
```

Database:

```bash
pnpm db:status
pnpm db:logs
pnpm db:check
pnpm db:reset
```

App-specific:

```bash
pnpm --dir packages/api-client test
pnpm --dir apps/mobile build
pnpm --dir apps/api test
pnpm --dir apps/worker test
```

## Shutdown

Stop the app processes with `Ctrl+C` in their terminals.

Then stop Postgres:

```bash
pnpm db:stop
```

## Troubleshooting

If the API exits immediately:

- confirm `pnpm db:status` shows Postgres running
- confirm `apps/api/.env.local` still contains `DATABASE_URL`
- confirm nothing else is using port `4000`

If the worker starts in dry-run mode unexpectedly:

- confirm `apps/worker/.env.local` contains `DATABASE_URL`
- confirm the value still targets `127.0.0.1:5432`

If the signed-in shell never bootstraps workspace data:

- confirm `apps/mobile/.env.local` points `EXPO_PUBLIC_API_URL` at the running API
- confirm the API accepted `dev-work-journal-token`
- check `GET /api/v1/auth/session` and `GET /api/v1/workspace` manually

If you need a clean local reset:

```bash
pnpm db:reset
pnpm db:start
pnpm db:migrate
```
