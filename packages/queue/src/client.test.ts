import { describe, expect, it, vi } from "vitest";

import { createQueueClient, type BossLike } from "./client";
import { sampleJobContract } from "./sample-job";

describe("createQueueClient", () => {
  it("publishes a validated job payload", async () => {
    const boss: BossLike = {
      on: vi.fn(),
      createQueue: vi.fn().mockResolvedValue(undefined),
      send: vi.fn().mockResolvedValue("job_123"),
      start: vi.fn().mockResolvedValue(undefined),
      stop: vi.fn().mockResolvedValue(undefined),
      work: vi.fn().mockResolvedValue(undefined)
    };

    const client = createQueueClient(
      {
        databaseUrl: "postgres://postgres:postgres@localhost:5432/work_journal",
        queueSchema: "pgboss"
      },
      () => boss
    );

    const jobId = await client.publish(sampleJobContract, {
      requestedAt: "2026-04-25T00:00:00.000Z",
      requestedByUserId: "user_local_maya",
      workspaceId: "ws_local_maya"
    });

    expect(jobId).toBe("job_123");
    expect(boss.createQueue).toHaveBeenCalledWith("worker.sample");
    expect(boss.send).toHaveBeenCalledWith("worker.sample", {
      requestedAt: "2026-04-25T00:00:00.000Z",
      requestedByUserId: "user_local_maya",
      workspaceId: "ws_local_maya"
    });
  });

  it("registers a worker handler with parsed payloads", async () => {
    const handler = vi.fn();
    const work: BossLike["work"] = async <TPayload extends object>(
      _name: string,
      workHandler: (messages: Array<{ data: TPayload } | undefined>) => Promise<void>
    ) => {
      await workHandler([
        {
          data: {
            requestedAt: "2026-04-25T00:00:00.000Z",
            requestedByUserId: "user_local_maya",
            workspaceId: "ws_local_maya"
          } as TPayload
        }
      ]);

      return "worker_123";
    };
    const boss: BossLike = {
      on: vi.fn(),
      createQueue: vi.fn().mockResolvedValue(undefined),
      send: vi.fn().mockResolvedValue("job_123"),
      start: vi.fn().mockResolvedValue(undefined),
      stop: vi.fn().mockResolvedValue(undefined),
      work
    };

    const client = createQueueClient(
      {
        databaseUrl: "postgres://postgres:postgres@localhost:5432/work_journal",
        queueSchema: "pgboss"
      },
      () => boss
    );

    await client.registerWorker({
      ...sampleJobContract,
      handler
    });

    expect(boss.createQueue).toHaveBeenCalledWith("worker.sample");
    expect(handler).toHaveBeenCalledWith({
      requestedAt: "2026-04-25T00:00:00.000Z",
      requestedByUserId: "user_local_maya",
      workspaceId: "ws_local_maya"
    });
  });
});
