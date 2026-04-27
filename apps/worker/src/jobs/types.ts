import type { QueueJobHandler } from "@work-journal/queue";

export interface WorkerJobDefinition<TPayload extends object = object>
  extends QueueJobHandler<TPayload> {
  description: string;
}
