import React from "react";
import { Image, StyleProp, View, ViewStyle } from "react-native";

import { useInk } from "../../src/theme/useInk";

type Props = {
  size?: number;
  style?: StyleProp<ViewStyle>;
};

/** Maskot Amba. Aset siluet yang sudah ada di repo. */
export function Mascot({ size = 48, style }: Props) {
  const { palette } = useInk();
  return (
    <View
      style={[
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: 2,
          borderColor: palette.ink,
          backgroundColor: palette.white,
          overflow: "hidden",
        },
        style,
      ]}
    >
      <Image
        source={require("../../assets/images/icon-keren.png")}
        style={{ width: "100%", height: "100%" }}
        resizeMode="cover"
        accessibilityLabel="Amba"
      />
    </View>
  );
}
