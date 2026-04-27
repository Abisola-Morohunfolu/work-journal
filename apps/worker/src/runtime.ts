import { createQueueClient } from "@work-journal/queue";

import type { WorkerRuntimeConfig } from "./config";
import type { WorkerJobDefinition } from "./jobs";
import { logWorkerEvent, serializeWorkerError } from "./logging";

export interface WorkerRuntime {
  mode: "dry-run" | "pg-boss";
  registeredJobs: string[];
  start: () => Promise<void>;
  stop: () => Promise<void>;
}

function instrumentJob<TPayload extends object>(
  job: WorkerJobDefinition<TPayload>,
  workerName: string
): WorkerJobDefinition<TPayload> {
  return {
    ...job,
    async handler(payload, context) {
      const startedAt = Date.now();

      logWorkerEvent("info", "worker.job.started", {
        jobId: context.jobId,
        jobName: context.jobName,
        payload,
        workerName
      });

      try {
        await job.handler(payload, context);

        logWorkerEvent("info", "worker.job.succeeded", {
          durationMs: Date.now() - startedAt,
          jobId: context.jobId,
          jobName: context.jobName,
          workerName
        });
      } catch (error) {
        logWorkerEvent("error", "worker.job.failed", {
          durationMs: Date.now() - startedAt,
          error: serializeWorkerError(error),
          jobId: context.jobId,
          jobName: context.jobName,
          workerName
        });

        throw error;
      }
    }
  };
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
        logWorkerEvent("info", "worker.runtime.started", {
          mode: "dry-run",
          registeredJobs,
          workerName: config.workerName
        });

        return Promise.resolve();
      },
      stop() {
        logWorkerEvent("info", "worker.runtime.stopped", {
          mode: "dry-run",
          workerName: config.workerName
        });

        return Promise.resolve();
      }
    };
  }

  const queue = createQueueClient({
    databaseUrl: config.databaseUrl,
    queueSchema: config.queueSchema
  });

  queue.on("error", (error: unknown) => {
    logWorkerEvent("error", "worker.queue.error", {
      error: serializeWorkerError(error),
      workerName: config.workerName
    });
  });

  queue.on("warning", (warning: unknown) => {
    logWorkerEvent("warn", "worker.queue.warning", {
      warning,
      workerName: config.workerName
    });
  });

  return {
    mode: "pg-boss",
    registeredJobs,
    async start() {
      await queue.start();

      for (const job of jobs) {
        await queue.registerWorker(instrumentJob(job, config.workerName));

        logWorkerEvent("info", "worker.job.registered", {
          description: job.description,
          jobName: job.name,
          workerName: config.workerName
        });
      }

      logWorkerEvent("info", "worker.runtime.started", {
        mode: "pg-boss",
        registeredJobs,
        workerName: config.workerName
      });
    },
    async stop() {
      await queue.stop();
      logWorkerEvent("info", "worker.runtime.stopped", {
        mode: "pg-boss",
        workerName: config.workerName
      });
    }
  };
}
