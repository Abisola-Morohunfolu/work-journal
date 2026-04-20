# P1-07 Deploy and Environment Strategy Decision

## Status

Accepted

## Date

April 20, 2026

## Decision

Use a two-platform deployment baseline for Phase 1 and MVP:

- `Expo EAS` for web hosting, mobile builds, mobile submission, and over-the-air updates
- `Railway` for the Node backend services and PostgreSQL

Concretely:

- web shell: `EAS Hosting`
- mobile binaries: `EAS Build`
- mobile store submission: `EAS Submit`
- mobile OTA updates after build setup: `EAS Update`
- API service: `Railway` public web service
- worker service: `Railway` private/background service
- PostgreSQL: `Railway PostgreSQL`

Environment model:

- `local`: developer-run app, API, worker, and a developer-isolated database
- `staging`: one persistent preview environment used for integrated QA and demos
- `production`: the live environment

Phase 1 policy:

- do not enable full-stack per-PR environments by default
- use one persistent `staging` environment as the canonical preview target
- treat EAS immutable preview URLs as optional UI review links, not as the default authenticated integration environment

## Why This Is The Right Deployment Shape

Work Journal already chose:

- Expo with Expo Router and React Native Web
- Fastify
- Clerk
- Drizzle
- PostgreSQL
- `pg-boss` with a dedicated worker

The deployment baseline should match that architecture without adding unnecessary platforms.

The product needs:

- first-class Expo delivery for mobile and web
- a real long-running Node runtime for the API and worker
- a Postgres deployment that works cleanly with Drizzle and `pg-boss`
- environment separation for local, staging, and production
- a secrets model that can be resumed and operated without guesswork

This split is the simplest reliable fit.

## Decision Details

## 1. Client delivery platform

Use `Expo EAS` as the client delivery platform across web and mobile.

Reason:

- EAS Hosting is explicitly built for Expo Router and React Native web
- EAS Build is the native build system designed for Expo projects
- EAS Submit covers the store-upload step
- EAS Update gives us OTA delivery for non-native changes after the first native builds exist
- EAS environments already support the exact `development`, `preview`, and `production` split we need

This keeps the universal client on the platform that already understands the app runtime.

## 2. Backend deployment platform

Use `Railway` for the API, worker, and hosted PostgreSQL.

Reason:

- Railway supports isolated environments per project
- Railway provides straightforward variable management across services
- Railway can run normal long-lived Node services, which fits Fastify and `pg-boss`
- Railway PostgreSQL exposes `DATABASE_URL` and related connection variables directly to sibling services
- Railway provides public domains and custom domains with automatic SSL for HTTP services

This is a better MVP fit than pushing the backend into a runtime designed around V8 isolates or adding extra infrastructure early.

## 3. Why not use EAS Hosting for the backend

Do not use EAS Hosting for the main backend.

Reason:

- EAS Hosting runs on Cloudflare Workers with partial Node.js compatibility
- the API and worker need a conventional Node process model
- `pg-boss` requires a dedicated worker process and stable PostgreSQL-backed job execution

EAS Hosting is the right place for the web shell, not for the Fastify API or worker runtime.

## 4. Canonical environment tiers

Standardize on three environments:

### Local

- Expo app runs locally
- API and worker run locally
- database is developer-isolated via `DATABASE_URL`
- exact local Postgres provisioning is deferred to `P1-20`
- Clerk uses a non-production configuration suitable for local development

### Staging

- this is the canonical preview environment
- used for integrated testing, internal demos, and release validation
- web is deployed through EAS Hosting using a `staging` alias
- mobile preview builds and preview updates point to staging services
- API, worker, and Postgres live in a persistent Railway `staging` environment
- Clerk uses a separate staging application with its own staging domain

### Production

- web is deployed through EAS Hosting production alias and custom domain
- mobile production builds and OTA updates use production EAS settings
- API, worker, and Postgres live in Railway `production`
- Clerk uses the production application and production domain

## 5. Preview environment policy

Do not make ephemeral full-stack preview environments the default in Phase 1.

Reason:

- Railway supports PR environments, but they add environment duplication and database setup overhead
- Clerk preview environments have real domain and credential constraints
- the MVP does not need isolated backend previews badly enough to justify the extra moving parts yet

Instead:

- keep one persistent `staging` environment for integrated preview
- optionally use EAS Hosting preview URLs for web-only review
- revisit PR environments after the repo scaffold, auth, database bootstrap, and seed stories are stable

This keeps the preview story operationally simple.

## 6. Domain model

Adopt one root domain and separate concerns by subdomain.

Recommended pattern:

- web production: `app.<root-domain>`
- web staging: `staging.app.<root-domain>`
- API production: `api.<root-domain>`
- API staging: `api-staging.<root-domain>`

EAS Hosting supports one custom domain per project and alias-based subdomains through additional DNS records or a wildcard CNAME to `origin.expo.app`.

This matters because it gives web staging and production a coherent domain pattern without creating a separate web hosting stack.

## 7. Clerk environment policy

Use separate Clerk applications for `staging` and `production`.

Reason:

- Clerk only offers Development and Production instances within a single application
- Clerk’s own guidance for staging is to create a separate Clerk application with a separate domain

Recommended mapping:

- local: the `Development` instance of the staging Clerk application
- staging: the `Production` instance of the staging Clerk application
- production: the `Production` instance of the production Clerk application

This avoids sharing live production user data with staging and keeps local development aligned with the non-production auth surface.

## 8. Environment variable strategy

Split variables by platform of execution and by sensitivity.

### EAS-managed variables

Use EAS environments for values needed by the Expo app and Expo jobs.

Core client variables:

- `EXPO_PUBLIC_APP_ENV`
- `EXPO_PUBLIC_API_URL`
- `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY`

Use EAS file or secret variables later for native build assets when needed.

### Railway shared variables

Use Railway shared variables for values shared by `apps/api` and `apps/worker` inside the same Railway environment.

Core shared backend variables:

- `APP_ENV`
- `NODE_ENV`
- `LOG_LEVEL`
- `CLERK_SECRET_KEY`

### Railway service variables

Use service variables or reference variables for service-specific config.

Examples:

- API: `PORT`, `CORS_ALLOWED_ORIGINS`
- worker: `WORKER_CONCURRENCY`, `PGBOSS_SCHEMA`
- database references: `DATABASE_URL` from the Railway Postgres service

### Local variables

Use checked-in `.env.example` files plus developer-owned `.env.local` files.

For Expo values, allow local sync from EAS using `eas env:pull`.

For backend values, local setup is documented in the repo and remains developer-specific.

## 9. Ownership model

System of record by surface:

- EAS project settings: mobile/web delivery configuration
- Railway project settings: API, worker, database, and backend secrets
- Clerk dashboard: auth domains, publishable keys, and secret keys
- repository `.env.example` files: non-secret config contract

Until the team grows, the engineering owner is the same person across all systems, but the configuration must still live in the correct platform rather than in ad hoc notes.

## 10. Deployment flow

Recommended MVP release flow:

### Staging

- `main` deploys to Railway `staging`
- web deploys to EAS Hosting with `staging` alias
- preview mobile builds use the `preview` EAS environment and target staging backend URLs
- OTA preview updates publish to the preview channel/environment

### Production

- production is a deliberate promotion, not an automatic consequence of every merge
- promote a verified EAS Hosting deployment to production alias
- deploy API and worker to Railway `production`
- build production mobile binaries with EAS Build
- submit store binaries with EAS Submit when ready
- publish production OTA updates only after matching runtime compatibility is confirmed

This gives us one clear place to validate changes before release.

## Options Considered

- `Expo EAS + Railway`
- `Expo EAS for everything`
- `Railway for everything`
- `Expo EAS + Render`

## Why We Chose `Expo EAS + Railway`

## 1. It matches the client and backend runtimes independently

Expo already owns the universal client runtime story. Railway is better for the conventional Node services and Postgres-backed worker story.

That split is cleaner than forcing one platform to do both jobs poorly.

## 2. It minimizes infrastructure without collapsing runtime requirements

This choice still keeps the total platform count low:

- one client delivery platform
- one backend platform
- one auth provider

That is enough structure for the MVP without overcomplicating operations.

## Why We Rejected `Expo EAS for everything`

Rejected because the backend runtime does not match.

Why not now:

- EAS Hosting is optimized for Expo web hosting and server functions
- it does not give us the conventional long-running Node process model we want for Fastify plus `pg-boss`

## Why We Rejected `Railway for everything`

Rejected because the client delivery story would become weaker.

Why not now:

- Expo web hosting, mobile builds, submissions, and OTA updates are all better served by EAS
- moving web and mobile delivery off EAS would give up the unified Expo workflow we already chose on purpose

## Why We Rejected `Expo EAS + Render`

Render is viable, but it is the weaker backend fit for the current phase.

Why not now:

- Render’s background worker guidance is oriented around queue-backed workers and often Redis-like stores
- Render preview environments require a Professional plan or higher
- Railway’s environment model and Postgres-centric simplicity are a better fit for the Postgres plus `pg-boss` architecture we already chose

## Implementation Consequences

### Positive

- clean separation between Expo delivery and Node backend hosting
- persistent staging environment becomes straightforward
- backend runtime fits `pg-boss` and Fastify naturally
- environment variables have clear ownership boundaries
- no extra Redis or workflow platform required

### Negative

- two operational platforms instead of one
- preview URLs need discipline so they do not become confused with integrated staging
- Clerk staging and production must be configured separately
- local database provisioning is still an open implementation task for `P1-20`

## Phase 1 Implementation Guidance

### EAS

- create `development`, `preview`, and `production` EAS environments
- use build profiles aligned to those environments
- reserve EAS Hosting `staging` alias for the persistent staging web deployment
- reserve production alias for the live deployment

### Railway

- create one project containing `api`, `worker`, and `postgres`
- keep `production` and `staging` as persistent environments
- expose only the API publicly
- keep the worker private
- reference the Postgres `DATABASE_URL` into API and worker services

### Clerk

- create a separate staging Clerk app and configure a staging domain
- keep production in its own Clerk app
- never point staging at production auth keys

## Required Follow-Up

This decision unlocks:

- `P1-10 Initialize monorepo structure`
- `P1-15 Enable web shell through Expo web target`
- `P1-16 Scaffold mobile app shell`
- `P1-17 Scaffold API service`
- `P1-18 Scaffold worker service`

It also sharpens:

- `P1-20 Set up Postgres and local data services`
- `P1-22 Implement auth baseline`

## Verified Sources

I verified this decision against official documentation:

- Expo:
  - [Introduction to EAS Hosting](https://docs.expo.dev/eas/hosting/introduction/)
  - [Assign aliases and promote to production](https://docs.expo.dev/eas/hosting/deployments-and-aliases/)
  - [Custom domain](https://docs.expo.dev/eas/hosting/custom-domain/)
  - [Web deployments with EAS Workflows](https://docs.expo.dev/eas/hosting/workflows/)
  - [Environment variables in EAS](https://docs.expo.dev/eas/environment-variables/)
  - [EAS Build](https://docs.expo.dev/build/introduction/)
  - [EAS Submit](https://docs.expo.dev/submit/introduction/)
  - [EAS Update](https://docs.expo.dev/eas-update/introduction/)
- Railway:
  - [Environments](https://docs.railway.com/environments)
  - [Using Variables](https://docs.railway.com/variables)
  - [PostgreSQL](https://docs.railway.com/databases/postgresql)
  - [Public Networking](https://docs.railway.com/networking/public-networking)
- Clerk:
  - [Instances / Environments](https://clerk.com/docs/guides/development/managing-environments)
- Render:
  - [Background Workers](https://render.com/docs/background-workers)
  - [Preview Environments](https://render.com/docs/preview-environments)

## Output Of P1-07

`P1-07` is complete once this decision record is accepted and the task board is updated.

The next recommended task is `P1-10 Initialize monorepo structure`.
