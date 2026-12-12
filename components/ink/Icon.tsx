import { Feather } from "@expo/vector-icons";
import React from "react";

import { useInk } from "../../src/theme/useInk";

export type IconName = keyof typeof Feather.glyphMap;

type Props = {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
};

/**
 * Ikon garis 2px. Memakai Feather yang sudah ada di @expo/vector-icons,
 * jadi tidak menambah paket ikon baru ke bundle.
 */
export function Icon({ name, size = 24, color, strokeWidth = 2 }: Props) {
  const { palette } = useInk();
  return (
    <Feather
      name={name}
      size={size}
      color={color ?? palette.ink}
      // Feather tidak menerima strokeWidth; ketebalan visual 2px bawaan.
      style={strokeWidth !== 2 ? { opacity: 1 } : undefined}
    />
  );
}
