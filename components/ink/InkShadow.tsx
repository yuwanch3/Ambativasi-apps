import React from "react";
import { StyleProp, StyleSheet, View, ViewStyle } from "react-native";

import { useInk } from "../../src/theme/useInk";

type Props = {
  children: React.ReactNode;
  /** 3 untuk tombol utama, 2 untuk kontrol kecil. */
  offset?: number;
  radius?: number;
  color?: string;
  visible?: boolean;
  style?: StyleProp<ViewStyle>;
};

/**
 * Bayangan keras Tinta: blok warna ink digeser ke kanan-bawah, tanpa blur.
 * Android tidak punya elevation ber-offset tajam, jadi dipakai View alas.
 */
export function InkShadow({
  children,
  offset = 3,
  radius = 16,
  color,
  visible = true,
  style,
}: Props) {
  const { palette, isDark } = useInk();
  return (
    <View style={[styles.wrap, style]}>
      {visible ? (
        <View
          pointerEvents="none"
          style={[
            styles.shadow,
            {
              // Di mode gelap bayangan ivory akan menyilaukan; pakai abu redup.
              backgroundColor: color ?? (isDark ? palette.sand : palette.ink),
              borderRadius: radius,
              left: offset,
              top: offset,
            },
          ]}
        />
      ) : null}
      <View style={{ borderRadius: radius }}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: "relative" },
  shadow: {
    position: "absolute",
    right: 0,
    bottom: 0,
  },
});
