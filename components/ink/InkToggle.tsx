import React from "react";
import { StyleProp, Text, View, ViewStyle } from "react-native";

import { useInk } from "../../src/theme/useInk";
import { InkPressable } from "./InkPressable";

type Props = {
  value: boolean;
  onValueChange: (v: boolean) => void;
  label?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function InkToggle({ value, onValueChange, label, disabled, style }: Props) {
  const { palette, font } = useInk();
  return (
    <InkPressable
      onPress={() => onValueChange(!value)}
      disabled={disabled}
      accessibilityRole="switch"
      accessibilityState={{ checked: value, disabled }}
      accessibilityLabel={label}
      style={[{ flexDirection: "row", alignItems: "center", gap: 10 }, style]}
    >
      <View
        style={{
          width: 52,
          height: 32,
          borderRadius: 16,
          borderWidth: 2,
          borderColor: palette.ink,
          backgroundColor: value ? palette.mark : palette.sand,
          justifyContent: "center",
          paddingHorizontal: 2,
        }}
      >
        <View
          style={{
            width: 22,
            height: 22,
            borderRadius: 11,
            borderWidth: 2,
            borderColor: palette.ink,
            backgroundColor: palette.white,
            transform: [{ translateX: value ? 20 : 0 }],
          }}
        />
      </View>
      {label ? (
        <Text style={{ color: palette.ink, fontFamily: font.body, fontSize: 15 }}>{label}</Text>
      ) : null}
    </InkPressable>
  );
}
