import React from "react";
import { StyleProp, Text, View, ViewStyle } from "react-native";

import { useInk } from "../../src/theme/useInk";
import { Icon, IconName } from "./Icon";
import { InkPressable } from "./InkPressable";

type Props = {
  label: string;
  icon: IconName;
  onPress?: () => void;
  right?: React.ReactNode;
  sub?: string;
  style?: StyleProp<ViewStyle>;
  last?: boolean;
};

/** Baris menu 56 tinggi dengan ikon dalam kotak 36. */
export function ListRow({ label, icon, onPress, right, sub, style, last }: Props) {
  const { palette, font, radius } = useInk();
  const body = (
    <View
      style={[
        {
          minHeight: 56,
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
          paddingVertical: 10,
          borderBottomWidth: last ? 0 : 2,
          borderBottomColor: palette.sand,
        },
        style,
      ]}
    >
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: radius.md,
          borderWidth: 2,
          borderColor: palette.ink,
          backgroundColor: palette.paper,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Icon name={icon} size={18} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ color: palette.ink, fontFamily: font.bodyBold, fontSize: 15 }}>{label}</Text>
        {sub ? (
          <Text style={{ color: palette.mute, fontFamily: font.body, fontSize: 13 }}>{sub}</Text>
        ) : null}
      </View>
      {right ?? <Icon name="chevron-right" size={20} color={palette.mute} />}
    </View>
  );

  if (!onPress) return body;
  return (
    <InkPressable onPress={onPress} accessibilityLabel={label} style={{ paddingHorizontal: 2 }}>
      {body}
    </InkPressable>
  );
}
