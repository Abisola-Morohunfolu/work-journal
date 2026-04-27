export type ApiHealthStatus = "error" | "ok";

export interface ApiHealthCheckSnapshot {
  detail: string;
  status: ApiHealthStatus;
}

export interface ApiHealthSnapshot {
  checks?: {
    database: ApiHealthCheckSnapshot;
    queue: ApiHealthCheckSnapshot;
  };
  kind: "live" | "ready";
  service: "api";
  status: ApiHealthStatus;
  timestamp: string;
}

export interface ApiHealthService {
  getLivenessSnapshot: () => ApiHealthSnapshot;
  getReadinessSnapshot: () => Promise<ApiHealthSnapshot>;
}

export interface CreateApiHealthServiceOptions {
  checkDatabase?: () => Promise<void>;
  getQueueCheck?: () => ApiHealthCheckSnapshot;
  now?: () => Date;
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }

  return "Unknown error";
}

export function createApiHealthService(
  options: CreateApiHealthServiceOptions = {}
): ApiHealthService {
  const now = options.now ?? (() => new Date());

  return {
    getLivenessSnapshot() {
      return {
        kind: "live",
        service: "api",
        status: "ok",
        timestamp: now().toISOString()
      };
    },
    async getReadinessSnapshot() {
      let database: ApiHealthCheckSnapshot;

      try {
        await options.checkDatabase?.();
        database = {
          detail: "database reachable",
          status: "ok"
        };
      } catch (error) {
        database = {
          detail: getErrorMessage(error),
          status: "error"
        };
      }

      const queue = options.getQueueCheck?.() ?? {
        detail: "queue client started",
        status: "ok"
      };

      return {
        checks: {
          database,
          queue
        },
        kind: "ready",
        service: "api",
        status:
          database.status === "ok" && queue.status === "ok" ? "ok" : "error",
        timestamp: now().toISOString()
      };
    }
  };
}
