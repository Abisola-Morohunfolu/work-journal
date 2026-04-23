# @work-journal/api

This workspace will host the Fastify backend API.

Phase ownership:

- `P1-17` scaffolds the service boot, route groups, and health endpoint
- `P1-20` and `P1-21` add Postgres and Drizzle
- `P1-22` adds Clerk-backed auth

Current scope:

- Fastify service boot with runtime config
- root health endpoint and one versioned `v1` route group
- inject-based tests for baseline service behavior
