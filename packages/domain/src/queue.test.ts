import { describe, expect, it } from "vitest";

import { enqueueJobResponseSchema } from "./queue";

describe("queue contracts", () => {
  it("accepts an enqueue-job response", () => {
    const parsed = enqueueJobResponseSchema.parse({
      jobId: "job_123",
      jobName: "worker.sample"
    });

    expect(parsed.jobName).toBe("worker.sample");
  });
});
