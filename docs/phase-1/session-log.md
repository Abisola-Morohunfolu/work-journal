# Phase 1 Session Log

## Session Checkpoint

Date: April 23, 2026

Tasks finished:

- `P1-01 Choose workspace and repo tooling`
- `P1-02 Choose web delivery strategy`
- `P1-03 Choose API framework`
- `P1-04 Choose auth approach`
- `P1-05 Choose ORM and migrations`
- `P1-06 Choose queue and worker runtime`
- `P1-07 Choose deploy and environment strategy`
- `P1-10 Initialize monorepo structure`
- `P1-11 Establish shared config package`
- `P1-12 Create shared domain package`
- `P1-13 Create shared API client package`
- `P1-14 Create shared UI package`
- `P1-15 Enable web shell through Expo web target`
- `P1-16 Scaffold mobile app shell`
- `P1-17 Scaffold API service`
- `P1-18 Scaffold worker service`

Task in progress:

- none

Blockers:

- repo commands pass under `nvm use 22.12.0`, but the default shell still resolves to `Node 20.x` and old global pnpm unless `nvm` is loaded first

Files created or changed:

- `.gitignore`
- `.nvmrc`
- `.prettierignore`
- `.prettierrc.cjs`
- `package.json`
- `pnpm-workspace.yaml`
- `turbo.json`
- `README.md`
- `apps/*/package.json`
- `apps/*/README.md`
- `apps/*/eslint.config.mjs`
- `apps/*/tsconfig.json`
- `apps/*/vitest.config.ts`
- `apps/*/src/index.ts`
- `apps/mobile/app/**/*.tsx`
- `apps/mobile/app.json`
- `apps/mobile/babel.config.js`
- `apps/mobile/expo-env.d.ts`
- `apps/mobile/src/components/*.tsx`
- `apps/mobile/src/fixtures/*.ts`
- `apps/mobile/src/lib/*.ts`
- `apps/mobile/src/session/*.tsx`
- `apps/mobile/src/session/*.test.ts`
- `apps/api/src/*.ts`
- `apps/api/src/*.test.ts`
- `apps/worker/src/*.ts`
- `apps/worker/src/*.test.ts`
- `packages/*/package.json`
- `packages/*/README.md`
- `packages/*/eslint.config.mjs`
- `packages/*/tsconfig.json`
- `packages/*/vitest.config.ts`
- `packages/*/src/index.ts`
- `packages/domain/src/*.ts`
- `packages/domain/src/*.test.ts`
- `packages/api-client/src/*.ts`
- `packages/api-client/src/*.test.ts`
- `packages/ui/src/*.ts`
- `packages/ui/src/*.test.ts`
- `packages/config/eslint/base.mjs`
- `packages/config/prettier/base.cjs`
- `packages/config/typescript/*.json`
- `packages/config/vitest/base.ts`
- `pnpm-lock.yaml`
- `docs/phase-1/decisions/README.md`
- `docs/phase-1/decisions/p1-01-repo-tooling.md`
- `docs/phase-1/decisions/p1-02-web-delivery-strategy.md`
- `docs/phase-1/decisions/p1-03-api-framework.md`
- `docs/phase-1/decisions/p1-04-auth-approach.md`
- `docs/phase-1/decisions/p1-05-orm-and-migrations.md`
- `docs/phase-1/decisions/p1-06-queue-and-worker-runtime.md`
- `docs/phase-1/decisions/p1-07-deploy-and-environment-strategy.md`
- `docs/phase-0/architecture-adr.md`
- `docs/phase-1/implementation-plan.md`
- `docs/phase-1/task-board.md`
- `docs/phase-1/README.md`
- `docs/phase-1/session-log.md`

Commands or scripts to rerun:

- `node -v`
- `pnpm -v`
- `npm -v`
- `corepack --version`

Decisions made:

- use `pnpm`
- use `pnpm workspaces` plus `Turborepo`
- target `Node 22.x LTS`
- use `ESLint` plus `Prettier`
- use `Vitest` as the default test runner baseline
- use Expo web reuse through the universal Expo client for MVP web delivery
- use `Fastify` as the API framework
- use `Clerk` as the managed auth provider with bearer session tokens to the Fastify API
- use `Drizzle ORM` with `node-postgres` and `drizzle-kit generate/migrate` as the database workflow
- use `pg-boss` with a dedicated `apps/worker` Node service as the async job runtime
- use `Expo EAS` for web/mobile delivery and `Railway` for API, worker, and PostgreSQL across `local`, `staging`, and `production`
- use `packages/config` as the shared source of truth for TypeScript, ESLint, Prettier, and Vitest defaults
- use `packages/domain` as the shared source of truth for workspace, cluster, and summary contracts
- use `packages/api-client` as the shared source of truth for auth-aware typed API requests over the MVP resource surface
- use `packages/ui` as the shared source of truth for theme tokens and cross-platform primitive style recipes
- use Expo Router plus shared `@work-journal/ui` recipes for the first universal Today, Cluster Detail, and Summaries shell
- use a placeholder signed-in session boundary in the Expo client until Clerk integration is wired in later Phase 1 work
- use Fastify with a root health route and `/api/v1` route group as the API scaffold baseline
- use `pg-boss` in a dry-run-capable worker runtime until local Postgres is available

Next action:

- start `P1-20 Set up Postgres and local data services`

## Session Checkpoint

Date: April 23, 2026

Tasks finished:

- `P1-20 Set up Postgres and local data services`

Task in progress:

- none

Blockers:

- none

Files created or changed:

- `docker-compose.yml`
- `package.json`
- `pnpm-lock.yaml`
- `apps/api/package.json`
- `apps/api/.env.example`
- `apps/api/src/config.ts`
- `apps/api/src/config.test.ts`
- `apps/api/src/server.ts`
- `apps/api/src/db/index.ts`
- `apps/api/src/db/index.test.ts`
- `apps/api/README.md`
- `apps/worker/package.json`
- `apps/worker/.env.example`
- `apps/worker/README.md`
- `README.md`
- `docs/phase-1/README.md`
- `docs/phase-1/local-postgres-runbook.md`
- `docs/phase-1/task-board.md`
- `docs/phase-1/session-log.md`

Commands or scripts to rerun:

- `pnpm install --no-frozen-lockfile --store-dir /Users/mac/Documents/projects/work-journal/.pnpm-store`
- `pnpm --dir apps/api test`
- `pnpm --dir apps/api typecheck`
- `pnpm --dir apps/api lint`
- `pnpm db:start`
- `pnpm db:status`
- `pnpm --dir apps/api dev`
- `pnpm db:stop`

Decisions made:

- use `docker compose` with `postgres:16-alpine` as the local Phase 1 Postgres baseline
- keep the API and worker on the same `DATABASE_URL` contract used by Railway
- require `DATABASE_URL` for API startup and verify a real Postgres connection before the Fastify server listens
- use `DATABASE_SSL_MODE=disable` locally and `DATABASE_SSL_MODE=require` for hosted Railway environments
- load app-local `.env` and `.env.local` files directly from the API and worker dev scripts

Next action:

- start `P1-21 Set up ORM schema and migration pipeline`

## Session Checkpoint

Date: April 23, 2026

Tasks finished:

- `P1-21 Set up ORM schema and migration pipeline`

Task in progress:

- none

Blockers:

- none

Files created or changed:

- `README.md`
- `package.json`
- `pnpm-lock.yaml`
- `apps/api/README.md`
- `apps/api/package.json`
- `apps/api/tsconfig.json`
- `apps/api/drizzle.config.ts`
- `apps/api/drizzle/0000_init.sql`
- `apps/api/drizzle/meta/0000_snapshot.json`
- `apps/api/drizzle/meta/_journal.json`
- `apps/api/src/config.ts`
- `apps/api/src/server.ts`
- `apps/api/src/db/config.ts`
- `apps/api/src/db/config.test.ts`
- `apps/api/src/db/index.ts`
- `apps/api/src/db/index.test.ts`
- `apps/api/src/db/schema/shared.ts`
- `apps/api/src/db/schema/users.ts`
- `apps/api/src/db/schema/workspaces.ts`
- `apps/api/src/db/schema/index.ts`
- `docs/phase-1/local-postgres-runbook.md`
- `docs/phase-1/task-board.md`
- `docs/phase-1/session-log.md`

Commands or scripts to rerun:

- `pnpm install --no-frozen-lockfile --store-dir /Users/mac/Documents/projects/work-journal/.pnpm-store`
- `pnpm --dir apps/api test`
- `pnpm --dir apps/api typecheck`
- `pnpm --dir apps/api lint`
- `pnpm db:start`
- `pnpm db:generate -- --name <migration_name>`
- `pnpm db:migrate`
- `pnpm db:check`
- `pnpm db:reset`
- `pnpm db:stop`

Decisions made:

- keep the first schema small and aligned to the next auth and workspace tasks
- store local product users separately from external auth identities through `user_identities`
- keep one personal workspace per local user in the MVP baseline through a unique `owner_user_id`
- use committed SQL migrations in `apps/api/drizzle` as the team migration source of truth
- use database reset plus reapply as the documented local rollback path for Phase 1

Next action:

- start `P1-22 Implement auth baseline`

## Session Checkpoint

Date: April 24, 2026

Tasks finished:

- `P1-22 Implement auth baseline`

Task in progress:

- none

Blockers:

- none

Files created or changed:

- `apps/api/.env.example`
- `apps/api/package.json`
- `apps/api/src/app.ts`
- `apps/api/src/app.test.ts`
- `apps/api/src/server.ts`
- `apps/api/src/auth/config.ts`
- `apps/api/src/auth/config.test.ts`
- `apps/api/src/auth/service.ts`
- `apps/api/src/routes/auth.ts`
- `apps/api/src/routes/v1.ts`
- `apps/mobile/.env.example`
- `apps/mobile/package.json`
- `apps/mobile/app/index.tsx`
- `apps/mobile/app/sign-in.tsx`
- `apps/mobile/app/(app)/_layout.tsx`
- `apps/mobile/src/session/auth-config.ts`
- `apps/mobile/src/session/session-state.ts`
- `apps/mobile/src/session/placeholder-session.tsx`
- `apps/mobile/src/session/placeholder-session.test.ts`
- `packages/domain/src/index.ts`
- `packages/domain/src/auth.ts`
- `packages/domain/src/auth.test.ts`
- `packages/domain/src/cluster.ts`
- `packages/domain/src/summary.ts`
- `packages/domain/src/workspace.ts`
- `pnpm-lock.yaml`
- `docs/phase-1/task-board.md`
- `docs/phase-1/session-log.md`

Commands or scripts to rerun:

- `pnpm install --no-frozen-lockfile --store-dir /Users/mac/Documents/projects/work-journal/.pnpm-store`
- `pnpm --dir packages/domain test`
- `pnpm --dir packages/domain typecheck`
- `pnpm --dir packages/domain lint`
- `pnpm --dir apps/api test`
- `pnpm --dir apps/api typecheck`
- `pnpm --dir apps/api lint`
- `pnpm --dir apps/mobile test`
- `pnpm --dir apps/mobile typecheck`
- `pnpm --dir apps/mobile lint`
- `pnpm --dir apps/mobile build`

Decisions made:

- support a development auth fallback when Clerk keys are absent so the authenticated shell can be exercised locally without hosted auth setup
- expose `GET /api/v1/auth/session` as the baseline authenticated session contract between the Fastify API and universal client
- keep Expo session defaults in a pure module so tests do not need to import Clerk or React Native runtime code
- use the legacy Clerk `useSignIn` hook for the custom email-and-password flow because the installed Expo package defaults to the newer signal-based API
- hold the client shell at a null render while auth state is still loading to avoid flashing the wrong route

Next action:

- start `P1-23 Implement workspace bootstrap`

## Session Checkpoint

Date: April 24, 2026

Tasks finished:

- `P1-23 Implement workspace bootstrap`

Task in progress:

- none

Blockers:

- none

Files created or changed:

- `apps/api/src/app.ts`
- `apps/api/src/app.test.ts`
- `apps/api/src/server.ts`
- `apps/api/tsconfig.json`
- `apps/api/src/routes/auth.ts`
- `apps/api/src/routes/v1.ts`
- `apps/api/src/workspace/service.ts`
- `apps/api/src/workspace/service.test.ts`
- `apps/mobile/package.json`
- `apps/mobile/src/session/api-session.ts`
- `apps/mobile/src/session/placeholder-session.tsx`
- `apps/mobile/src/session/placeholder-session.test.ts`
- `apps/mobile/src/session/session-state.ts`
- `packages/domain/package.json`
- `packages/domain/src/auth.ts`
- `packages/domain/src/auth.test.ts`
- `pnpm-lock.yaml`
- `docs/phase-1/task-board.md`
- `docs/phase-1/session-log.md`

Commands or scripts to rerun:

- `pnpm install --no-frozen-lockfile --store-dir /Users/mac/Documents/projects/work-journal/.pnpm-store`
- `pnpm --dir packages/domain test`
- `pnpm --dir packages/domain typecheck`
- `pnpm --dir packages/domain lint`
- `pnpm --dir apps/api test`
- `pnpm --dir apps/api typecheck`
- `pnpm --dir apps/api lint`
- `pnpm --dir apps/mobile test`
- `pnpm --dir apps/mobile typecheck`
- `pnpm --dir apps/mobile lint`
- `pnpm db:start`
- `env DATABASE_URL=postgres://postgres:postgres@127.0.0.1:5432/work_journal DATABASE_SSL_MODE=disable pnpm db:migrate`
- `env API_HOST=127.0.0.1 API_PORT=4010 NODE_ENV=development DATABASE_URL=postgres://postgres:postgres@127.0.0.1:5432/work_journal DATABASE_SSL_MODE=disable pnpm --dir apps/api dev`
- `curl -sS -H 'Authorization: Bearer dev-work-journal-token' http://127.0.0.1:4010/api/v1/auth/session`
- `pnpm db:stop`

Decisions made:

- make `GET /api/v1/auth/session` the first-login bootstrap point that creates or resolves the local user and workspace before dedicated workspace endpoints land
- keep one workspace per local user in the bootstrap service, matching the Phase 1 MVP ownership model from the initial schema
- return the resolved workspace object in the shared auth-session contract so the universal client can hydrate the signed-in shell before `P1-24`
- use an in-memory bootstrap service for API tests and the Drizzle-backed service only in the real server path
- treat workspace hydration failures in the client as a non-fatal fallback, while the validated local path still resolves against the real API

Next action:

- start `P1-24 Add API baseline endpoints`

## Session Checkpoint

Date: April 25, 2026

Tasks finished:

- `P1-24 Add API baseline endpoints`

Task in progress:

- none

Blockers:

- none

Files created or changed:

- `apps/api/src/app.test.ts`
- `apps/api/src/routes/v1.ts`
- `apps/api/src/routes/workspace.ts`
- `apps/api/src/workspace/service.ts`
- `apps/api/src/workspace/service.test.ts`
- `docs/phase-1/task-board.md`
- `docs/phase-1/session-log.md`

Commands or scripts to rerun:

- `pnpm --dir apps/api test`
- `pnpm --dir apps/api typecheck`
- `pnpm --dir apps/api lint`
- `pnpm db:start`
- `env DATABASE_URL=postgres://postgres:postgres@127.0.0.1:5432/work_journal DATABASE_SSL_MODE=disable pnpm db:migrate`
- `env API_HOST=127.0.0.1 API_PORT=4010 NODE_ENV=development DATABASE_URL=postgres://postgres:postgres@127.0.0.1:5432/work_journal DATABASE_SSL_MODE=disable pnpm --dir apps/api dev`
- `curl -sS -H 'Authorization: Bearer dev-work-journal-token' http://127.0.0.1:4010/api/v1/workspace`
- `curl -sS -X PATCH -H 'Authorization: Bearer dev-work-journal-token' -H 'Content-Type: application/json' --data '{"name":"Acme Platform Core","timezone":"UTC"}' http://127.0.0.1:4010/api/v1/workspace`
- `pnpm db:stop`

Decisions made:

- keep `GET /api/v1/workspace` and `PATCH /api/v1/workspace` on top of the same workspace service that handles first-login bootstrap so the auth and workspace paths cannot drift
- treat authenticated workspace fetch and update as pure API work in this task, leaving client wiring to the later delivery milestone
- keep the workspace service stateful in API tests so the route suite can assert persisted updates instead of only mocked snapshots
- mark `M3 Backend and Auth Baseline` complete once the dedicated workspace endpoints are live on top of real Postgres and the authenticated universal client shell

Next action:

- start `P1-30 Implement queue client and job registration`

## Session Checkpoint

Date: April 25, 2026

Tasks finished:

- `P1-30 Implement queue client and job registration`

Task in progress:

- none

Blockers:

- none

Files created or changed:

- `apps/api/.env.example`
- `apps/api/package.json`
- `apps/api/src/app.ts`
- `apps/api/src/app.test.ts`
- `apps/api/src/config.ts`
- `apps/api/src/config.test.ts`
- `apps/api/src/routes/v1.ts`
- `apps/api/src/routes/jobs.ts`
- `apps/api/src/queue/service.ts`
- `apps/api/src/server.ts`
- `apps/worker/package.json`
- `apps/worker/tsconfig.json`
- `apps/worker/src/config.ts`
- `apps/worker/src/jobs/sample-job.ts`
- `apps/worker/src/runtime.ts`
- `packages/domain/package.json`
- `packages/domain/src/index.ts`
- `packages/domain/src/queue.ts`
- `packages/domain/src/queue.test.ts`
- `packages/queue/package.json`
- `packages/queue/eslint.config.mjs`
- `packages/queue/tsconfig.json`
- `packages/queue/vitest.config.ts`
- `packages/queue/src/index.ts`
- `packages/queue/src/client.ts`
- `packages/queue/src/client.test.ts`
- `packages/queue/src/sample-job.ts`
- `pnpm-lock.yaml`
- `docs/phase-1/task-board.md`
- `docs/phase-1/session-log.md`

Commands or scripts to rerun:

- `pnpm install --no-frozen-lockfile --store-dir /Users/mac/Documents/projects/work-journal/.pnpm-store`
- `pnpm --dir packages/domain test`
- `pnpm --dir packages/domain typecheck`
- `pnpm --dir packages/domain lint`
- `pnpm --dir packages/queue test`
- `pnpm --dir packages/queue typecheck`
- `pnpm --dir packages/queue lint`
- `pnpm --dir apps/api test`
- `pnpm --dir apps/api typecheck`
- `pnpm --dir apps/api lint`
- `pnpm --dir apps/worker test`
- `pnpm --dir apps/worker typecheck`
- `pnpm --dir apps/worker lint`
- `pnpm db:start`
- `env DATABASE_URL=postgres://postgres:postgres@127.0.0.1:5432/work_journal DATABASE_SSL_MODE=disable pnpm db:migrate`
- `env DATABASE_URL=postgres://postgres:postgres@127.0.0.1:5432/work_journal PG_BOSS_SCHEMA=pgboss pnpm --dir apps/worker dev`
- `env API_HOST=127.0.0.1 API_PORT=4010 NODE_ENV=development DATABASE_URL=postgres://postgres:postgres@127.0.0.1:5432/work_journal DATABASE_SSL_MODE=disable PG_BOSS_SCHEMA=pgboss pnpm --dir apps/api dev`
- `curl -sS -X POST -H 'Authorization: Bearer dev-work-journal-token' http://127.0.0.1:4010/api/v1/jobs/sample`
- `pnpm db:stop`

Decisions made:

- add `packages/queue` as the shared `pg-boss` adapter layer so the API and worker use the same queue contract and lifecycle calls
- create queues lazily and idempotently before publish and worker registration so startup order does not break local development
- expose `POST /api/v1/jobs/sample` as the first authenticated enqueue path for proving API-to-worker delivery
- keep sample-job payload contracts in shared packages so both the API enqueue path and worker handler validate the same shape
- align the worker TypeScript module resolution with the API service so workspace package source imports stay compatible across both Node services

Next action:

- start `P1-31 Add sample platform jobs`

## Session Checkpoint

Date: April 27, 2026

Tasks finished:

- `P1-31 Add sample platform jobs`

Task in progress:

- none

Blockers:

- none

Files created or changed:

- `apps/api/src/app.test.ts`
- `apps/api/src/app.ts`
- `apps/api/src/queue/service.ts`
- `apps/api/src/routes/jobs.ts`
- `apps/api/src/routes/v1.ts`
- `apps/api/src/server.ts`
- `apps/worker/src/jobs/index.ts`
- `apps/worker/src/jobs/types.ts`
- `apps/worker/src/jobs/sample-job.ts`
- `apps/worker/src/jobs/connection-sync.ts`
- `apps/worker/src/jobs/cluster-refresh.ts`
- `apps/worker/src/jobs/summary-generate.ts`
- `apps/worker/src/process.ts`
- `apps/worker/src/runtime.ts`
- `apps/worker/src/runtime.test.ts`
- `packages/domain/src/queue.ts`
- `packages/domain/src/queue.test.ts`
- `packages/queue/src/index.ts`
- `packages/queue/src/platform-job-context.ts`
- `packages/queue/src/connection-sync-job.ts`
- `packages/queue/src/cluster-refresh-job.ts`
- `packages/queue/src/summary-generate-job.ts`
- `docs/phase-1/task-board.md`
- `docs/phase-1/session-log.md`

Commands or scripts to rerun:

- `pnpm --dir packages/domain test`
- `pnpm --dir packages/domain typecheck`
- `pnpm --dir packages/domain lint`
- `pnpm --dir packages/queue test`
- `pnpm --dir packages/queue typecheck`
- `pnpm --dir packages/queue lint`
- `pnpm --dir apps/api test`
- `pnpm --dir apps/api typecheck`
- `pnpm --dir apps/api lint`
- `pnpm --dir apps/worker test`
- `pnpm --dir apps/worker typecheck`
- `pnpm --dir apps/worker lint`
- `pnpm db:start`
- `env DATABASE_URL=postgres://postgres:postgres@127.0.0.1:5432/work_journal DATABASE_SSL_MODE=disable pnpm db:migrate`
- `env DATABASE_URL=postgres://postgres:postgres@127.0.0.1:5432/work_journal PG_BOSS_SCHEMA=pgboss pnpm --dir apps/worker dev`
- `env API_HOST=127.0.0.1 API_PORT=4010 NODE_ENV=development DATABASE_URL=postgres://postgres:postgres@127.0.0.1:5432/work_journal DATABASE_SSL_MODE=disable PG_BOSS_SCHEMA=pgboss pnpm --dir apps/api dev`
- `curl -sS -X POST -H 'Authorization: Bearer dev-work-journal-token' -H 'Content-Type: application/json' --data '{"provider":"github"}' http://127.0.0.1:4010/api/v1/jobs/connection-sync`
- `curl -sS -X POST -H 'Authorization: Bearer dev-work-journal-token' -H 'Content-Type: application/json' --data '{"localDate":"2026-04-25"}' http://127.0.0.1:4010/api/v1/jobs/cluster-refresh`
- `curl -sS -X POST -H 'Authorization: Bearer dev-work-journal-token' -H 'Content-Type: application/json' --data '{"summaryType":"standup","periodStart":"2026-04-21","periodEnd":"2026-04-25","clusterIds":["clu_123"]}' http://127.0.0.1:4010/api/v1/jobs/summary-generate`
- `pnpm db:stop`

Decisions made:

- use the queue naming conventions from `P1-06` for the first real platform placeholders: `connection.sync.requested`, `cluster.refresh.requested`, and `summary.generate.requested`
- keep the public enqueue request bodies minimal and domain-shaped while adding auth and workspace context only inside the server-side queue producer
- keep placeholder handlers explicit and separate in the worker registry so later real implementations can replace them job by job
- reuse the summary generation input contract for the summary enqueue path instead of inventing a second summary request shape just for the worker boundary

Next action:

- start `P1-32 Add worker logging and failure visibility`

## Session Checkpoint

Date: April 27, 2026

Tasks finished:

- `P1-32 Add worker logging and failure visibility`

Task in progress:

- none

Blockers:

- none

Files created or changed:

- `apps/api/src/queue/service.ts`
- `apps/api/src/routes/jobs.ts`
- `apps/worker/src/index.ts`
- `apps/worker/src/runtime.ts`
- `apps/worker/src/jobs/sample-job.ts`
- `apps/worker/src/jobs/connection-sync.ts`
- `apps/worker/src/jobs/cluster-refresh.ts`
- `apps/worker/src/jobs/summary-generate.ts`
- `apps/worker/src/logging.ts`
- `packages/domain/src/queue.ts`
- `packages/domain/src/queue.test.ts`
- `packages/queue/src/client.ts`
- `packages/queue/src/client.test.ts`
- `packages/queue/src/sample-job.ts`
- `packages/queue/src/connection-sync-job.ts`
- `packages/queue/src/cluster-refresh-job.ts`
- `packages/queue/src/summary-generate-job.ts`
- `docs/phase-1/task-board.md`
- `docs/phase-1/session-log.md`

Commands or scripts to rerun:

- `pnpm --dir packages/domain test`
- `pnpm --dir packages/domain typecheck`
- `pnpm --dir packages/domain lint`
- `pnpm --dir packages/queue test`
- `pnpm --dir packages/queue typecheck`
- `pnpm --dir packages/queue lint`
- `pnpm --dir apps/api test`
- `pnpm --dir apps/api typecheck`
- `pnpm --dir apps/api lint`
- `pnpm --dir apps/worker test`
- `pnpm --dir apps/worker typecheck`
- `pnpm --dir apps/worker lint`
- `pnpm db:start`
- `env DATABASE_URL=postgres://postgres:postgres@127.0.0.1:5432/work_journal DATABASE_SSL_MODE=disable pnpm db:migrate`
- `env DATABASE_URL=postgres://postgres:postgres@127.0.0.1:5432/work_journal PG_BOSS_SCHEMA=pgboss pnpm --dir apps/worker dev`
- `env API_HOST=127.0.0.1 API_PORT=4010 NODE_ENV=development DATABASE_URL=postgres://postgres:postgres@127.0.0.1:5432/work_journal DATABASE_SSL_MODE=disable PG_BOSS_SCHEMA=pgboss pnpm --dir apps/api dev`
- `curl -sS -X POST -H 'Authorization: Bearer dev-work-journal-token' -H 'Content-Type: application/json' --data '{"provider":"github"}' http://127.0.0.1:4010/api/v1/jobs/connection-sync`
- `curl -sS -X POST -H 'Authorization: Bearer dev-work-journal-token' -H 'Content-Type: application/json' --data '{"failMode":"always"}' http://127.0.0.1:4010/api/v1/jobs/sample`
- `pnpm db:stop`

Decisions made:

- keep worker logs line-oriented JSON so job lifecycle and failure details can be inspected without attaching a debugger
- log queue registration, runtime start and stop, job start, job success, job failure, and queue-level errors as distinct worker events
- pass queue job ids through the shared queue adapter into worker handlers so repeated failures can be correlated to the same retried job
- expose a development-only failure mode on the sample job payload so retry behavior and failure visibility can be exercised on demand
- set explicit retry policy on the baseline job contracts instead of relying on implicit `pg-boss` defaults

Next action:

- start `P1-40 Wire clients to the shared API client`

## Session Checkpoint

Date: April 27, 2026

Tasks finished:

- `P1-40 Wire clients to the shared API client`

Task in progress:

- none

Blockers:

- none

Files created or changed:

- `apps/mobile/package.json`
- `apps/mobile/src/session/api-session.ts`
- `packages/api-client/src/auth.ts`
- `packages/api-client/src/client.ts`
- `packages/api-client/src/client.test.ts`
- `packages/api-client/src/index.ts`
- `docs/phase-1/task-board.md`
- `docs/phase-1/session-log.md`

Commands or scripts to rerun:

- `pnpm install --no-frozen-lockfile --store-dir /Users/mac/Documents/projects/work-journal/.pnpm-store`
- `pnpm --dir packages/api-client test`
- `pnpm --dir packages/api-client typecheck`
- `pnpm --dir packages/api-client lint`
- `pnpm --dir apps/mobile test`
- `pnpm --dir apps/mobile typecheck`
- `pnpm --dir apps/mobile lint`
- `pnpm --dir apps/mobile build`

Decisions made:

- add an auth/session client surface to `packages/api-client` instead of leaving session bootstrap on a bespoke `fetch` path
- keep the first-login bootstrap call and the dedicated workspace fetch as two explicit shared-client calls so the signed-in shell uses the same transport and auth plumbing as later feature work
- wire the universal Expo session provider through the shared API client path, which automatically covers both web and mobile because they share the same session boundary code

Next action:

- start `P1-41 Add placeholder core screen routes`

## Session Checkpoint

Date: April 27, 2026

Tasks finished:

- `P1-41 Add placeholder core screen routes`

Task in progress:

- none

Blockers:

- none

Files created or changed:

- `apps/mobile/app/+not-found.tsx`
- `apps/mobile/app/(app)/index.tsx`
- `apps/mobile/app/(app)/clusters/[clusterId].tsx`
- `apps/mobile/app/(app)/summaries.tsx`
- `apps/mobile/src/navigation/core-routes.ts`
- `apps/mobile/src/navigation/core-routes.test.ts`
- `docs/phase-1/task-board.md`
- `docs/phase-1/session-log.md`

Commands or scripts to rerun:

- `pnpm --dir apps/mobile test`
- `pnpm --dir apps/mobile typecheck`
- `pnpm --dir apps/mobile lint`
- `pnpm --dir apps/mobile build`

Decisions made:

- centralize the signed-in shell hrefs in one mobile navigation helper so Today, Cluster Detail, Summaries, and the not-found screen cannot drift
- treat the existing fixture-backed Today, Cluster Detail, and Summaries screens as the official Phase 1 placeholder routes and add tests around their route-map behavior instead of duplicating the UI

Next action:

- start `P1-42 Add local developer runbook`

## Session Checkpoint

Date: April 27, 2026

Tasks finished:

- `P1-42 Add local developer runbook`

Task in progress:

- none

Blockers:

- none

Files created or changed:

- `README.md`
- `apps/api/README.md`
- `apps/mobile/README.md`
- `apps/worker/README.md`
- `docs/phase-1/README.md`
- `docs/phase-1/local-dev-runbook.md`
- `docs/phase-1/task-board.md`
- `docs/phase-1/session-log.md`

Commands or scripts to rerun:

- `pnpm install --no-frozen-lockfile`
- `pnpm db:start`
- `pnpm db:migrate`
- `pnpm --dir apps/api dev`
- `pnpm --dir apps/worker dev`
- `pnpm --dir apps/mobile dev:web`
- `pnpm --dir apps/mobile dev:mobile`
- `pnpm db:stop`

Decisions made:

- keep one canonical local-stack document for Phase 1 instead of splitting startup guidance across the root README, app READMEs, and the Postgres-only runbook
- document both the recommended multi-terminal workflow and the optional root `pnpm dev` shortcut, while keeping Postgres lifecycle explicit
- include one success-path job enqueue and one failure-path sample enqueue in the runbook so local operators can verify both normal worker behavior and retry visibility

Next action:

- start `P1-43 Add CI baseline`

## Session Checkpoint

Date: April 27, 2026

Tasks finished:

- `P1-43 Add CI baseline`

Task in progress:

- none

Blockers:

- none

Files created or changed:

- `.github/workflows/ci.yml`
- `docs/phase-1/task-board.md`
- `docs/phase-1/session-log.md`

Commands or scripts to rerun:

- `pnpm lint`
- `pnpm typecheck`
- `pnpm test`

Decisions made:

- keep the first CI workflow intentionally small and aligned to the root workspace scripts instead of introducing per-app workflow branching in Phase 1
- run the baseline on both `pull_request` and pushes to `main` and `master`
- use Node from `.nvmrc` and pin `pnpm` in the workflow so local and CI expectations stay aligned

Next action:

- start `P1-44 Add environment and secret management docs`

## Session Checkpoint

Date: April 27, 2026

Tasks finished:

- `P1-44 Add environment and secret management docs`

Task in progress:

- none

Blockers:

- none

Files created or changed:

- `docs/phase-1/README.md`
- `docs/phase-1/environment-matrix.md`
- `docs/phase-1/task-board.md`
- `docs/phase-1/session-log.md`

Commands or scripts to rerun:

- inspect `apps/api/.env.example`
- inspect `apps/worker/.env.example`
- inspect `apps/mobile/.env.example`
- inspect `apps/api/src/auth/config.ts`
- inspect `apps/api/src/config.ts`
- inspect `apps/worker/src/config.ts`
- inspect `apps/mobile/src/session/auth-config.ts`

Decisions made:

- treat the Phase 1 environment matrix as the single source of truth for variable purpose, exposure level, owner, and deployment source
- keep CI secrets out of scope until the workflow needs deploy or hosted integration access, and document them here before enabling those checks
- document development auth variables explicitly as local fallback configuration rather than letting them masquerade as production auth inputs

Next action:

- start `P1-45 Add deployment baseline`

## Session Checkpoint

Date: April 24, 2026

Tasks finished:

- `P1-45 Add deployment baseline`

Task in progress:

- none

Blockers:

- none

Files created or changed:

- `apps/api/package.json`
- `apps/mobile/eas.json`
- `apps/worker/package.json`
- `docs/phase-1/README.md`
- `docs/phase-1/deployment-baseline.md`
- `docs/phase-1/task-board.md`
- `docs/phase-1/session-log.md`

Commands or scripts to rerun:

- `pnpm --dir apps/api start`
- `pnpm --dir apps/worker start`
- `cd apps/mobile && npx expo export --platform web`
- `cd apps/mobile && eas deploy`
- `cd apps/mobile && eas build --profile preview --platform ios`
- `cd apps/mobile && eas build --profile preview --platform android`
- `pnpm db:migrate`

Decisions made:

- use one documented `staging` deployment path as the Phase 1 completion bar instead of trying to introduce full production automation immediately
- pin the Expo EAS build toolchain in `apps/mobile/eas.json` so hosted builds match the repo's `Node 22` and `pnpm 10.33.0` workspace baseline
- use Railway start-command overrides for the shared monorepo services while keeping deployment settings platform-managed instead of checking in a premature Railway config file

Next action:

- start `P1-46 Add platform observability baseline`

## Session Checkpoint

Date: April 24, 2026

Tasks finished:

- `P1-46 Add platform observability baseline`

Task in progress:

- none

Blockers:

- none

Files created or changed:

- `apps/api/src/app.test.ts`
- `apps/api/src/app.ts`
- `apps/api/src/health.ts`
- `apps/api/src/index.ts`
- `apps/api/src/logging.ts`
- `apps/api/src/routes/v1.ts`
- `apps/api/src/server.ts`
- `apps/mobile/app/_layout.tsx`
- `apps/mobile/app/sign-in.tsx`
- `apps/mobile/src/components/shell.tsx`
- `apps/mobile/src/observability/error-boundary.tsx`
- `apps/mobile/src/observability/logging.ts`
- `apps/mobile/src/session/placeholder-session.test.ts`
- `apps/mobile/src/session/placeholder-session.tsx`
- `apps/mobile/src/session/session-state.ts`
- `apps/worker/src/index.ts`
- `docs/phase-1/README.md`
- `docs/phase-1/observability-baseline.md`
- `docs/phase-1/task-board.md`
- `docs/phase-1/session-log.md`

Commands or scripts to rerun:

- `pnpm --dir apps/api test`
- `pnpm --dir apps/api typecheck`
- `pnpm --dir apps/api lint`
- `pnpm --dir apps/mobile test`
- `pnpm --dir apps/mobile typecheck`
- `pnpm --dir apps/mobile lint`
- `pnpm --dir apps/mobile build`
- `pnpm --dir apps/worker test`
- `pnpm --dir apps/worker typecheck`
- `pnpm --dir apps/worker lint`

Decisions made:

- treat JSON logs plus explicit event names as the minimum shared observability contract across API, worker, and client instead of introducing a hosted logging vendor in Phase 1
- keep API health split into liveness and readiness so dependency checks can fail independently without changing the root process-up signal
- make client bootstrap failures visible in both the console and the signed-in shell state so local and staging auth issues are inspectable without attaching a debugger

Next action:

- Phase 1 complete; prepare the next phase task board before resuming implementation work
