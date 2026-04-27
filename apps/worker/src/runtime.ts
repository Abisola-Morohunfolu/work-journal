import { createQueueClient } from "@work-journal/queue";

import type { WorkerRuntimeConfig } from "./config";
import type { WorkerJobDefinition } from "./jobs/sample-job";

export interface WorkerRuntime {
  mode: "dry-run" | "pg-boss";
  registeredJobs: string[];
  start: () => Promise<void>;
  stop: () => Promise<void>;
}

export function createWorkerRuntime(
  config: WorkerRuntimeConfig,
  jobs: WorkerJobDefinition[]
): WorkerRuntime {
  const registeredJobs = jobs.map((job) => job.name);

  if (config.dryRun || !config.databaseUrl) {
    return {
      mode: "dry-run",
      registeredJobs,
      start() {
        console.info(
          `[worker] started in dry-run mode with jobs: ${registeredJobs.join(", ")}`
        );
        return Promise.resolve();
      },
      stop() {
        console.info("[worker] stopped dry-run worker runtime");
        return Promise.resolve();
      }
    };
  }

  const queue = createQueueClient({
    databaseUrl: config.databaseUrl,
    queueSchema: config.queueSchema
  });

  queue.on("error", (error: unknown) => {
    console.error("[worker] pg-boss error", error);
  });

  queue.on("warning", (warning: unknown) => {
    console.warn("[worker] pg-boss warning", warning);
  });

  return {
    mode: "pg-boss",
    registeredJobs,
    async start() {
      await queue.start();

      for (const job of jobs) {
        await queue.registerWorker(job);
      }

      console.info(
        `[worker] started with pg-boss and jobs: ${registeredJobs.join(", ")}`
      );
    },
    async stop() {
      await queue.stop();
      console.info("[worker] stopped pg-boss worker runtime");
    }
  };
}
