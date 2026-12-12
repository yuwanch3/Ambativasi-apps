import React from "react";
import {
  ActivityIndicator,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from "react-native";

import { useInk } from "../../src/theme/useInk";
import { Icon, IconName } from "./Icon";
import { InkPressable } from "./InkPressable";
import { InkShadow } from "./InkShadow";

export type InkButtonVariant = "primary" | "secondary" | "mark" | "locked" | "ghost";

type Props = {
  label: string;
  onPress?: () => void;
  variant?: InkButtonVariant;
  icon?: IconName;
  iconRight?: IconName;
  disabled?: boolean;
  loading?: boolean;
  height?: number;
  small?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
};

/**
 * Tombol Tinta. Satu layar hanya boleh punya satu tombol primary (vermilion).
 * Terkunci memakai garis putus-putus + gembok, bukan warna saja.
 */
export function InkButton({
  label,
  onPress,
  variant = "primary",
  icon,
  iconRight,
  disabled,
  loading,
  height,
  small,
  style,
  accessibilityLabel,
}: Props) {
  const { palette, radius, font } = useInk();
  const [pressed, setPressed] = React.useState(false);
  const locked = variant === "locked";
  const primary = variant === "primary";
  const ghost = variant === "ghost";
  const isDisabled = disabled || locked;
  const offset = small ? 2 : 3;
  const bg = primary
    ? palette.vermilion
    : variant === "mark"
      ? palette.mark
      : variant === "secondary"
        ? palette.white
        : "transparent";
  const fg = variant === "ghost" || locked ? palette.mute : palette.ink;
  const titleSize = small ? 14 : 16;

  return (
    <InkShadow
      offset={offset}
      radius={radius.lg}
      visible={!locked && !disabled && !ghost}
      style={style}
    >
      <InkPressable
        onPress={isDisabled ? undefined : onPress}
        disabled={isDisabled}
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityState={{ disabled: isDisabled, busy: loading }}
        onPressIn={() => setPressed(true)}
        onPressOut={() => setPressed(false)}
        pressedStyle={{ transform: [{ translateX: offset }, { translateY: offset }] }}
        style={[
          styles.base,
          {
            minHeight: height ?? (small ? 44 : 52),
            borderRadius: radius.lg,
            backgroundColor: bg,
            borderWidth: ghost ? 0 : 2,
            borderColor: palette.ink,
            borderStyle: locked ? "dashed" : "solid",
          },
          pressed && !isDisabled && { shadowOpacity: 0 },
        ]}
      >
        {loading ? (
          <ActivityIndicator color={fg} />
        ) : (
          <View style={styles.row}>
            {locked ? (
              <Icon name="lock" size={18} color={fg} />
            ) : icon ? (
              <Icon name={icon} size={18} color={fg} />
            ) : null}
            <Text
              numberOfLines={1}
              style={[
                styles.label,
                { color: fg, fontSize: titleSize, fontFamily: font.bodyBold },
              ]}
            >
              {label}
            </Text>
            {iconRight ? (
              <Icon name={iconRight} size={18} color={fg} />
            ) : null}
          </View>
        )}
      </InkPressable>
    </InkShadow>
  );
}

const styles = StyleSheet.create({
  base: {
    borderWidth: 2,
    paddingHorizontal: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  label: { textAlign: "center" },
});
