# @work-journal/api

This workspace will host the Fastify backend API.

Phase ownership:

- `P1-17` scaffolds the service boot, route groups, and health endpoint
- `P1-20` and `P1-21` add Postgres and Drizzle
- `P1-22` adds Clerk-backed auth

Current scope:

- Fastify service boot with runtime config
- root health endpoint and one versioned `v1` route group
- boot-time Postgres connectivity verification through `DATABASE_URL`
- Drizzle schema and migration pipeline for local users, external identities, and workspaces
- inject-based tests for baseline service behavior

Local setup is documented in:

- [../../docs/phase-1/local-dev-runbook.md](../../docs/phase-1/local-dev-runbook.md)
- [../../docs/phase-1/local-postgres-runbook.md](../../docs/phase-1/local-postgres-runbook.md)
