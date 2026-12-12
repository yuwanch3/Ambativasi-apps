import React from "react";
import { StyleProp, View, ViewStyle } from "react-native";

import { useInk } from "../../src/theme/useInk";

type Props = {
  total: number;
  current: number;
  height?: number;
  style?: StyleProp<ViewStyle>;
};

/** Bar segmen untuk soal: selesai = ink, sekarang = mark, sisanya putih bergaris. */
export function SegmentedBar({ total, current, height = 10, style }: Props) {
  const { palette } = useInk();
  return (
    <View style={[{ flexDirection: "row", gap: 4 }, style]}>
      {Array.from({ length: total }).map((_, i) => (
        <View
          key={i}
          style={{
            flex: 1,
            height,
            borderRadius: 999,
            borderWidth: 2,
            borderColor: palette.ink,
            backgroundColor: i < current ? palette.ink : i === current ? palette.mark : palette.white,
          }}
        />
      ))}
    </View>
  );
}
