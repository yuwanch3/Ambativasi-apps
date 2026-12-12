# Sistem desain Tinta

Garis tebal seperti maskot, kertas bertitik seperti buku catatan, satu warna aksen berani.

## Warna (`src/theme/tokens.ts`)
| Token | Hex | Pakai untuk |
|---|---|---|
| paper | #F4F3EE | latar layar, titik 16px berwarna ink 13% |
| white | #FFFFFF | kartu, input |
| ink | #17161C | teks, semua garis 2px, bayangan |
| mute | #5B5A63 | teks sekunder |
| vermilion | #EC4A2F | **satu** aksi utama per layar, streak. Teks di atasnya warna ink |
| mark | #FFD23F | pilihan aktif, progres, XP, penanda tab aktif |
| blue | #2F62E8 | hanya jawaban/kata benar, selalu bersama ikon centang |
| sand | #E3E1D8 | lintasan progress bar dan cincin |

## Tipografi
- Judul: Bricolage Grotesque 800, 20 sampai 34sp. Isi: Figtree 400 sampai 700, 14 sampai 16sp. Label kecil minimal 12sp.
- Arab (tilawah): Amiri / AmiriQuran lokal, 22 sampai 42sp, `writingDirection: "rtl"`. Jepang: Zen Maru Gothic 700.
- Muat font dengan `expo-font` / `@expo-google-fonts/*`; tahan splash sampai font siap.

## Bentuk
- Garis 2px ink di semua kartu, tombol, input, chip. Radius: 12 (kontrol kecil), 16 (kartu, tombol), 20 (kartu hero).
- **Bayangan keras** 3px kanan-bawah, tanpa blur, hanya untuk elemen yang bisa ditekan atau sedang aktif. Tombol utama 3px, tombol kecil 2px.
  - Android: `elevation` tidak bisa offset tajam. Implementasi `InkShadow`: View alas berwarna ink, digeser (3,3) di belakang konten, borderRadius sama.
  - Ditekan: konten bergeser (3,3) dan alas hilang.
- Latar bertitik: komponen `DotGrid` (react-native-svg pattern) di belakang konten layar.

## Komponen (`components/ink/`)
`InkCard`, `InkButton` (utama/sekunder/terkunci), `OptionRow` (biasa/dipilih/benar/salah), `Stamp` (cap simbol mapel), `RingProgress`, `SegmentedBar`, `ProgressBar`, `StreakPill`, `WeekStrip`, `Chip`, `TabBar` (5 tab), `ScreenShell`, `Mascot`.

### OptionRow
Tinggi min 60, kunci huruf A-D dalam kotak 34 radius 9. Dipilih: latar mark + bayangan 3 + kotak huruf ink. Benar: latar blueTint + kotak biru + centang putih. Salah: latar vermilionTint + kotak vermilion + silang ink. **Benar/salah selalu dibedakan ikon, bukan warna saja.**

### RingProgress
Lintasan sand, isi vermilion, ujung bulat, mulai dari atas (rotasi -90). Dipakai: target harian (88px, tebal 10), skor hasil (172px, tebal 14), tombol mikrofon (cincin putus-putus).

### TabBar
5 tab: Beranda, Belajar, Tanya, Peringkat, Saya. Tinggi 80. Aktif: pil 56x32 berlatar mark + garis ink, label tebal. Tidak aktif: ikon dan label mute. Tanpa sidebar dan navbar.

## Larangan
Emoji di UI, gradien latar, kartu dengan garis aksen di sisi kiri, bayangan berblur, warna di luar token, lebih dari satu tombol vermilion per layar.
