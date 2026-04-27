# Environment And Secret Matrix

## Purpose

This document is the Phase 1 reference for configuration, public variables, and secrets across:

- `apps/api`
- `apps/worker`
- `apps/mobile`
- local development
- hosted environments
- CI

Use it together with the local runbooks when adding or rotating configuration.

## Rules

- `EXPO_PUBLIC_*` values are shipped to the client bundle. Never place secrets there.
- `CLERK_SECRET_KEY` and `DATABASE_URL` are secrets and must stay server-side.
- API and worker should share the same `DATABASE_URL` and `PG_BOSS_SCHEMA` within one environment.
- Development auth variables are for the local fallback path only and should not be treated as production auth credentials.

## Local Files

| Scope | Local file |
| --- | --- |
| API | `apps/api/.env.local` |
| worker | `apps/worker/.env.local` |
| mobile/web Expo shell | `apps/mobile/.env.local` |

## Variable Matrix

| Variable | Secret | Local source | Hosted source | Consumer | Owner | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| `API_HOST` | no | `apps/api/.env.local` | Railway API service env | `apps/api` runtime config | backend platform | Defaults to `127.0.0.1` locally. |
| `API_PORT` | no | `apps/api/.env.local` | Railway API service env | `apps/api` runtime config | backend platform | Defaults to `4000` locally. |
| `NODE_ENV` | no | `apps/api/.env.local`, `apps/worker/.env.local` | Railway service env | API and worker runtime behavior | backend platform | Use `development` locally. |
| `DATABASE_URL` | yes | `apps/api/.env.local`, `apps/worker/.env.local` | Railway Postgres connection string | API DB access, worker queue access | backend platform | Required for API startup and non-dry-run worker mode. |
| `DATABASE_SSL_MODE` | no | `apps/api/.env.local` | Railway API service env | API DB client | backend platform | `disable` locally, `require` in hosted environments. |
| `PG_BOSS_SCHEMA` | no | `apps/api/.env.local`, `apps/worker/.env.local` | Railway API and worker env | API queue producer, worker queue consumer | backend platform | Keep identical within one environment. Defaults to `pgboss`. |
| `WORKER_NAME` | no | `apps/worker/.env.local` | Railway worker env | worker structured logs | backend platform | Defaults to `work-journal-worker`. |
| `CLERK_PUBLISHABLE_KEY` | no | `apps/api/.env.local` when testing Clerk | Railway API env | API auth mode selection | auth platform | Only needed when API validates Clerk-backed sessions. |
| `CLERK_SECRET_KEY` | yes | `apps/api/.env.local` when testing Clerk | Railway API env | API Clerk server integration | auth platform | Must never be exposed to Expo or the browser. |
| `DEV_AUTH_BEARER_TOKEN` | yes-ish | `apps/api/.env.local` | optional Railway API env for non-production fallback | API development auth fallback | backend platform | Local convenience token; do not rely on it in production. |
| `DEV_AUTH_EXTERNAL_USER_ID` | no | `apps/api/.env.local` | optional Railway API env | API development auth fallback | backend platform | Default local external user id. |
| `DEV_AUTH_EMAIL` | no | `apps/api/.env.local` | optional Railway API env | API development auth fallback | backend platform | Local fallback identity. |
| `DEV_AUTH_NAME` | no | `apps/api/.env.local` | optional Railway API env | API development auth fallback | backend platform | Local fallback display name. |
| `EXPO_PUBLIC_API_URL` | no | `apps/mobile/.env.local` | Expo/EAS public env | Expo auth bootstrap and workspace client | mobile platform | Must point at the running API for the current environment. |
| `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY` | no | `apps/mobile/.env.local` | Expo/EAS public env | Expo auth mode selection | auth platform | Safe to expose; used by Clerk client SDK. |
| `EXPO_PUBLIC_DEV_AUTH_BEARER_TOKEN` | no | `apps/mobile/.env.local` | optional Expo/EAS public env | Expo development auth fallback | mobile platform | Must match the API development bearer token when using local fallback auth. |
| `EXPO_PUBLIC_DEV_AUTH_EMAIL` | no | `apps/mobile/.env.local` | optional Expo/EAS public env | Expo development auth fallback | mobile platform | Local placeholder identity only. |
| `EXPO_PUBLIC_DEV_AUTH_NAME` | no | `apps/mobile/.env.local` | optional Expo/EAS public env | Expo development auth fallback | mobile platform | Local placeholder display name. |
| `EXPO_PUBLIC_DEV_AUTH_ROLE` | no | `apps/mobile/.env.local` | optional Expo/EAS public env | Expo signed-in shell | mobile platform | Placeholder shell label only. |
| `EXPO_PUBLIC_DEV_AUTH_WORKSPACE_ID` | no | `apps/mobile/.env.local` | optional Expo/EAS public env | Expo placeholder shell fallback | mobile platform | Only used before real workspace hydration succeeds. |
| `EXPO_PUBLIC_DEV_AUTH_WORKSPACE_NAME` | no | `apps/mobile/.env.local` | optional Expo/EAS public env | Expo placeholder shell fallback | mobile platform | Only used before real workspace hydration succeeds. |
| `EXPO_PUBLIC_DEV_AUTH_WORKSPACE_TIMEZONE` | no | `apps/mobile/.env.local` | optional Expo/EAS public env | Expo placeholder shell fallback | mobile platform | Only used before real workspace hydration succeeds. |

## Environment Ownership

### Local

- developers own `.env.local` copies in `apps/api`, `apps/worker`, and `apps/mobile`
- local values should match the checked-in `.env.example` files unless a task explicitly requires overrides

### Hosted backend

- backend platform owns Railway service variables for API and worker
- auth platform owns Clerk project values
- `DATABASE_URL` and `PG_BOSS_SCHEMA` must stay synchronized between API and worker

### Hosted client

- mobile platform owns Expo/EAS public variables
- only public values may use the `EXPO_PUBLIC_*` prefix

### CI

- the baseline CI workflow currently does not require extra repository secrets because it runs install, lint, typecheck, and tests only
- if future CI adds deploy or hosted integration checks, document new secrets here before enabling the workflow

## Recommended Phase 1 Values

| Environment | Key values |
| --- | --- |
| local | `DATABASE_SSL_MODE=disable`, `EXPO_PUBLIC_API_URL=http://127.0.0.1:4000` |
| staging | `DATABASE_SSL_MODE=require`, `EXPO_PUBLIC_API_URL=<staging-api-url>` |
| production | `DATABASE_SSL_MODE=require`, `EXPO_PUBLIC_API_URL=<production-api-url>` |

## Rotation And Change Rules

- update `.env.example` files when introducing a new required variable
- update this matrix in the same change as the code that consumes the variable
- if a variable changes owner, document the new owner before rollout
- if a variable becomes public, rename it with `EXPO_PUBLIC_*` only after confirming it is safe to expose
