import React from "react";
import { StyleProp, Text, View, ViewStyle } from "react-native";

import { useInk } from "../../src/theme/useInk";
import { InkShadow } from "./InkShadow";

export type StampKey = "nihongo" | "tajwid" | "petrofisika" | "chemicalEor";

type Props = {
  kind: StampKey;
  size?: number;
  style?: StyleProp<ViewStyle>;
  shadow?: boolean;
};

/** Cap simbol mapel. Menggantikan icon PNG teks-dalam-kotak. */
export function Stamp({ kind, size = 44, style, shadow }: Props) {
  const { palette, stamp, radius } = useInk();
  const item = stamp[kind];
  const isWord = item.glyph.length > 2;
  const fontSize = isWord ? Math.round(size * 0.28) : Math.round(size * 0.55);

  const body = (
    <View
      style={[
        {
          width: size,
          height: size,
          borderRadius: Math.round(radius.md * (size / 44)),
          borderWidth: 2,
          borderColor: palette.ink,
          backgroundColor: item.bg,
          alignItems: "center",
          justifyContent: "center",
        },
        style,
      ]}
    >
      <Text
        style={{
          color: item.fg,
          fontFamily: item.font,
          fontSize,
          lineHeight: Math.round(fontSize * 1.25),
          includeFontPadding: false,
        }}
      >
        {item.glyph}
      </Text>
    </View>
  );

  return shadow ? (
    <InkShadow offset={2} radius={radius.md} style={{ alignSelf: "flex-start" }}>
      {body}
    </InkShadow>
  ) : (
    body
  );
}
