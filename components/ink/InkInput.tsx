import React, { forwardRef } from "react";
import {
  KeyboardTypeOptions,
  StyleProp,
  Text,
  TextInput,
  View,
  ViewStyle,
} from "react-native";

import { useInk } from "../../src/theme/useInk";
import { Icon } from "./Icon";
import { InkPressable } from "./InkPressable";

type Props = {
  label?: string;
  value: string;
  onChangeText?: (v: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  maxLength?: number;
  editable?: boolean;
  error?: string;
  note?: string;
  right?: React.ReactNode;
  onToggleSecure?: () => void;
  style?: StyleProp<ViewStyle>;
  autoComplete?: "email" | "password" | "off" | "name" | "username";
  onSubmitEditing?: () => void;
  returnKeyType?: "done" | "next" | "go" | "send";
};

export const InkInput = forwardRef<TextInput, Props>(function InkInput(
  {
    label,
    value,
    onChangeText,
    placeholder,
    secureTextEntry,
    keyboardType,
    autoCapitalize = "none",
    maxLength,
    editable = true,
    error,
    note,
    right,
    onToggleSecure,
    style,
    autoComplete,
    onSubmitEditing,
    returnKeyType,
  },
  ref,
) {
  const { palette, radius, font } = useInk();
  const hasError = Boolean(error);

  return (
    <View style={[{ gap: 6 }, style]}>
      {label ? (
        <Text style={{ color: palette.ink, fontFamily: font.bodyBold, fontSize: 14 }}>
          {label}
        </Text>
      ) : null}
      <View
        style={{
          minHeight: 56,
          flexDirection: "row",
          alignItems: "center",
          borderWidth: 2,
          borderStyle: editable ? "solid" : "dashed",
          borderColor: hasError ? palette.vermilion : palette.ink,
          borderRadius: radius.lg,
          backgroundColor: palette.white,
          paddingLeft: 16,
        }}
      >
        <TextInput
          ref={ref}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={palette.mute}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          maxLength={maxLength}
          editable={editable}
          autoComplete={autoComplete}
          onSubmitEditing={onSubmitEditing}
          returnKeyType={returnKeyType}
          accessibilityLabel={label}
          style={{
            flex: 1,
            color: palette.ink,
            fontFamily: font.body,
            fontSize: 16,
            paddingVertical: 12,
          }}
        />
        {onToggleSecure ? (
          <InkPressable
            onPress={onToggleSecure}
            accessibilityLabel={secureTextEntry ? "Tampilkan kata sandi" : "Sembunyikan kata sandi"}
            style={{ width: 44, height: 44, alignItems: "center", justifyContent: "center" }}
          >
            <Icon name={secureTextEntry ? "eye" : "eye-off"} size={20} color={palette.mute} />
          </InkPressable>
        ) : null}
        {right ? <View style={{ paddingRight: 14 }}>{right}</View> : null}
      </View>
      {hasError ? (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <Icon name="x-circle" size={16} color={palette.vermilion} />
          <Text style={{ flex: 1, color: palette.ink, fontFamily: font.body, fontSize: 13 }}>
            {error}
          </Text>
        </View>
      ) : note ? (
        <Text style={{ color: palette.mute, fontFamily: font.body, fontSize: 13 }}>{note}</Text>
      ) : null}
    </View>
  );
});
