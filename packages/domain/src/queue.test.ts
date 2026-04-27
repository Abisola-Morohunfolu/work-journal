import { describe, expect, it } from "vitest";

import {
  enqueueClusterRefreshJobInputSchema,
  enqueueConnectionSyncJobInputSchema,
  enqueueJobResponseSchema,
  enqueueSampleJobInputSchema,
  enqueueSummaryGenerateJobInputSchema
} from "./queue";

describe("queue contracts", () => {
  it("accepts an enqueue-job response", () => {
    const parsed = enqueueJobResponseSchema.parse({
      jobId: "job_123",
      jobName: "worker.sample"
    });

    expect(parsed.jobName).toBe("worker.sample");
  });

  it("defaults the sample enqueue request to non-failing mode", () => {
    const parsed = enqueueSampleJobInputSchema.parse(undefined);

    expect(parsed.failMode).toBe("never");
  });

  it("accepts a connector sync enqueue request", () => {
    const parsed = enqueueConnectionSyncJobInputSchema.parse({
      provider: "github"
    });

    expect(parsed.provider).toBe("github");
  });

  it("accepts a cluster refresh enqueue request", () => {
    const parsed = enqueueClusterRefreshJobInputSchema.parse({
      localDate: "2026-04-25"
    });

    expect(parsed.localDate).toBe("2026-04-25");
  });

  it("accepts a summary generation enqueue request", () => {
    const parsed = enqueueSummaryGenerateJobInputSchema.parse({
      summaryType: "standup",
      periodStart: "2026-04-21",
      periodEnd: "2026-04-25",
      clusterIds: ["clu_123"]
    });

    expect(parsed.summaryType).toBe("standup");
  });
});
