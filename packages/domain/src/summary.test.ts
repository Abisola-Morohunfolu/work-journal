import { describe, expect, it } from "vitest";

import {
  generateSummaryInputSchema,
  regenerateSummaryInputSchema,
  updateSummaryInputSchema
} from "./summary";

describe("summary contracts", () => {
  it("accepts a valid summary generation request", () => {
    const parsed = generateSummaryInputSchema.parse({
      summaryType: "standup",
      periodStart: "2026-04-20",
      periodEnd: "2026-04-20",
      clusterIds: ["clu_123", "clu_124"]
    });

    expect(parsed.clusterIds).toHaveLength(2);
  });

  it("accepts partial summary regeneration input", () => {
    const parsed = regenerateSummaryInputSchema.parse({
      resetUserContent: true
    });

    expect(parsed?.resetUserContent).toBe(true);
  });

  it("rejects empty summary updates", () => {
    expect(() => updateSummaryInputSchema.parse({})).toThrowError(
      "Provide at least one editable summary field.",
    );
  });
});
