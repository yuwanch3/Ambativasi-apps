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
  /** Aksen terang khusus tombol aksi (mis. kirim chat); tetap menyala di mode gelap. */
  highlight: string;
  /** Teks/ikon di atas highlight; selalu gelap agar kontras. */
  onHighlight: string;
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
          vermilion: inkDark.vermilion,
          mark: inkDark.mark,
          blue: inkDark.blue,
          sand: inkDark.sand,
          blueTint: withAlpha(inkDark.blue, 0.2),
          vermilionTint: withAlpha(inkDark.vermilion, 0.2),
          highlight: "#FFC94A",
          onHighlight: "#17161C",
        }
      : { ...ink, highlight: ink.mark, onHighlight: ink.ink };

    return {
      palette,
      isDark,
      themeMode,
      font,
      radius,
      border,
      shadowOffset,
      dotGrid,
      stamp: isDark
        ? {
            ...stamp,
            nihongo: { ...stamp.nihongo, bg: inkDark.mark, fg: inkDark.ink },
            tajwid: { ...stamp.tajwid, bg: inkDark.ink, fg: inkDark.paper },
            petrofisika: { ...stamp.petrofisika, bg: inkDark.vermilion, fg: inkDark.ink },
            chemicalEor: { ...stamp.chemicalEor, bg: inkDark.white, fg: inkDark.ink },
          }
        : stamp,
      overlay: isDark ? "rgba(0, 0, 0, 0.72)" : withAlpha(palette.ink, 0.62),
    };
  }, [isDark, themeMode]);
}
