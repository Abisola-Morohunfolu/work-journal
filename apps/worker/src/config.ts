const DEFAULT_WORKER_NAME = "work-journal-worker";
const DEFAULT_QUEUE_SCHEMA = "pgboss";

export interface WorkerRuntimeConfig {
  databaseUrl?: string;
  dryRun: boolean;
  queueSchema: string;
  workerName: string;
}

export function getWorkerRuntimeConfig(
  env: NodeJS.ProcessEnv = process.env
): WorkerRuntimeConfig {
  const databaseUrl = env.DATABASE_URL;

  return {
    ...(databaseUrl ? { databaseUrl } : {}),
    dryRun: !databaseUrl,
    queueSchema: env.PG_BOSS_SCHEMA ?? DEFAULT_QUEUE_SCHEMA,
    workerName: env.WORKER_NAME ?? DEFAULT_WORKER_NAME
  };
}

