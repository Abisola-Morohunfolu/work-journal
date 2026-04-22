export type PrimitiveDirection = "column" | "row";
export type PrimitiveAlignItems = "center" | "flex-end" | "flex-start" | "stretch";
export type PrimitiveAlignSelf = "auto" | PrimitiveAlignItems;
export type PrimitiveJustifyContent =
  | "center"
  | "flex-end"
  | "flex-start"
  | "space-between"
  | "space-evenly"
  | "space-around";
export type PrimitiveFlexWrap = "nowrap" | "wrap";
export type PrimitiveOverflow = "hidden" | "visible";
export type PrimitiveTextAlign = "center" | "left" | "right";
export type PrimitiveTextTransform = "none" | "uppercase";
export type PrimitiveFontWeight = "400" | "500" | "600" | "700" | "800";
export type PrimitiveDimensionValue = "100%" | "auto" | number;

export interface PrimitiveViewStyle {
  alignItems?: PrimitiveAlignItems;
  alignSelf?: PrimitiveAlignSelf;
  backgroundColor?: string;
  borderBottomColor?: string;
  borderBottomWidth?: number;
  borderColor?: string;
  borderLeftColor?: string;
  borderLeftWidth?: number;
  borderRadius?: number;
  borderRightColor?: string;
  borderRightWidth?: number;
  borderTopColor?: string;
  borderTopWidth?: number;
  borderWidth?: number;
  columnGap?: number;
  display?: "flex";
  flex?: number;
  flexDirection?: PrimitiveDirection;
  flexWrap?: PrimitiveFlexWrap;
  gap?: number;
  justifyContent?: PrimitiveJustifyContent;
  marginBottom?: number;
  marginTop?: number;
  maxWidth?: PrimitiveDimensionValue;
  minHeight?: number;
  opacity?: number;
  overflow?: PrimitiveOverflow;
  padding?: number;
  paddingBottom?: number;
  paddingHorizontal?: number;
  paddingLeft?: number;
  paddingRight?: number;
  paddingTop?: number;
  paddingVertical?: number;
  rowGap?: number;
  shadowColor?: string;
  shadowOffsetX?: number;
  shadowOffsetY?: number;
  shadowOpacity?: number;
  shadowRadius?: number;
  width?: PrimitiveDimensionValue;
}

export interface PrimitiveTextStyle {
  color?: string;
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: PrimitiveFontWeight;
  letterSpacing?: number;
  lineHeight?: number;
  opacity?: number;
  textAlign?: PrimitiveTextAlign;
  textTransform?: PrimitiveTextTransform;
}

