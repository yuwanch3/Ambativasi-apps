// Token desain "Tinta". Sumber kebenaran visual: docs/redesign/DESIGN.md
export const ink = {
  paper: "#F4F3EE",   // latar (bertitik 16px)
  white: "#FFFFFF",   // kartu, input
  ink: "#17161C",     // teks, garis, bayangan
  mute: "#5B5A63",    // teks sekunder (kontras 6:1 di atas paper)
  vermilion: "#EC4A2F", // SATU aksi utama per layar, streak. Teks di atasnya: ink
  mark: "#FFD23F",    // stabilo: pilihan aktif, progres, XP
  blue: "#2F62E8",    // khusus jawaban benar (selalu disertai ikon centang)
  blueTint: "#DDE6FF",
  vermilionTint: "#FFE0D8", // latar jawaban salah
  sand: "#E3E1D8",    // lintasan bar dan cincin
} as const;

export const radius = { sm: 8, md: 12, lg: 16, xl: 20, pill: 999 } as const;
export const border = 2;
export const shadowOffset = 3; // bayangan keras, tanpa blur
export const dotGrid = 16;     // jarak titik latar

export const font = {
  display: "BricolageGrotesque_800ExtraBold",
  body: "Figtree_500Medium",
  bodyBold: "Figtree_700Bold",
  arab: "Amiri_400Regular",       // atau AmiriQuran lokal untuk tilawah
  jp: "ZenMaruGothic_700Bold",
} as const;

// Cap simbol mapel (menggantikan assets/icons/*.png)
export const stamp = {
  nihongo: { glyph: "あ", bg: ink.mark, fg: ink.ink, font: font.jp },
  tajwid: { glyph: "ب", bg: ink.ink, fg: ink.paper, font: font.arab },
  petrofisika: { glyph: "φ", bg: ink.vermilion, fg: ink.ink, font: font.display },
  chemicalEor: { glyph: "EOR", bg: ink.white, fg: ink.ink, font: font.display },
} as const;

// Mode gelap: permukaan hangat yang lebih redup agar tidak menyilaukan.
// Aksen dibuat lebih dalam supaya teks terang tetap terbaca.
export const inkDark = {
  paper: "#151419",
  white: "#201F26",
  ink: "#E6E0D4",
  mute: "#A29DA6",
  vermilion: "#B0442F",
  mark: "#7A5A1C",
  blue: "#4F74D9",
  sand: "#34323C",
} as const;
