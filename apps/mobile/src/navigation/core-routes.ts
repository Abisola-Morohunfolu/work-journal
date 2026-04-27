import type { SummaryType } from "../fixtures/journal";

export const todayRouteHref = "/" as const;

export const summaryRouteTypes: SummaryType[] = ["daily", "standup", "weekly"];

export function createClusterDetailRoute(clusterId: string): string {
  return `/clusters/${clusterId}`;
}

export function createSummariesRoute(type: SummaryType = "daily"): string {
  return `/summaries?type=${type}`;
}

export function resolveSummaryRouteType(
  value: string | string[] | undefined
): SummaryType {
  if (value === "standup" || value === "weekly") {
    return value;
  }

  return "daily";
}

export const knownCoreRoutes = [
  todayRouteHref,
  "/clusters/[clusterId]",
  "/summaries?type=daily|standup|weekly"
] as const;
