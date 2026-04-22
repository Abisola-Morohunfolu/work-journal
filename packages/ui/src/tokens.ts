import type {
  PrimitiveFontWeight,
  PrimitiveTextStyle
} from "./style-types";

export interface TypographyScaleToken extends PrimitiveTextStyle {
  fontWeight: PrimitiveFontWeight;
}

export interface ColorTokens {
  accent: string;
  accentInk: string;
  accentSoft: string;
  accentStrong: string;
  border: string;
  borderStrong: string;
  danger: string;
  dangerSoft: string;
  info: string;
  infoSoft: string;
  ink: string;
  inkMuted: string;
  page: string;
  success: string;
  successSoft: string;
  surface: string;
  surfaceMuted: string;
  warning: string;
  warningSoft: string;
}

export interface SpacingTokens {
  "2xl": number;
  "3xl": number;
  "4xl": number;
  lg: number;
  md: number;
  sm: number;
  xl: number;
  xs: number;
}

export interface RadiusTokens {
  lg: number;
  md: number;
  round: number;
  sm: number;
  xl: number;
}

export interface LayoutTokens {
  buttonMinHeight: number;
  chipMinHeight: number;
  contentMaxWidth: number;
  touchTargetMinHeight: number;
}

export interface ShadowStyleToken {
  shadowColor: string;
  shadowOffsetX: number;
  shadowOffsetY: number;
  shadowOpacity: number;
  shadowRadius: number;
}

export interface ShadowTokens {
  card: ShadowStyleToken;
  floating: ShadowStyleToken;
}

export interface TypographyTokens {
  families: {
    display: string;
    sans: string;
  };
  scales: {
    body: TypographyScaleToken;
    bodyStrong: TypographyScaleToken;
    eyebrow: TypographyScaleToken;
    label: TypographyScaleToken;
    meta: TypographyScaleToken;
    sectionTitle: TypographyScaleToken;
    title: TypographyScaleToken;
  };
}

export const colorTokens = {
  accent: "#0f6d63",
  accentInk: "#f5fcfa",
  accentSoft: "#d7ece7",
  accentStrong: "#0b574f",
  border: "#dccfb9",
  borderStrong: "#a89473",
  danger: "#ae2f24",
  dangerSoft: "#f5dfdb",
  info: "#1f5ea8",
  infoSoft: "#dbe8f8",
  ink: "#1d1a16",
  inkMuted: "#5f5648",
  page: "#fbf7ef",
  success: "#2f7d4a",
  successSoft: "#deefe3",
  surface: "#fffdf8",
  surfaceMuted: "#f2ebde",
  warning: "#b26a00",
  warningSoft: "#f6e7c7"
} as const satisfies ColorTokens;

export const spacingTokens = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  "2xl": 24,
  "3xl": 32,
  "4xl": 40
} as const satisfies SpacingTokens;

export const radiusTokens = {
  sm: 8,
  md: 12,
  lg: 18,
  xl: 24,
  round: 999
} as const satisfies RadiusTokens;

export const layoutTokens = {
  buttonMinHeight: 48,
  chipMinHeight: 28,
  contentMaxWidth: 960,
  touchTargetMinHeight: 44
} as const satisfies LayoutTokens;

export const shadowTokens = {
  card: {
    shadowColor: "#1d1a16",
    shadowOffsetX: 0,
    shadowOffsetY: 8,
    shadowOpacity: 0.08,
    shadowRadius: 18
  },
  floating: {
    shadowColor: "#1d1a16",
    shadowOffsetX: 0,
    shadowOffsetY: 12,
    shadowOpacity: 0.12,
    shadowRadius: 24
  }
} as const satisfies ShadowTokens;

export const typographyTokens = {
  families: {
    display: "System",
    sans: "System"
  },
  scales: {
    body: {
      fontFamily: "System",
      fontSize: 15,
      fontWeight: "400",
      lineHeight: 22
    },
    bodyStrong: {
      fontFamily: "System",
      fontSize: 15,
      fontWeight: "600",
      lineHeight: 22
    },
    eyebrow: {
      fontFamily: "System",
      fontSize: 12,
      fontWeight: "700",
      letterSpacing: 1.2,
      lineHeight: 16,
      textTransform: "uppercase"
    },
    label: {
      fontFamily: "System",
      fontSize: 13,
      fontWeight: "600",
      lineHeight: 18
    },
    meta: {
      fontFamily: "System",
      fontSize: 12,
      fontWeight: "500",
      lineHeight: 16
    },
    sectionTitle: {
      fontFamily: "System",
      fontSize: 18,
      fontWeight: "700",
      lineHeight: 24
    },
    title: {
      fontFamily: "System",
      fontSize: 28,
      fontWeight: "700",
      lineHeight: 34
    }
  }
} as const satisfies TypographyTokens;

export type ColorTokenName = keyof typeof colorTokens;
export type LayoutTokenName = keyof typeof layoutTokens;
export type RadiusTokenName = keyof typeof radiusTokens;
export type ShadowTokenName = keyof typeof shadowTokens;
export type SpacingTokenName = keyof typeof spacingTokens;
export type TypographyScaleName = keyof typeof typographyTokens.scales;
