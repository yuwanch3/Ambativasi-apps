import React from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Circle, Defs, Pattern, Rect } from "react-native-svg";

import { useInk } from "../../src/theme/useInk";

/** Latar kertas bertitik 16px. Selalu di belakang konten layar. */
export function DotGrid() {
  const { palette, dotGrid } = useInk();
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%">
        <Defs>
          <Pattern
            id="ink-dots"
            width={dotGrid}
            height={dotGrid}
            patternUnits="userSpaceOnUse"
          >
            <Circle
              cx={1.5}
              cy={1.5}
              r={1.2}
              fill={palette.ink}
              opacity={0.13}
            />
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#ink-dots)" />
      </Svg>
    </View>
  );
}
