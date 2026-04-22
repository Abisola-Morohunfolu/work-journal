import type {
  PrimitiveAlignItems,
  PrimitiveDirection,
  PrimitiveJustifyContent,
  PrimitiveTextStyle,
  PrimitiveViewStyle
} from "./style-types";
import { workJournalLightTheme, type WorkJournalTheme } from "./theme";
import type { RadiusTokenName, SpacingTokenName } from "./tokens";

export type SurfaceTone = "accent" | "danger" | "default" | "muted";
export type ButtonVariant = "ghost" | "primary" | "secondary";
export type ChipTone = "accent" | "danger" | "neutral" | "success" | "warning";

export interface StackPrimitiveOptions {
  alignItems?: PrimitiveAlignItems;
  direction?: PrimitiveDirection;
  justifyContent?: PrimitiveJustifyContent;
  space?: SpacingTokenName | number;
}

export interface SurfacePrimitiveOptions {
  tone?: SurfaceTone;
}

export interface ScreenPrimitiveStyles {
  actionRow: PrimitiveViewStyle;
  container: PrimitiveViewStyle;
  content: PrimitiveViewStyle;
  eyebrow: PrimitiveTextStyle;
  header: PrimitiveViewStyle;
  subtitle: PrimitiveTextStyle;
  title: PrimitiveTextStyle;
}

export interface SurfacePrimitiveStyles {
  body: PrimitiveTextStyle;
  container: PrimitiveViewStyle;
  meta: PrimitiveTextStyle;
  title: PrimitiveTextStyle;
}

export interface ButtonPrimitiveStyles {
  container: PrimitiveViewStyle;
  label: PrimitiveTextStyle;
}

export interface ChipPrimitiveStyles {
  container: PrimitiveViewStyle;
  label: PrimitiveTextStyle;
}

export interface SectionHeaderPrimitiveStyles {
  body: PrimitiveTextStyle;
  container: PrimitiveViewStyle;
  eyebrow: PrimitiveTextStyle;
  title: PrimitiveTextStyle;
}

export interface ListRowPrimitiveStyles {
  body: PrimitiveTextStyle;
  container: PrimitiveViewStyle;
  content: PrimitiveViewStyle;
  meta: PrimitiveTextStyle;
  title: PrimitiveTextStyle;
}

export interface SegmentedControlPrimitiveStyles {
  container: PrimitiveViewStyle;
  optionActive: PrimitiveViewStyle;
  optionIdle: PrimitiveViewStyle;
  optionLabel: PrimitiveTextStyle;
  optionLabelActive: PrimitiveTextStyle;
}

function resolveSpace(
  theme: WorkJournalTheme,
  space: SpacingTokenName | number | undefined,
  fallback: number
): number {
  if (typeof space === "number") {
    return space;
  }

  return space ? theme.spacing[space] : fallback;
}

function resolveRadius(
  theme: WorkJournalTheme,
  radius: RadiusTokenName | number | undefined,
  fallback: number
): number {
  if (typeof radius === "number") {
    return radius;
  }

  return radius ? theme.radii[radius] : fallback;
}

export function createStackPrimitive(
  theme: WorkJournalTheme = workJournalLightTheme,
  options: StackPrimitiveOptions = {}
): PrimitiveViewStyle {
  return {
    display: "flex",
    flexDirection: options.direction ?? "column",
    gap: resolveSpace(theme, options.space, theme.spacing.lg),
    ...(options.alignItems ? { alignItems: options.alignItems } : {}),
    ...(options.justifyContent ? { justifyContent: options.justifyContent } : {})
  };
}

export function createScreenPrimitive(
  theme: WorkJournalTheme = workJournalLightTheme
): ScreenPrimitiveStyles {
  return {
    actionRow: {
      display: "flex",
      flexDirection: "row",
      flexWrap: "wrap",
      gap: theme.spacing.sm
    },
    container: {
      backgroundColor: theme.colors.page,
      flex: 1,
      paddingHorizontal: theme.spacing.lg,
      paddingTop: theme.spacing["3xl"],
      paddingBottom: theme.spacing["4xl"]
    },
    content: {
      alignSelf: "center",
      display: "flex",
      gap: theme.spacing["2xl"],
      maxWidth: theme.layout.contentMaxWidth,
      width: "100%"
    },
    eyebrow: {
      ...theme.typography.scales.eyebrow,
      color: theme.colors.accentStrong
    },
    header: {
      display: "flex",
      gap: theme.spacing.sm
    },
    subtitle: {
      ...theme.typography.scales.body,
      color: theme.colors.inkMuted
    },
    title: {
      ...theme.typography.scales.title,
      color: theme.colors.ink
    }
  };
}

export function createSurfacePrimitive(
  theme: WorkJournalTheme = workJournalLightTheme,
  options: SurfacePrimitiveOptions = {}
): SurfacePrimitiveStyles {
  const tone = options.tone ?? "default";
  const toneMap: Record<SurfaceTone, Pick<PrimitiveViewStyle, "backgroundColor" | "borderColor">> =
    {
      accent: {
        backgroundColor: theme.colors.accentSoft,
        borderColor: theme.colors.accent
      },
      danger: {
        backgroundColor: theme.colors.dangerSoft,
        borderColor: theme.colors.danger
      },
      default: {
        backgroundColor: theme.colors.surface,
        borderColor: theme.colors.border
      },
      muted: {
        backgroundColor: theme.colors.surfaceMuted,
        borderColor: theme.colors.border
      }
    };

  return {
    body: {
      ...theme.typography.scales.body,
      color: theme.colors.inkMuted
    },
    container: {
      ...toneMap[tone],
      ...theme.shadows.card,
      borderRadius: theme.radii.lg,
      borderWidth: 1,
      display: "flex",
      gap: theme.spacing.md,
      overflow: "hidden",
      padding: theme.spacing.xl
    },
    meta: {
      ...theme.typography.scales.meta,
      color: theme.colors.inkMuted
    },
    title: {
      ...theme.typography.scales.sectionTitle,
      color: theme.colors.ink
    }
  };
}

export function createButtonPrimitive(
  theme: WorkJournalTheme = workJournalLightTheme,
  variant: ButtonVariant = "secondary"
): ButtonPrimitiveStyles {
  const toneMap: Record<ButtonVariant, { container: PrimitiveViewStyle; label: PrimitiveTextStyle }> =
    {
      ghost: {
        container: {
          backgroundColor: theme.colors.page,
          borderColor: theme.colors.border,
          borderWidth: 1
        },
        label: {
          color: theme.colors.inkMuted
        }
      },
      primary: {
        container: {
          backgroundColor: theme.colors.accent,
          borderColor: theme.colors.accentStrong,
          borderWidth: 1
        },
        label: {
          color: theme.colors.accentInk
        }
      },
      secondary: {
        container: {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.borderStrong,
          borderWidth: 1
        },
        label: {
          color: theme.colors.ink
        }
      }
    };

  return {
    container: {
      ...toneMap[variant].container,
      alignItems: "center",
      borderRadius: theme.radii.round,
      display: "flex",
      justifyContent: "center",
      minHeight: theme.layout.buttonMinHeight,
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.md
    },
    label: {
      ...theme.typography.scales.label,
      ...toneMap[variant].label
    }
  };
}

export function createChipPrimitive(
  theme: WorkJournalTheme = workJournalLightTheme,
  tone: ChipTone = "neutral"
): ChipPrimitiveStyles {
  const toneMap: Record<ChipTone, { backgroundColor: string; borderColor: string; color: string }> =
    {
      accent: {
        backgroundColor: theme.colors.accentSoft,
        borderColor: theme.colors.accent,
        color: theme.colors.accentStrong
      },
      danger: {
        backgroundColor: theme.colors.dangerSoft,
        borderColor: theme.colors.danger,
        color: theme.colors.danger
      },
      neutral: {
        backgroundColor: theme.colors.surfaceMuted,
        borderColor: theme.colors.border,
        color: theme.colors.inkMuted
      },
      success: {
        backgroundColor: theme.colors.successSoft,
        borderColor: theme.colors.success,
        color: theme.colors.success
      },
      warning: {
        backgroundColor: theme.colors.warningSoft,
        borderColor: theme.colors.warning,
        color: theme.colors.warning
      }
    };

  return {
    container: {
      alignItems: "center",
      backgroundColor: toneMap[tone].backgroundColor,
      borderColor: toneMap[tone].borderColor,
      borderRadius: theme.radii.round,
      borderWidth: 1,
      display: "flex",
      justifyContent: "center",
      minHeight: theme.layout.chipMinHeight,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.xs
    },
    label: {
      ...theme.typography.scales.meta,
      color: toneMap[tone].color
    }
  };
}

export function createSectionHeaderPrimitive(
  theme: WorkJournalTheme = workJournalLightTheme
): SectionHeaderPrimitiveStyles {
  return {
    body: {
      ...theme.typography.scales.body,
      color: theme.colors.inkMuted
    },
    container: {
      display: "flex",
      gap: theme.spacing.xs
    },
    eyebrow: {
      ...theme.typography.scales.eyebrow,
      color: theme.colors.accentStrong
    },
    title: {
      ...theme.typography.scales.sectionTitle,
      color: theme.colors.ink
    }
  };
}

export function createListRowPrimitive(
  theme: WorkJournalTheme = workJournalLightTheme
): ListRowPrimitiveStyles {
  return {
    body: {
      ...theme.typography.scales.body,
      color: theme.colors.inkMuted
    },
    container: {
      alignItems: "flex-start",
      borderBottomColor: theme.colors.border,
      borderBottomWidth: 1,
      columnGap: theme.spacing.md,
      display: "flex",
      flexDirection: "row",
      justifyContent: "space-between",
      paddingVertical: theme.spacing.md
    },
    content: {
      display: "flex",
      flex: 1,
      gap: theme.spacing.xs
    },
    meta: {
      ...theme.typography.scales.meta,
      color: theme.colors.inkMuted
    },
    title: {
      ...theme.typography.scales.label,
      color: theme.colors.ink
    }
  };
}

export function createSegmentedControlPrimitive(
  theme: WorkJournalTheme = workJournalLightTheme
): SegmentedControlPrimitiveStyles {
  const optionBase: PrimitiveViewStyle = {
    alignItems: "center",
    borderRadius: resolveRadius(theme, "round", theme.radii.round),
    display: "flex",
    justifyContent: "center",
    minHeight: theme.layout.touchTargetMinHeight,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm
  };

  return {
    container: {
      backgroundColor: theme.colors.surfaceMuted,
      borderColor: theme.colors.border,
      borderRadius: theme.radii.round,
      borderWidth: 1,
      display: "flex",
      flexDirection: "row",
      gap: theme.spacing.xs,
      padding: theme.spacing.xs
    },
    optionActive: {
      ...optionBase,
      backgroundColor: theme.colors.surface,
      ...theme.shadows.card
    },
    optionIdle: {
      ...optionBase
    },
    optionLabel: {
      ...theme.typography.scales.label,
      color: theme.colors.inkMuted
    },
    optionLabelActive: {
      ...theme.typography.scales.label,
      color: theme.colors.ink
    }
  };
}
