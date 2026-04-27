# Work Journal

Work Journal is a personal work memory system for people whose work is spread across tools like Jira, git, and manual notes.

The initial product focus is simple:

- collect work signals
- group and dedupe them into useful work clusters
- let the user shape those clusters quickly
- generate daily and weekly summaries from the cleaned record

Current planning docs:

- [v1 data model](./docs/v1-data-model.md)
- [phased build plan](./docs/phased-build-plan.md)
- [phase 0 deliverables](./docs/phase-0/README.md)
- [phase 1 planning package](./docs/phase-1/README.md)

Current repo scaffold:

```text
work-journal/
  apps/
    api/
    mobile/
    worker/
  packages/
    api-client/
    config/
    domain/
    ui/
```

The repo now includes the `pnpm` workspace and `turbo` root skeleton for Phase 1.

Before installing dependencies or running the workspace, use `Node 22.x` and Corepack-managed `pnpm`.

Local Postgres for the API and worker is documented in [docs/phase-1/local-postgres-runbook.md](./docs/phase-1/local-postgres-runbook.md).

The full local stack flow for Postgres, API, worker, and Expo web/mobile is documented in [docs/phase-1/local-dev-runbook.md](./docs/phase-1/local-dev-runbook.md).

The Phase 1 database workflow now uses Drizzle migrations through `pnpm db:generate`, `pnpm db:migrate`, and `pnpm db:check`.
