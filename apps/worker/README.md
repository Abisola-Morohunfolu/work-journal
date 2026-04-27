# @work-journal/worker

This workspace will host the dedicated background worker process.

Phase ownership:

- `P1-18` scaffolds the worker runtime
- the worker will execute `pg-boss` jobs defined by later platform and product tasks

Current scope:

- worker runtime config and process boot
- `pg-boss` integration with a dry-run mode before Postgres is wired
- sample job registration for validation and future queue smoke tests

Use the shared local runbooks when switching the worker out of dry-run mode:

- [../../docs/phase-1/local-dev-runbook.md](../../docs/phase-1/local-dev-runbook.md)
- [../../docs/phase-1/local-postgres-runbook.md](../../docs/phase-1/local-postgres-runbook.md)
