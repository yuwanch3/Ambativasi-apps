import React from "react";
import { Text } from "react-native";

import { useInk } from "../../src/theme/useInk";

export function SectionLabel({ children }: { children: React.ReactNode }) {
  const { palette, font } = useInk();
  return (
    <Text
      style={{
        color: palette.mute,
        fontFamily: font.bodyBold,
        fontSize: 12,
        letterSpacing: 1.2,
        textTransform: "uppercase",
        marginBottom: 8,
      }}
    >
      {children}
    </Text>
  );
}
