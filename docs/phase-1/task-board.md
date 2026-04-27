# Phase 1 Task Board

## Purpose

This is the resumable task list for `Phase 1: Platform Foundation`.

Each task is written so work can restart from any point without rebuilding context from memory.

## Status Legend

- `TODO`: not started
- `IN_PROGRESS`: currently active
- `BLOCKED`: waiting on another task or decision
- `DONE`: completed
- `DEFERRED`: intentionally moved out of Phase 1

## Working Rule

Only one task on the critical path should be marked `IN_PROGRESS` at a time.

## Current Checkpoint

Current milestone: `Phase 1 complete`

Current recommended starting task: `none`

Critical path active task: `none`

## Milestone M1: Decisions Locked

## P1-01 Choose workspace and repo tooling

Status: `DONE`

Depends on: none

Deliverable: documented decision for package manager, workspace strategy, Node version, repo scripts, lint, format, and test baseline

Done when: the repo tooling decision is written down and can be applied consistently across all apps and packages

Next action: use the accepted decision record at `docs/phase-1/decisions/p1-01-repo-tooling.md` as the repo tooling baseline

## P1-02 Choose web delivery strategy

Status: `DONE`

Depends on: `P1-01`

Deliverable: documented decision for Expo web reuse versus a separate web shell approach inside the shared monorepo direction

Done when: the web delivery strategy is fixed well enough to scaffold the universal client and its web shell

Next action: use the accepted decision record at `docs/phase-1/decisions/p1-02-web-delivery-strategy.md` as the web delivery baseline

## P1-03 Choose API framework

Status: `DONE`

Depends on: `P1-01`

Deliverable: API framework choice and justification

Done when: the backend scaffold can be created without reopening framework choice

Next action: use the accepted decision record at `docs/phase-1/decisions/p1-03-api-framework.md` as the backend framework baseline

## P1-04 Choose auth approach

Status: `DONE`

Depends on: `P1-03`

Deliverable: auth strategy for web and mobile, including session or token shape and workspace resolution approach

Done when: auth implementation can start without ambiguity about provider and client flow

Next action: use the accepted decision record at `docs/phase-1/decisions/p1-04-auth-approach.md` as the auth baseline

## P1-05 Choose ORM and migrations

Status: `DONE`

Depends on: `P1-03`

Deliverable: Postgres access layer choice plus migration workflow

Done when: schema and migration commands are defined and ready to scaffold

Next action: use the accepted decision record at `docs/phase-1/decisions/p1-05-orm-and-migrations.md` as the database baseline

## P1-06 Choose queue and worker runtime

Status: `DONE`

Depends on: `P1-03`

Deliverable: queue technology choice plus worker execution model

Done when: async job scaffolding can start without changing runtime assumptions later

Next action: use the accepted decision record at `docs/phase-1/decisions/p1-06-queue-and-worker-runtime.md` as the async runtime baseline

## P1-07 Choose deploy and environment strategy

Status: `DONE`

Depends on: `P1-01`, `P1-03`, `P1-04`, `P1-05`, `P1-06`

Deliverable: baseline hosting and environment decision for web, mobile, API, worker, and Postgres

Done when: local, preview, and production environment expectations are documented

Next action: use the accepted decision record at `docs/phase-1/decisions/p1-07-deploy-and-environment-strategy.md` as the deployment baseline

## Milestone M2: Repo Skeleton Running

## P1-10 Initialize monorepo structure

Status: `DONE`

Depends on: `P1-01`, `P1-02`, `P1-03`

Deliverable: root workspace config and the `apps/` and `packages/` directory layout for the universal client, API, worker, and shared packages

Done when: the repo contains the agreed app and package directories and root scripts

Next action: use the repo skeleton as the baseline for `P1-11` through `P1-18`

## P1-11 Establish shared config package

Status: `DONE`

Depends on: `P1-10`

Deliverable: reusable config for TypeScript, linting, formatting, and test defaults

Done when: apps and packages extend shared config instead of duplicating setup

Next action: use `packages/config` as the shared baseline for TypeScript, ESLint, Prettier, and Vitest

## P1-12 Create shared domain package

Status: `DONE`

Depends on: `P1-10`

Deliverable: `packages/domain` with enums, validation schemas, and shared request and response contracts

Done when: clients and backend can import shared domain types from one place

Next action: use `packages/domain` as the shared baseline for workspace, cluster, and summary contracts

## P1-13 Create shared API client package

Status: `DONE`

Depends on: `P1-10`, `P1-12`

Deliverable: `packages/api-client` with typed request wrappers and auth-aware client setup

Done when: web and mobile can consume the same API client

Next action: use `packages/api-client` as the shared baseline for auth-aware transport and typed workspace, cluster, and summary requests

## P1-14 Create shared UI package

Status: `DONE`

Depends on: `P1-10`

Deliverable: `packages/ui` with design tokens and a minimal cross-platform primitive set

Done when: app shells can import shared primitives and theme tokens

Next action: consume `packages/ui` from the universal client shell for placeholder screen layouts

## P1-15 Enable web shell through Expo web target

Status: `DONE`

Depends on: `P1-10`, `P1-11`, `P1-14`

Deliverable: web shell running from the universal Expo client with browser-compatible routing and placeholder shell screens

Done when: the Expo app starts on web locally and renders the main app scaffold in the browser

Next action: extend the same universal shell for mobile-specific launch and signed-in placeholder state in `P1-16`

## P1-16 Scaffold mobile app shell

Status: `DONE`

Depends on: `P1-10`, `P1-11`, `P1-14`

Deliverable: `apps/mobile` with Expo, base navigation, and signed-in placeholder shell

Done when: the mobile shell starts locally and renders the main app scaffold

Next action: use the signed-in placeholder shell as the client baseline while `P1-17` scaffolds the API service

## P1-17 Scaffold API service

Status: `DONE`

Depends on: `P1-10`, `P1-11`, `P1-12`, `P1-03`

Deliverable: `apps/api` with service boot, routing, health endpoint, and shared config wiring

Done when: the API starts locally and exposes a health check endpoint

Next action: use the root health route and `/api/v1` group as the baseline for later authenticated endpoints

## P1-18 Scaffold worker service

Status: `DONE`

Depends on: `P1-10`, `P1-11`, `P1-06`

Deliverable: `apps/worker` with boot process, queue registration, and sample worker entrypoint

Done when: the worker starts locally and can register a sample job handler

Next action: wire the worker from dry-run mode to a real Postgres-backed `pg-boss` connection once `P1-20` lands

## Milestone M3: Backend and Auth Baseline

## P1-20 Set up Postgres and local data services

Status: `DONE`

Depends on: `P1-05`, `P1-17`

Deliverable: local Postgres setup, connection config, and runbook

Done when: the API can connect to Postgres in local development

Next action: use the Docker-based local Postgres baseline, checked-in env examples, and API startup connection check as the foundation for Drizzle schema and migration work in `P1-21`

## P1-21 Set up ORM schema and migration pipeline

Status: `DONE`

Depends on: `P1-20`

Deliverable: Drizzle schema, config, and first migration workflow bootstrap

Done when: developers can create, run, and rollback migrations with documented commands

Next action: use the committed Drizzle config, initial migration, and local reset flow as the schema baseline for auth and workspace bootstrap in `P1-22` and `P1-23`

## P1-22 Implement auth baseline

Status: `DONE`

Depends on: `P1-04`, `P1-15`, `P1-16`, `P1-17`

Deliverable: Clerk-backed sign-in flow plus authenticated universal client shell for web and mobile

Done when: an authenticated user can access the protected shell on both clients

Next action: use the authenticated shell and session endpoint baseline to bootstrap a real local workspace in `P1-23`

## P1-23 Implement workspace bootstrap

Status: `DONE`

Depends on: `P1-21`, `P1-22`

Deliverable: workspace record creation and resolution after sign-in

Done when: a Clerk-authenticated user resolves to one active local workspace in the API and clients

Next action: use the auth-session bootstrap baseline to back the dedicated workspace endpoints in `P1-24`

## P1-24 Add API baseline endpoints

Status: `DONE`

Depends on: `P1-17`, `P1-23`, `P1-12`

Deliverable: `GET /workspace`, `PATCH /workspace`, and health endpoints

Done when: clients can fetch workspace context from the real API

Next action: use the committed workspace endpoints as the client integration target in `P1-40`

## Milestone M4: Queue and Worker Baseline

## P1-30 Implement queue client and job registration

Status: `DONE`

Depends on: `P1-06`, `P1-18`

Deliverable: queue client abstraction used by API and worker

Done when: the API can enqueue a job and the worker can consume it

Next action: use the shared queue adapter and verified sample job path as the baseline for placeholder platform jobs in `P1-31`

## P1-31 Add sample platform jobs

Status: `DONE`

Depends on: `P1-30`

Deliverable: placeholder jobs for connector sync, cluster recompute, and summary generation

Done when: all three job types can be queued and observed even if they only log placeholder work

Next action: use the placeholder platform jobs and enqueue routes as the baseline for structured worker lifecycle logging in `P1-32`

## P1-32 Add worker logging and failure visibility

Status: `DONE`

Depends on: `P1-30`, `P1-31`

Deliverable: structured logs and visible failure path for worker jobs

Done when: job success and failure are easy to inspect in development

Next action: use the structured worker lifecycle logs and failure path as the baseline for broader platform observability in `P1-46`

## Milestone M5: Delivery Baseline

## P1-40 Wire clients to the shared API client

Status: `DONE`

Depends on: `P1-13`, `P1-15`, `P1-16`, `P1-24`

Deliverable: the universal client fetches authenticated workspace context through the shared API client on both web and mobile

Done when: web and mobile use the same API client path for workspace bootstrap

Next action: use the shared client bootstrap path as the data baseline for the placeholder core routes in `P1-41`

## P1-41 Add placeholder core screen routes

Status: `DONE`

Depends on: `P1-15`, `P1-16`, `P1-14`

Deliverable: navigable placeholder routes for Today, Cluster Detail, and Summaries in the universal client

Done when: a signed-in user can navigate the three core screens on web and mobile

Next action: use the explicit core-route map and placeholder screens as the navigation baseline for the local full-stack runbook in `P1-42`

## P1-42 Add local developer runbook

Status: `DONE`

Depends on: `P1-10`, `P1-15`, `P1-16`, `P1-17`, `P1-18`, `P1-20`

Deliverable: setup instructions for running the full stack locally

Done when: a new developer can follow one document to start web, mobile, API, worker, and Postgres

Next action: use the consolidated local workflow as the operator baseline for CI and deployment tasks starting in `P1-43`

## P1-43 Add CI baseline

Status: `DONE`

Depends on: `P1-10`, `P1-11`, `P1-15`, `P1-16`, `P1-17`, `P1-18`

Deliverable: CI workflow for install, lint, typecheck, and test

Done when: pull requests can run the baseline validation suite automatically

Next action: use the CI command baseline as the validation source when documenting environment ownership in `P1-44`

## P1-44 Add environment and secret management docs

Status: `DONE`

Depends on: `P1-07`, `P1-22`, `P1-20`, `P1-30`

Deliverable: documented environment variable inventory and secret ownership

Done when: local and deployed environments have a single reference for required config

Next action: use the environment matrix as the input to the first hosted deployment baseline in `P1-45`

## P1-45 Add deployment baseline

Status: `DONE`

Depends on: `P1-07`, `P1-43`

Deliverable: initial deploy path for web, API, worker, and database

Done when: the stack can be deployed to at least one non-local environment with documented steps

Next action: use the checked-in EAS build profiles, backend `start` commands, and staging deployment runbook as the baseline for observability in `P1-46`

## P1-46 Add platform observability baseline

Status: `DONE`

Depends on: `P1-17`, `P1-18`, `P1-43`

Deliverable: structured logging, service health checks, and minimal error visibility

Done when: client, API, and worker failures are inspectable without attaching a debugger

Next action: carry the shared health, logging, and visible fallback baseline into the next phase of product work

## Phase 1 Completion Checklist

- [x] M1 decisions are locked
- [x] M2 repo skeleton is running
- [x] M3 backend and auth baseline is complete
- [x] M4 queue and worker baseline is complete
- [x] M5 delivery baseline is complete
- [x] web shell works for an authenticated user through the universal client
- [x] mobile shell works for an authenticated user through the universal client
- [x] API connects to Postgres
- [x] worker can process sample jobs
- [x] CI validates the repo
