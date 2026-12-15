import React from "react";
import { StyleProp, StyleSheet, Text, View, ViewStyle } from "react-native";

import { useInk } from "../../src/theme/useInk";
import { Icon } from "./Icon";
import { InkPressable } from "./InkPressable";
import { InkShadow } from "./InkShadow";
import { TeksCampuran } from "./TeksCampuran";

export type OptionState = "idle" | "selected" | "correct" | "wrong";

type Props = {
  letter: string;
  text: string;
  state?: OptionState;
  onPress?: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

/**
 * Baris pilihan jawaban. Benar/salah selalu dibedakan ikon, bukan warna saja.
 * Tinggi minimum 60, kotak huruf 34.
 */
export function OptionRow({
  letter,
  text,
  state = "idle",
  onPress,
  disabled,
  style,
}: Props) {
  const { palette, radius, font } = useInk();
  const selected = state === "selected";
  const correct = state === "correct";
  const wrong = state === "wrong";
  const bg = selected
    ? palette.mark
    : correct
      ? palette.blueTint
      : wrong
        ? palette.vermilionTint
        : palette.white;
  const boxBg = selected || correct || wrong ? (correct ? palette.blue : wrong ? palette.vermilion : palette.ink) : palette.white;
  const boxFg = selected || correct || wrong ? (correct ? palette.white : wrong ? palette.ink : palette.white) : palette.ink;

  const content = (
    <View
      style={[
        styles.row,
        {
          minHeight: 60,
          borderRadius: radius.lg,
          borderWidth: 2,
          borderColor: palette.ink,
          backgroundColor: bg,
        },
        style,
      ]}
    >
      <View
        style={{
          width: 34,
          height: 34,
          borderRadius: 9,
          borderWidth: 2,
          borderColor: palette.ink,
          backgroundColor: boxBg,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {correct ? (
          <Icon name="check" size={18} color={boxFg} />
        ) : wrong ? (
          <Icon name="x" size={18} color={boxFg} />
        ) : (
          <Text style={{ color: boxFg, fontFamily: font.bodyBold, fontSize: 14 }}>{letter}</Text>
        )}
      </View>
      <TeksCampuran
        teks={text}
        style={{
          flex: 1,
          color: palette.ink,
          fontFamily: selected ? font.bodyBold : font.body,
          fontSize: 15,
          lineHeight: 21,
        }}
        gayaArab={{ fontSize: 17, lineHeight: 26 }}
      />
    </View>
  );

  if (!onPress || disabled) return <View style={{ opacity: disabled ? 0.85 : 1 }}>{content}</View>;

  return (
    <InkShadow offset={3} radius={radius.lg} visible={selected} style={{ borderRadius: radius.lg }}>
      <InkPressable
        onPress={onPress}
        accessibilityState={{ selected }}
        pressedStyle={{ transform: [{ translateX: 3 }, { translateY: 3 }] }}
        style={{ borderRadius: radius.lg }}
      >
        {content}
      </InkPressable>
    </InkShadow>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
});
