import React from "react";
import { StyleProp, StyleSheet, View, ViewStyle } from "react-native";

import { useInk } from "../../src/theme/useInk";
import { InkPressable } from "./InkPressable";
import { InkShadow } from "./InkShadow";

type Props = {
  children: React.ReactNode;
  onPress?: () => void;
  /** Bayangan hanya untuk kartu yang bisa ditekan / sedang aktif. */
  shadow?: boolean;
  active?: boolean;
  radius?: number;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
};

export function InkCard({
  children,
  onPress,
  shadow,
  active,
  radius = 16,
  style,
  contentStyle,
  accessibilityLabel,
}: Props) {
  const { palette } = useInk();
  const elevated = Boolean(shadow) || Boolean(onPress) || Boolean(active);
  const offset = active ? 3 : 2;
  const body = (
    <View
      style={[
        styles.body,
        {
          borderRadius: radius,
          borderColor: palette.ink,
          backgroundColor: palette.white,
        },
        contentStyle,
      ]}
    >
      {children}
    </View>
  );

  if (!onPress) {
    return elevated ? (
      <InkShadow offset={offset} radius={radius} style={style}>
        {body}
      </InkShadow>
    ) : (
      <View style={style}>{body}</View>
    );
  }

  return (
    <InkShadow offset={offset} radius={radius} style={style}>
      <InkPressable
        onPress={onPress}
        accessibilityLabel={accessibilityLabel}
        pressedStyle={{ transform: [{ translateX: offset }, { translateY: offset }] }}
        style={{ borderRadius: radius }}
      >
        {body}
      </InkPressable>
    </InkShadow>
  );
}

const styles = StyleSheet.create({
  body: { borderWidth: 2, overflow: "hidden" },
});
