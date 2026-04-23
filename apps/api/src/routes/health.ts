export interface HealthSnapshot {
  service: "api";
  status: "ok";
  timestamp: string;
}

export function getHealthSnapshot(
  now: () => Date = () => new Date()
): HealthSnapshot {
  return {
    service: "api",
    status: "ok",
    timestamp: now().toISOString()
  };
}

