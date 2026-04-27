import { PgBoss } from "pg-boss";
import type { ConstructorOptions, SendOptions } from "pg-boss";
import type { ZodType } from "zod";

export const DEFAULT_QUEUE_SCHEMA = "pgboss";

export interface QueueJobContract<TPayload extends object> {
  name: string;
  options?: Pick<SendOptions, "retryBackoff" | "retryDelay" | "retryLimit">;
  schema: ZodType<TPayload>;
}

export interface QueueJobContext {
  jobId: string;
  jobName: string;
}

export interface QueueJobHandler<TPayload extends object>
  extends QueueJobContract<TPayload> {
  handler(payload: TPayload, context: QueueJobContext): Promise<void> | void;
}

export interface QueueClientConfig {
  databaseUrl: string;
  queueSchema?: string;
}

interface QueueMessageEnvelope<TPayload extends object> {
  data: TPayload;
  id: string;
  name: string;
}

export interface BossLike {
  on: (event: "error" | "warning", handler: (value: unknown) => void) => unknown;
  createQueue: (name: string) => Promise<void>;
  send: (
    name: string,
    data?: object | null,
    options?: Pick<SendOptions, "retryBackoff" | "retryDelay" | "retryLimit">
  ) => Promise<string | null>;
  start: () => Promise<unknown>;
  stop: () => Promise<void>;
  work: <TPayload extends object>(
    name: string,
    handler: (
      messages: Array<QueueMessageEnvelope<TPayload> | undefined>
    ) => Promise<void>
  ) => Promise<unknown>;
}

export type CreateBoss = (config: ConstructorOptions) => BossLike;

export interface QueueClient {
  on: (event: "error" | "warning", handler: (value: unknown) => void) => void;
  publish: <TPayload extends object>(
    job: QueueJobContract<TPayload>,
    payload: TPayload
  ) => Promise<string | null>;
  registerWorker: <TPayload extends object>(
    job: QueueJobHandler<TPayload>
  ) => Promise<void>;
  start: () => Promise<void>;
  stop: () => Promise<void>;
}

export function createQueueClient(
  config: QueueClientConfig,
  createBoss: CreateBoss = (bossConfig) => new PgBoss(bossConfig)
): QueueClient {
  const boss = createBoss({
    connectionString: config.databaseUrl,
    persistWarnings: true,
    schema: config.queueSchema ?? DEFAULT_QUEUE_SCHEMA
  });
  const ensuredQueues = new Set<string>();

  async function ensureQueue(name: string): Promise<void> {
    if (ensuredQueues.has(name)) {
      return;
    }

    await boss.createQueue(name);
    ensuredQueues.add(name);
  }

  return {
    on(event, handler) {
      boss.on(event, handler);
    },
    async publish(job, payload) {
      await ensureQueue(job.name);

      return boss.send(job.name, job.schema.parse(payload), job.options);
    },
    async registerWorker<TPayload extends object>(
      job: QueueJobHandler<TPayload>
    ) {
      await ensureQueue(job.name);

      await boss
        .work(job.name, async ([message]) => {
          const payload = job.schema.parse(message?.data);
          const context: QueueJobContext = {
            jobId: message?.id ?? "unknown",
            jobName: message?.name ?? job.name
          };

          await job.handler(payload, context);
        })
        .then(() => undefined);
    },
    start() {
      return boss.start().then(() => undefined);
    },
    stop() {
      return boss.stop();
    }
  };
}
