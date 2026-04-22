import { describe, expect, it } from "vitest";

import { createWorkJournalTheme, workJournalLightTheme } from "./theme";

describe("createWorkJournalTheme", () => {
  it("preserves the base theme without overrides", () => {
    expect(workJournalLightTheme.colors.page).toBe("#fbf7ef");
    expect(workJournalLightTheme.layout.contentMaxWidth).toBe(960);
    expect(workJournalLightTheme.typography.scales.title.fontSize).toBe(28);
  });

  it("merges shallow and nested overrides", () => {
    const theme = createWorkJournalTheme({
      colors: {
        accent: "#123456"
      },
      shadows: {
        card: {
          shadowOpacity: 0.2
        }
      },
      typography: {
        scales: {
          title: {
            fontSize: 30
          }
        }
      }
    });

    expect(theme.colors.accent).toBe("#123456");
    expect(theme.colors.page).toBe(workJournalLightTheme.colors.page);
    expect(theme.shadows.card.shadowOpacity).toBe(0.2);
    expect(theme.typography.scales.title.fontSize).toBe(30);
    expect(theme.typography.scales.title.lineHeight).toBe(
      workJournalLightTheme.typography.scales.title.lineHeight
    );
  });
});

