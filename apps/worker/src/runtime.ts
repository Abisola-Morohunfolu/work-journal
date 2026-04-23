import { PgBoss } from "pg-boss";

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

  const boss = new PgBoss({
    connectionString: config.databaseUrl,
    schema: config.queueSchema
  });

  boss.on("error", (error: unknown) => {
    console.error("[worker] pg-boss error", error);
  });

  boss.on("warning", (warning: unknown) => {
    console.warn("[worker] pg-boss warning", warning);
  });

  return {
    mode: "pg-boss",
    registeredJobs,
    async start() {
      await boss.start();

      for (const job of jobs) {
        await boss.work(job.name, async ([message]) => {
          await job.handler(message?.data);
        });
      }

      console.info(
        `[worker] started with pg-boss and jobs: ${registeredJobs.join(", ")}`
      );
    },
    async stop() {
      await boss.stop();
      console.info("[worker] stopped pg-boss worker runtime");
    }
  };
}
