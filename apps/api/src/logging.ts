import type { FastifyServerOptions } from "fastify";

type ApiLogLevel = "error" | "info" | "warn";

export interface ApiLogFields {
  [key: string]: unknown;
}

export function createApiFastifyLoggerOptions(
  enabled: boolean
): Exclude<FastifyServerOptions["logger"], undefined> {
  if (!enabled) {
    return false;
  }

  return {
    base: {
      service: "api"
    },
    redact: ["req.headers.authorization"]
  };
}

export function serializeApiError(error: unknown): Record<string, unknown> {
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

export function logApiEvent(
  level: ApiLogLevel,
  event: string,
  fields: ApiLogFields = {}
): void {
  const entry = JSON.stringify({
    ...fields,
    event,
    service: "api",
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
