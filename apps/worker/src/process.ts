import { getWorkerRuntimeConfig } from "./config";
import { defaultWorkerJobs } from "./jobs/sample-job";
import { createWorkerRuntime, type WorkerRuntime } from "./runtime";

export interface WorkerProcessHandle {
  runtime: WorkerRuntime;
  stop: () => Promise<void>;
}

export async function startWorkerProcess(
  env: NodeJS.ProcessEnv = process.env
): Promise<WorkerProcessHandle> {
  const config = getWorkerRuntimeConfig(env);
  const runtime = createWorkerRuntime(config, defaultWorkerJobs);
  const keepAliveInterval = config.dryRun
    ? setInterval(() => undefined, 60_000)
    : undefined;

  await runtime.start();

  return {
    runtime,
    async stop() {
      if (keepAliveInterval) {
        clearInterval(keepAliveInterval);
      }

      await runtime.stop();
    }
  };
}

