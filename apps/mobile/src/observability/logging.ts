type ClientLogLevel = "error" | "info" | "warn";

export interface ClientLogFields {
  [key: string]: unknown;
}

export function serializeClientError(error: unknown): Record<string, unknown> {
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

export function formatClientErrorMessage(
  error: unknown,
  fallback: string
): string {
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }

  return fallback;
}

export function logClientEvent(
  level: ClientLogLevel,
  event: string,
  fields: ClientLogFields = {}
): void {
  const entry = JSON.stringify({
    ...fields,
    event,
    service: "client",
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
