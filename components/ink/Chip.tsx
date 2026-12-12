import React from "react";
import { StyleProp, Text, View, ViewStyle } from "react-native";

import { useInk } from "../../src/theme/useInk";
import { InkPressable } from "./InkPressable";

type Props = {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  icon?: React.ReactNode;
};

export function Chip({ label, selected, onPress, style, icon }: Props) {
  const { palette, radius, font } = useInk();
  const body = (
    <View
      style={[
        {
          minHeight: 40,
          paddingHorizontal: 14,
          borderRadius: radius.pill,
          borderWidth: 2,
          borderColor: palette.ink,
          backgroundColor: selected ? palette.mark : palette.white,
          flexDirection: "row",
          alignItems: "center",
          gap: 6,
        },
        style,
      ]}
    >
      {icon}
      <Text style={{ color: palette.ink, fontFamily: font.bodyBold, fontSize: 13 }}>{label}</Text>
    </View>
  );

  if (!onPress) return body;
  return (
    <InkPressable
      onPress={onPress}
      accessibilityState={{ selected: Boolean(selected) }}
      pressedStyle={{ transform: [{ translateX: 2 }, { translateY: 2 }] }}
      style={{ alignSelf: "flex-start" }}
    >
      {body}
    </InkPressable>
  );
}
