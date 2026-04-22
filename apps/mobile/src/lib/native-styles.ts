import type { PrimitiveTextStyle, PrimitiveViewStyle } from "@work-journal/ui";
import type { TextStyle, ViewStyle } from "react-native";

export function toViewStyle(style: PrimitiveViewStyle): ViewStyle {
  const { shadowOffsetX, shadowOffsetY, ...rest } = style;

  return {
    ...rest,
    ...(shadowOffsetX !== undefined || shadowOffsetY !== undefined
      ? {
          shadowOffset: {
            width: shadowOffsetX ?? 0,
            height: shadowOffsetY ?? 0
          }
        }
      : {})
  };
}

export function toTextStyle(style: PrimitiveTextStyle): TextStyle {
  return style;
}
