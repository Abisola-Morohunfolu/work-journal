import { describe, expect, it } from "vitest";

import {
  createClusterDetailRoute,
  createSummariesRoute,
  knownCoreRoutes,
  resolveSummaryRouteType,
  todayRouteHref
} from "./core-routes";

describe("core routes", () => {
  it("creates the cluster detail route", () => {
    expect(createClusterDetailRoute("auth-redirect-bug")).toBe(
      "/clusters/auth-redirect-bug"
    );
  });

  it("creates summary routes for each supported type", () => {
    expect(createSummariesRoute()).toBe("/summaries?type=daily");
    expect(createSummariesRoute("standup")).toBe("/summaries?type=standup");
    expect(createSummariesRoute("weekly")).toBe("/summaries?type=weekly");
  });

  it("resolves unsupported summary route params to the daily placeholder", () => {
    expect(resolveSummaryRouteType(undefined)).toBe("daily");
    expect(resolveSummaryRouteType("daily")).toBe("daily");
    expect(resolveSummaryRouteType("standup")).toBe("standup");
    expect(resolveSummaryRouteType("weekly")).toBe("weekly");
    expect(resolveSummaryRouteType("unexpected")).toBe("daily");
  });

  it("tracks the known core routes for the signed-in shell", () => {
    expect(knownCoreRoutes).toEqual([
      todayRouteHref,
      "/clusters/[clusterId]",
      "/summaries?type=daily|standup|weekly"
    ]);
  });
});
