type WorkerLogLevel = "error" | "info" | "warn";

export interface WorkerLogFields {
  [key: string]: unknown;
}

export function serializeWorkerError(error: unknown): Record<string, unknown> {
  if (error instanceof Error) {
    return {
      message: error.message,
      name: error.name,
      stack: error.stack
    };
  }

  return {
    value: error
  };
}

export function logWorkerEvent(
  level: WorkerLogLevel,
  event: string,
  fields: WorkerLogFields = {}
): void {
  const entry = JSON.stringify({
    ...fields,
    event,
    service: "worker",
    timestamp: new Date().toISOString()
  });

  if (level === "error") {
    console.error(entry);
    return;
  }

  if (level === "warn") {
    console.warn(entry);
    return;
  }

  console.info(entry);
}
