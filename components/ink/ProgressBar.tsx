import React from "react";
import { StyleProp, View, ViewStyle } from "react-native";

import { useInk } from "../../src/theme/useInk";

type Props = {
  value: number;
  height?: number;
  trackColor?: string;
  fillColor?: string;
  style?: StyleProp<ViewStyle>;
};

export function ProgressBar({
  value,
  height = 8,
  trackColor,
  fillColor,
  style,
}: Props) {
  const { palette } = useInk();
  const pct = Math.max(0, Math.min(100, value));
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(pct) }}
      style={[
        {
          height,
          borderRadius: 999,
          backgroundColor: trackColor ?? palette.sand,
          overflow: "hidden",
          borderWidth: 1,
          borderColor: trackColor ? "transparent" : palette.ink,
        },
        style,
      ]}
    >
      <View
        style={{
          width: `${pct}%`,
          height: "100%",
          backgroundColor: fillColor ?? palette.mark,
        }}
      />
    </View>
  );
}
