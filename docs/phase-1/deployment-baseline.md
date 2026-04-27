# Deployment Baseline

## Purpose

This document defines the first non-local deployment path for Phase 1.

The target is one persistent `staging` environment with:

- Expo EAS for web hosting and native build profiles
- Railway for API, worker, and PostgreSQL

This is the first deployable baseline, not the final release automation story.

## Checked-In Deployment Assets

- `apps/mobile/eas.json`
- `apps/api/package.json` with `start`
- `apps/worker/package.json` with `start`
- `docs/phase-1/environment-matrix.md`
- `.github/workflows/ci.yml`

## Staging Baseline

### 1. Web and native client: EAS

Run all Expo deployment commands from `apps/mobile`.

First-time project setup:

1. authenticate with Expo:

   ```bash
   eas login
   ```

2. connect the Expo app to an EAS project if it is not already linked:

   ```bash
   eas init
   ```

3. create or confirm EAS environments:
   - `development`
   - `preview`
   - `production`

4. add public client variables from [environment-matrix.md](./environment-matrix.md):
   - `EXPO_PUBLIC_API_URL`
   - `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY`
   - optional local-fallback `EXPO_PUBLIC_DEV_AUTH_*` values for non-production shells

The checked-in `eas.json` base profile pins:

- `node` `22.12.0`
- `corepack=true`
- `pnpm` `10.33.0`

This keeps Expo build workers aligned with the root `packageManager` and local workspace toolchain.

#### Web staging deployment

Create a fresh web export:

```bash
npx expo export --platform web
```

Publish the exported web bundle to EAS Hosting:

```bash
eas deploy
```

Result:

- EAS returns a preview deployment URL
- the preview deployment can later be assigned or promoted to the staging alias in EAS Hosting

#### Native preview builds

Use the checked-in `preview` build profile:

```bash
eas build --profile preview --platform ios
eas build --profile preview --platform android
```

#### Production-ready native profile baseline

Use the checked-in `production` profile when the store path is ready:

```bash
eas build --profile production --platform ios
eas build --profile production --platform android
```

### 2. API, worker, and database: Railway

Use one Railway project with persistent `staging` and `production` environments.

#### Backend project setup

1. create a Railway project for the backend stack
2. add one PostgreSQL service
3. add one API service from this repository
4. add one worker service from this repository

Railway’s shared-monorepo guidance applies here: keep the repository root intact and configure service-specific start commands per service.

#### API service settings

- service type: web/public service
- start command:

  ```bash
  pnpm --dir apps/api start
  ```

- recommended watch paths:
  - `/apps/api/**`
  - `/packages/**`
  - `/pnpm-lock.yaml`
  - `/package.json`
  - `/pnpm-workspace.yaml`
  - `/turbo.json`

Required staging variables:

- `NODE_ENV=production`
- `DATABASE_URL` from Railway PostgreSQL
- `DATABASE_SSL_MODE=require`
- `PG_BOSS_SCHEMA=pgboss`
- `CLERK_PUBLISHABLE_KEY`
- `CLERK_SECRET_KEY`

Optional fallback variables for non-production testing:

- `DEV_AUTH_BEARER_TOKEN`
- `DEV_AUTH_EXTERNAL_USER_ID`
- `DEV_AUTH_EMAIL`
- `DEV_AUTH_NAME`

#### Worker service settings

- service type: background/private service
- start command:

  ```bash
  pnpm --dir apps/worker start
  ```

- recommended watch paths:
  - `/apps/worker/**`
  - `/packages/**`
  - `/pnpm-lock.yaml`
  - `/package.json`
  - `/pnpm-workspace.yaml`
  - `/turbo.json`

Required staging variables:

- `NODE_ENV=production`
- `DATABASE_URL` from Railway PostgreSQL
- `PG_BOSS_SCHEMA=pgboss`
- `WORKER_NAME=work-journal-worker`

### 3. Database

Use the Railway PostgreSQL service as the source of truth for both the API and the worker.

Staging requirements:

- API and worker point to the same `DATABASE_URL`
- API uses `DATABASE_SSL_MODE=require`
- Drizzle migrations run before the API is treated as live

Apply migrations against staging before first traffic:

```bash
pnpm db:migrate
```

## First Staging Bring-Up Checklist

1. configure Railway staging variables from [environment-matrix.md](./environment-matrix.md)
2. deploy Railway API and worker services
3. run staging migrations
4. confirm the API health route responds
5. point `EXPO_PUBLIC_API_URL` in the EAS `preview` environment at the staging API URL
6. deploy the Expo web build with `eas deploy`
7. create at least one preview native build with `eas build --profile preview`

## Validation Targets

After the first staging deployment:

- the web shell loads from an EAS deployment URL
- the API health endpoint responds from Railway
- the worker starts in `pg-boss` mode
- the Expo shell can sign in through the configured environment
- an authenticated API job enqueue reaches the worker

## Known Gaps In This Baseline

- no automatic promotion from staging to production yet
- no deploy automation in GitHub Actions yet
- no checked-in Railway config file because service settings still need platform-managed environment references
- no store submission configuration yet for `eas submit`
