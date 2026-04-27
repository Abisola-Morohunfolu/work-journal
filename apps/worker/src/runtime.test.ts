import { describe, expect, it } from "vitest";

import { defaultWorkerJobs } from "./jobs";
import { createWorkerRuntime } from "./runtime";

describe("createWorkerRuntime", () => {
  const expectedJobs = [
    "worker.sample",
    "connection.sync.requested",
    "cluster.refresh.requested",
    "summary.generate.requested"
  ];

  it("creates a dry-run worker without a database URL", async () => {
    const runtime = createWorkerRuntime(
      {
        dryRun: true,
        queueSchema: "pgboss",
        workerName: "worker-test"
      },
      defaultWorkerJobs
    );

    expect(runtime.mode).toBe("dry-run");
    expect(runtime.registeredJobs).toEqual(expectedJobs);

    await runtime.start();
    await runtime.stop();
  });

  it("prepares a pg-boss runtime when a database URL exists", () => {
    const runtime = createWorkerRuntime(
      {
        databaseUrl: "postgres://postgres:postgres@localhost:5432/work_journal",
        dryRun: false,
        queueSchema: "pgboss",
        workerName: "worker-test"
      },
      defaultWorkerJobs
    );

    expect(runtime.mode).toBe("pg-boss");
    expect(runtime.registeredJobs).toEqual(expectedJobs);
  });
});
