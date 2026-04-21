import { describe, expect, it } from "vitest";

import {
  clusterListResponseSchema,
  splitClusterInputSchema,
  updateClusterInputSchema
} from "./cluster";

describe("cluster contracts", () => {
  it("accepts the today view cluster list shape", () => {
    const parsed = clusterListResponseSchema.parse({
      items: [
        {
          id: "clu_123",
          localDate: "2026-04-20",
          status: "proposed",
          title: "Fixed auth redirect bug",
          summary: "Worked on ENG-123 and pushed code updates.",
          titleGenerated: "Fixed auth redirect bug",
          titleUser: null,
          summaryGenerated: "Worked on ENG-123 and pushed code updates.",
          summaryUser: null,
          groupingConfidence: 0.87,
          eventCount: 5,
          sourceCount: 2,
          tags: ["bugfix"],
          pinned: true
        }
      ]
    });

    expect(parsed.items).toHaveLength(1);
  });

  it("allows clearing user-authored cluster text", () => {
    const parsed = updateClusterInputSchema.parse({
      titleUser: null,
      summaryUser: "Clarified the work for standup."
    });

    expect(parsed.titleUser).toBeNull();
    expect(parsed.summaryUser).toBe("Clarified the work for standup.");
  });

  it("requires at least one event when splitting a cluster", () => {
    expect(() => splitClusterInputSchema.parse({ eventIds: [] })).toThrow();
  });
});
