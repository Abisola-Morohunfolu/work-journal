import { describe, expect, it } from "vitest";

import {
  createButtonPrimitive,
  createChipPrimitive,
  createScreenPrimitive,
  createSegmentedControlPrimitive,
  createStackPrimitive,
  createSurfacePrimitive
} from "./primitives";
import { workJournalLightTheme } from "./theme";

describe("ui primitives", () => {
  it("creates a screen shell with bounded content width", () => {
    const primitive = createScreenPrimitive();

    expect(primitive.container.backgroundColor).toBe(workJournalLightTheme.colors.page);
    expect(primitive.content.maxWidth).toBe(workJournalLightTheme.layout.contentMaxWidth);
    expect(primitive.actionRow.flexWrap).toBe("wrap");
  });

  it("resolves stack spacing from theme tokens", () => {
    const stack = createStackPrimitive(undefined, {
      direction: "row",
      space: "xl"
    });

    expect(stack.flexDirection).toBe("row");
    expect(stack.gap).toBe(workJournalLightTheme.spacing.xl);
  });

  it("creates elevated surface cards by tone", () => {
    const accentCard = createSurfacePrimitive(undefined, {
      tone: "accent"
    });

    expect(accentCard.container.backgroundColor).toBe(workJournalLightTheme.colors.accentSoft);
    expect(accentCard.container.borderColor).toBe(workJournalLightTheme.colors.accent);
    expect(accentCard.container.shadowOpacity).toBe(workJournalLightTheme.shadows.card.shadowOpacity);
  });

  it("creates button variants with distinct semantics", () => {
    const primary = createButtonPrimitive(undefined, "primary");
    const secondary = createButtonPrimitive(undefined, "secondary");

    expect(primary.container.backgroundColor).toBe(workJournalLightTheme.colors.accent);
    expect(primary.label.color).toBe(workJournalLightTheme.colors.accentInk);
    expect(secondary.container.borderColor).toBe(workJournalLightTheme.colors.borderStrong);
  });

  it("creates chips with tone-specific labels", () => {
    const warningChip = createChipPrimitive(undefined, "warning");

    expect(warningChip.container.backgroundColor).toBe(workJournalLightTheme.colors.warningSoft);
    expect(warningChip.label.color).toBe(workJournalLightTheme.colors.warning);
  });

  it("creates a segmented control for summary tabs", () => {
    const control = createSegmentedControlPrimitive();

    expect(control.container.borderRadius).toBe(workJournalLightTheme.radii.round);
    expect(control.optionActive.backgroundColor).toBe(workJournalLightTheme.colors.surface);
    expect(control.optionLabelActive.color).toBe(workJournalLightTheme.colors.ink);
  });
});

