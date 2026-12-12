import { useMemo } from "react";

import { useTheme } from "../../context/ThemeContext";
import {
  border,
  dotGrid,
  font,
  ink,
  inkDark,
  radius,
  shadowOffset,
  stamp,
} from "./tokens";

/** Ubah warna token hex menjadi rgba agar turunan tetap berasal dari token. */
export function withAlpha(hex: string, alpha: number): string {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export type InkPalette = {
  paper: string;
  white: string;
  ink: string;
  mute: string;
  vermilion: string;
  mark: string;
  blue: string;
  blueTint: string;
  vermilionTint: string;
  sand: string;
};

/**
 * Satu-satunya pintu warna untuk layar baru.
 * Terang memakai token apa adanya; gelap membalik paper/ink dan memakai
 * tint aksen yang diturunkan dari token (bukan warna baru).
 */
export function useInk() {
  const { themeMode, colors } = useTheme();
  const isDark = colors.isDark;

  return useMemo(() => {
    const palette: InkPalette = isDark
      ? {
          ...ink,
          paper: inkDark.paper,
          white: inkDark.white,
          ink: inkDark.ink,
          mute: inkDark.mute,
          sand: inkDark.sand,
          blueTint: withAlpha(ink.blue, 0.24),
          vermilionTint: withAlpha(ink.vermilion, 0.24),
        }
      : { ...ink };

    return {
      palette,
      isDark,
      themeMode,
      font,
      radius,
      border,
      shadowOffset,
      dotGrid,
      stamp,
      overlay: withAlpha(palette.ink, 0.62),
    };
  }, [isDark, themeMode]);
}
