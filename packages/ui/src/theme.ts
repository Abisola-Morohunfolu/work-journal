import {
  type ColorTokens,
  type LayoutTokens,
  colorTokens,
  type RadiusTokens,
  layoutTokens,
  radiusTokens,
  type ShadowTokens,
  shadowTokens,
  type SpacingTokens,
  spacingTokens,
  type TypographyTokens,
  typographyTokens
} from "./tokens";

export interface WorkJournalTheme {
  colors: ColorTokens;
  layout: LayoutTokens;
  radii: RadiusTokens;
  shadows: ShadowTokens;
  spacing: SpacingTokens;
  typography: TypographyTokens;
}

export interface WorkJournalThemeOverrides {
  colors?: Partial<WorkJournalTheme["colors"]>;
  layout?: Partial<WorkJournalTheme["layout"]>;
  radii?: Partial<WorkJournalTheme["radii"]>;
  shadows?: Partial<{
    [Key in keyof WorkJournalTheme["shadows"]]: Partial<WorkJournalTheme["shadows"][Key]>;
  }>;
  spacing?: Partial<WorkJournalTheme["spacing"]>;
  typography?: {
    families?: Partial<WorkJournalTheme["typography"]["families"]>;
    scales?: Partial<{
      [Key in keyof WorkJournalTheme["typography"]["scales"]]: Partial<
        WorkJournalTheme["typography"]["scales"][Key]
      >;
    }>;
  };
}

export const workJournalLightTheme: WorkJournalTheme = {
  colors: colorTokens,
  layout: layoutTokens,
  radii: radiusTokens,
  shadows: shadowTokens,
  spacing: spacingTokens,
  typography: typographyTokens
};

export function createWorkJournalTheme(
  overrides: WorkJournalThemeOverrides = {}
): WorkJournalTheme {
  return {
    colors: {
      ...colorTokens,
      ...overrides.colors
    },
    layout: {
      ...layoutTokens,
      ...overrides.layout
    },
    radii: {
      ...radiusTokens,
      ...overrides.radii
    },
    shadows: {
      card: {
        ...shadowTokens.card,
        ...overrides.shadows?.card
      },
      floating: {
        ...shadowTokens.floating,
        ...overrides.shadows?.floating
      }
    },
    spacing: {
      ...spacingTokens,
      ...overrides.spacing
    },
    typography: {
      families: {
        ...typographyTokens.families,
        ...overrides.typography?.families
      },
      scales: {
        body: {
          ...typographyTokens.scales.body,
          ...overrides.typography?.scales?.body
        },
        bodyStrong: {
          ...typographyTokens.scales.bodyStrong,
          ...overrides.typography?.scales?.bodyStrong
        },
        eyebrow: {
          ...typographyTokens.scales.eyebrow,
          ...overrides.typography?.scales?.eyebrow
        },
        label: {
          ...typographyTokens.scales.label,
          ...overrides.typography?.scales?.label
        },
        meta: {
          ...typographyTokens.scales.meta,
          ...overrides.typography?.scales?.meta
        },
        sectionTitle: {
          ...typographyTokens.scales.sectionTitle,
          ...overrides.typography?.scales?.sectionTitle
        },
        title: {
          ...typographyTokens.scales.title,
          ...overrides.typography?.scales?.title
        }
      }
    }
  };
}
