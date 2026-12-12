import React from "react";
import { StyleProp, StyleSheet, Text, View, ViewStyle } from "react-native";

import { useInk } from "../../src/theme/useInk";
import { Icon } from "./Icon";
import { InkShadow } from "./InkShadow";

type Props = {
  streak: number;
  style?: StyleProp<ViewStyle>;
};

export function StreakPill({ streak, style }: Props) {
  const { palette, radius, font } = useInk();
  return (
    <InkShadow offset={2} radius={radius.pill} style={style}>
      <View style={[styles.pill, { backgroundColor: palette.white, borderColor: palette.ink, borderRadius: radius.pill }]}>
        <Icon name="zap" size={16} color={palette.vermilion} />
        <Text style={{ color: palette.ink, fontFamily: font.bodyBold, fontSize: 15 }}>{streak}</Text>
      </View>
    </InkShadow>
  );
}

const styles = StyleSheet.create({
  pill: {
    height: 40,
    minWidth: 72,
    paddingHorizontal: 14,
    borderWidth: 2,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
});
