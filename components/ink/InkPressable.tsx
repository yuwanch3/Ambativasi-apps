import React, { useState } from "react";
import { Pressable, PressableProps, StyleProp, ViewStyle } from "react-native";

type Props = Omit<PressableProps, "style"> & {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  pressedStyle?: StyleProp<ViewStyle>;
};

/** Pressable dengan area sentuh minimum 44 dan state pressed yang konsisten. */
export function InkPressable({
  children,
  style,
  pressedStyle,
  disabled,
  ...rest
}: Props) {
  const [pressed, setPressed] = useState(false);

  return (
    <Pressable
      {...rest}
      disabled={disabled}
      accessibilityRole={rest.accessibilityRole ?? "button"}
      onPressIn={(e) => {
        setPressed(true);
        rest.onPressIn?.(e);
      }}
      onPressOut={(e) => {
        setPressed(false);
        rest.onPressOut?.(e);
      }}
      style={[
        { minHeight: 44, justifyContent: "center" },
        style,
        disabled && { opacity: 0.55 },
        pressed && !disabled && pressedStyle,
      ]}
    >
      {children}
    </Pressable>
  );
}
