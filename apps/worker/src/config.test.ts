import { describe, expect, it } from "vitest";

import { getWorkerRuntimeConfig } from "./config";

describe("getWorkerRuntimeConfig", () => {
  it("defaults to dry-run mode without a database URL", () => {
    const config = getWorkerRuntimeConfig({});

    expect(config.dryRun).toBe(true);
    expect(config.workerName).toBe("work-journal-worker");
    expect(config.queueSchema).toBe("pgboss");
  });

  it("switches to pg-boss mode when a database URL is present", () => {
    const config = getWorkerRuntimeConfig({
      DATABASE_URL: "postgres://postgres:postgres@localhost:5432/work_journal",
      PG_BOSS_SCHEMA: "worker_jobs",
      WORKER_NAME: "worker-test"
    });

    expect(config.dryRun).toBe(false);
    expect(config.databaseUrl).toBe(
      "postgres://postgres:postgres@localhost:5432/work_journal"
    );
    expect(config.queueSchema).toBe("worker_jobs");
    expect(config.workerName).toBe("worker-test");
  });
});

