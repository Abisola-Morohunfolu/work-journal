# P1-01 Repo Tooling Decision

## Status

Accepted

## Date

April 20, 2026

## Context

Phase 1 needs a repo toolchain that supports:

- a TypeScript monorepo
- web, mobile, API, and worker apps
- shared packages
- fast local iteration
- consistent CI commands
- low setup friction for a small team

The local machine currently has:

- Node `v20.14.0`
- pnpm `7.13.5`
- npm `10.7.0`
- Corepack `0.28.1`

Those local versions are useful context, but they should not define the repo target by accident.

## Decision

Use the following repo tooling baseline:

- package manager: `pnpm`
- workspace strategy: `pnpm workspaces` plus `Turborepo` for task orchestration and caching
- Node version target: `Node 22.x LTS`
- package manager version strategy: pin `pnpm` through the root `packageManager` field and activate it through Corepack during scaffold
- lint baseline: `ESLint` with shared flat config
- format baseline: `Prettier`
- typecheck baseline: `TypeScript` in strict mode via shared `tsconfig`
- test baseline: workspace-level `test` script with `Vitest` as the default runner for packages and server-side apps; allow `jest-expo` only if Expo-specific runtime needs force it in `apps/mobile`

## Why These Choices

## 1. `pnpm`

`pnpm` is the right default for this repo because:

- it is efficient for monorepos with many packages
- workspace support is mature
- it handles shared dependencies cleanly
- it is already installed locally

We are not choosing `npm workspaces` because `pnpm` is generally better suited to a multi-app monorepo with shared packages and stricter dependency boundaries.

## 2. `pnpm workspaces` + `Turborepo`

Plain workspaces alone are not enough for the build shape we already approved.

We need one place to orchestrate:

- `dev`
- `build`
- `lint`
- `typecheck`
- `test`

across:

- `apps/web`
- `apps/mobile`
- `apps/api`
- `apps/worker`
- shared packages

`Turborepo` is the smallest useful layer for task orchestration, dependency-aware execution, and CI caching without dragging Phase 1 into a heavier framework decision.

We are not choosing Nx at this stage because it is more opinionated than we need for MVP.

## 3. `Node 22.x LTS`

The repo should target `Node 22.x LTS`, not the currently installed `Node 20.14.0`.

Reason:

- `Node 20` is at or near end of life in April 2026
- the repo should start on a modern LTS target instead of inheriting an expiring runtime
- Expo, backend tooling, and modern TypeScript stacks are well served by a current LTS baseline

This means the scaffold should include:

- `.nvmrc`
- root `engines.node`
- root `packageManager`

## 4. `ESLint` + `Prettier`

Use:

- `ESLint` for semantic linting
- `Prettier` for formatting

Reason:

- React, React Native, Expo, and TypeScript have mature ESLint support
- the team will need app-specific rules later
- this is lower-risk than switching to a newer all-in-one tool during the foundation phase

We are not optimizing Phase 1 for minimum config files. We are optimizing it for predictable ecosystem compatibility.

## 5. `Vitest` as the default test runner

Use `Vitest` by default for:

- shared packages
- API
- worker
- web utility and component tests where supported

Keep the root contract simple:

- every workspace exposes `lint`
- every workspace exposes `typecheck`
- every workspace exposes `test`

If `apps/mobile` later needs `jest-expo`, it can still satisfy the same root script contract without changing the repo-level conventions.

Phase 1 does not require end-to-end test tooling yet.

## Root Script Baseline

The root workspace should expose these commands once scaffolding begins:

- `dev`
- `dev:web`
- `dev:mobile`
- `dev:api`
- `dev:worker`
- `build`
- `lint`
- `typecheck`
- `test`
- `format`
- `format:check`
- `clean`

Additional database or infra scripts can be introduced later in Phase 1 after the backend choices are locked.

## Workspace Conventions

Each app and package should implement at least:

- `build`
- `lint`
- `typecheck`
- `test`

Apps that cannot meaningfully build or test in the earliest scaffold may provide placeholder script implementations temporarily, but the script names must still exist so CI and Turborepo can operate consistently.

## Consequences

### Positive

- strong monorepo ergonomics from the start
- clear repo-wide command contract
- good fit for shared packages
- lower risk for Expo and TypeScript compatibility
- future CI caching path is already planned

### Negative

- Node upgrade is required locally before full scaffold work begins
- old globally installed pnpm should not be relied on directly
- ESLint plus Prettier is more configuration than a single-tool setup

## Required Follow-Up

Before scaffolding the repo:

1. install or activate `Node 22.x`
2. use Corepack-managed `pnpm` instead of relying on the currently installed global pnpm `7.13.5`
3. implement the chosen root script contract during repo initialization

## Output Of P1-01

`P1-01` is complete once this decision record is accepted and the task board is updated.

The recommended next task is `P1-03 Choose API framework` because it unlocks auth, ORM, and worker runtime decisions.
