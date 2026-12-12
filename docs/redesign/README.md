# Redesain UI/UX Ambativasi ("Tinta"), panduan untuk agent

Baca berurutan sebelum menulis kode:
1. `DESIGN.md`, token, tipografi, komponen, aturan visual.
2. `SCREENS.md, BACKEND.md (kontrak API dan perubahan backend wajib), AGENT_PROMPT.md (prompt untuk dipaste ke agent)`, spesifikasi tiap layar + berkas lama yang digantikan.
3. `TASKS.md`, urutan kerja dan kriteria selesai per tugas.
4. `ref/`, gambar acuan 30 layar. Ekspor tiap artboard dari canvas dengan nomor yang sama (mis. `01-beranda.png`, `17-mulai-uji.png`) plus `sistem.png`. Daftar nomor ada di SCREENS.md.

## Aturan kerja
- Target: Android saja, Expo SDK 54, React Native 0.81, expo-router. Baca docs.expo.dev/versions/v54.0.0 sebelum memakai API Expo.
- **Jangan ubah** backend/API (`config.js`, `*.php`), isi materi (`src/data`), rumus XP, dan logika penilaian. Hanya lapisan tampilan, navigasi, dan struktur komponen.
- Jangan menulis warna, ukuran font, atau radius langsung di layar. Semuanya dari `src/theme/tokens.ts` dan komponen di `components/ink/`.
- Satu tugas = satu commit/PR kecil. Selesaikan fase berurutan; jangan mulai fase berikutnya sebelum yang sekarang lolos kriteria selesai.
- Setiap layar baru harus jalan di lebar 360dp dan 411dp, bahasa ID dan EN (LanguageContext), tanpa teks terpotong.
- Tanpa emoji di UI. Ikon garis 2px.
- Bila spesifikasi ambigu atau bertabrakan dengan kode yang ada, berhenti dan tanyakan; jangan menebak.

## Definisi selesai (semua tugas)
- `npx tsc --noEmit` dan `npm run lint` bersih.
- Layar cocok dengan gambar di `ref/` pada 360dp.
- Target sentuh >= 44dp, teks >= 12sp, kontras teks 4,5:1.
- Tidak ada warna hex di luar `tokens.ts`.
