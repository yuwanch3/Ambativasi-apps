import React from "react";
import { StyleProp, StyleSheet, View, ViewStyle } from "react-native";
import Svg, { Circle } from "react-native-svg";

import { useInk } from "../../src/theme/useInk";

type Props = {
  size: number;
  strokeWidth: number;
  value: number;
  max?: number;
  color?: string;
  trackColor?: string;
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  rounded?: boolean;
};

/** Cincin progres mulai dari atas (rotasi -90), ujung bulat. */
export function RingProgress({
  size,
  strokeWidth,
  value,
  max = 100,
  color,
  trackColor,
  children,
  style,
  rounded = true,
}: Props) {
  const { palette } = useInk();
  const r = (size - strokeWidth) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(1, max > 0 ? value / max : 0));

  return (
    <View style={[{ width: size, height: size }, style]}>
      <Svg width={size} height={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={trackColor ?? palette.sand}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color ?? palette.vermilion}
          strokeWidth={strokeWidth}
          fill="none"
          strokeLinecap={rounded ? "round" : "butt"}
          strokeDasharray={`${c} ${c}`}
          strokeDashoffset={c * (1 - pct)}
          rotation={-90}
          origin={`${size / 2}, ${size / 2}`}
        />
      </Svg>
      {children ? <View style={StyleSheet.absoluteFill} pointerEvents="none">{children}</View> : null}
    </View>
  );
}
