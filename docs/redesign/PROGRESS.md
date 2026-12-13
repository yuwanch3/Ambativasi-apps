# Progres redesign Tinta

Diperbarui: 13 Desember 2026

## Fase 1 — fondasi (selesai)
- `src/theme/tokens.ts` tersalin; `inkDark.sand` ditambahkan.
- `src/theme/useInk.ts`: satu pintu warna/typografi, mendukung terang/gelap dari `ThemeContext`.
- Komponen `components/ink/*`: Icon, InkShadow, InkPressable, InkButton, InkCard, Stamp, ProgressBar, SegmentedBar, RingProgress, StreakPill, WeekStrip, Chip, OptionRow, DotGrid, ScreenShell, BackButton, Mascot, InkInput, InkDialog, InkToggle, ListRow, SectionLabel, InkTabBar.
- Font dimuat sebelum layar pertama di `app/_layout.tsx` (Bricolage 800, Figtree 400/500/600/700, Amiri, AmiriQuran lokal, Zen Maru Gothic 700); splash ditahan sampai font siap.
- Halaman contoh: `app/_dev/ink.tsx`.
- `npx tsc --noEmit` bersih.

## Fase 0 — backend (selesai, belum diuji ke MySQL nyata)
- Migrasi di `db.php`: kolom `email_change_ticket`, `email_change_expires`, `verification_codes.attempts`; tabel `hasil_sesi`, `aktivitas_harian`, `langkah_selesai`, `user_streak`, `chat_requests`.
- Endpoint baru: `catat-sesi.php`, `tandai-baca.php`, `progres.php`, `statistik.php`, `aktivitas.php`, `impor-progres.php`, dan `catat-tilawah.php` (sesi Tilawah = satu aktivitas + XP kata benar).
- Perbaikan keamanan: kode ubah email memakai tiket 10 menit + batas 5 percobaan; email baru wajib tiket; email di leaderboard hanya untuk `me`; pesan lupa sandi seragam; `submit-xp.php` memvalidasi total/benar dan tidak lagi memakai streak klien; kata sandi min 8 di register/ubah/reset; username 3–24; `asisten-ai.php` meneruskan ke `chat-ai.php`.
- `sumber_katalog.php`: 21 bagian dari 4 mapel. `chat-ai.php` memakai kandidat maksimal 5, meminta JSON `{reply, sumber_ids}`, memvalidasi id, mengembalikan `sumber[]`; batas 10 permintaan/menit dan 20 pesan riwayat.
- `progres_lib.php`: tanggal Asia/Jakarta, target 3 aktivitas, streak, XP, `UJI_BUKA_SKOR = 75`, aturan saran statistik.
- `php -l` bersih untuk semua file yang diubah/dibuat (termasuk `catat-tilawah.php`).

## Lapisan bersama aplikasi
- `src/services/apiClient.ts`: satu jalur `Authorization: Bearer <auth_token>` untuk semua permintaan baru.
- `tokenStorage.ts` (expo-secure-store), `sessionStore.ts`, `authApi.ts`, `akunApi.ts`, `profilApi.ts`, `progressApi.ts`, `chatService.ts`.
- `src/data/katalog.ts`: sumber tunggal mapel/seri/bagian; `pendekId` untuk pemilih Statistik.
- `src/data/legal.ts`: teks privasi/syarat (placeholder `[TANGGAL]`/`[TARGET]` dipertahankan).
- `src/utils/{quiz,learning,foto,pengingat,tilawah}.ts`.
- `hooks/useSession.ts`: `useSession` + `useProgres` (refresh saat fokus).
- `components/auth/AuthFrame.tsx`; `components/tilawah/SurahSheet.tsx`.

## Layar yang sudah dibuat (mengikuti `SCREENS.md`)
- 01 Beranda, 12 Belajar, 13 Jalur, 14 Baca, 15 Soal, 04 Hasil, 16 Bahas.
- 06 Peringkat, 07 Tanya Amba, 08 Saya, 19 Statistik.
- 09 Pengaturan, 22 Pengingat belajar, 10 Ubah profil, 11 Bagikan progres.
- 17 Mulai uji, 20 Ubah email, 21 Ubah kata sandi.
- 23 Pusat bantuan, 24 Kebijakan dan syarat.
- 05 Tilawah + 18 Pilih surah (baru di `app/tilawah`, panel `components/tilawah/SurahSheet.tsx`).
- 26 Masuk, 27 Daftar, 28 Lupa kata sandi, 29 Kata sandi baru.
- 25/30 tidak ada di daftar 30 layar; tema gelap memakai `useInk` dan diuji lewat token.

## Catatan per layar / penyimpangan
- **05 Tilawah**: tampilan baru memakai teks Arab React Native (font AmiriQuran), bukan WebView; fungsi penilaian kata dan alur mikrofon dipindahkan apa adanya ke `src/utils/tilawah.ts`. Sesi dikirim ke `catat-tilawah.php` (usulan; lihat QUESTIONS #4). Ditambahkan dialog "Juz Amma selesai" dan tautan "Lewati ayat" sesuai spesifikasi.
- **18 Pilih surah**: panel bawah 640 (maks. 90% tinggi layar), pencarian, centang biru untuk surah selesai, surah aktif berlatar mark.
- **22 Pengingat**: sekarang tujuh baris hari (Senin–Minggu) dengan sakelar dan chip jam 44, master mark, dan info format 24 jam. Jadwal memakai trigger mingguan expo-notifications; data lama `setting_reminders_list` dimigrasikan ke jam pertama yang aktif.
- **09 Pengaturan**: bagian Akun, Tampilan, Pengingat, Penyimpanan, Bantuan; versi dari `expo-constants`.
- **10 Ubah profil**: pemotong gambar bawaan sistem (`allowsEditing`, 1:1) lalu diperkecil ke 512 px; bukan lagi modal pinch-zoom lama.
- **11 Bagikan progres**: kartu Tinta diambil dengan `react-native-view-shot`, lalu lembar berbagi Android.
- **15 Soal**: `drag_drop` diubah menjadi pilih-ketuk; jawaban yang disimpan tetap huruf. Logika benar/salah dari `quiz.ts` tidak diubah.
- **17 Mulai uji**: meminta 50 soal; bila kuota Gemini menjadi masalah, lihat QUESTIONS #3.
- **20/21**: ubah email memakai `cooldown` dan `ttl` dari server; kata sandi minimal 8 dan kesalahan pasangan memakai ikon + teks, bukan warna saja.
- **23/24**: FAQ ditulis ulang dari `help-center.tsx`; tambahan resmi soal streak/XP dan Tilawah masih menunggu teks pemilik. Placeholder tanggal tidak diisi.
- **26–29**: memakai `AuthFrame`, status server di layar Masuk, dan validasi min 8.
- **Ikon**: memakai Feather 2px yang sudah ada, bukan `lucide-react-native` (keputusan tercatat).
- **Bahasa**: seluruh layar, ringkasan materi, dokumen hukum, FAQ, dialog, toast, dan pesan layanan sudah bilingual (ID/EN) lewat `LanguageContext` + `src/utils/teks.ts` + `src/utils/pesan.ts`. Saran statistik dan chat AI dari server juga mengikuti bahasa.
- **StreakPill**: memakai ikon `zap`; belum ada aset api/ekspresi maskot.
- **PDF**: penampil Google tanpa kontrol halaman (perilaku lama).

## Rute lama yang sudah dihapus
`app/(tabs)/pengaturan.tsx`, `app/change-email.tsx`, `app/change-password.tsx`, `app/help-center.tsx`, `app/privacy-policy.tsx`, `app/terms.tsx`, `app/profile.tsx`, `app/share-progress.tsx`, seluruh `app/speech/` (termasuk layar Tilawah lama + data yang sudah dipindah ke `src/data/tilawah/`), serta seluruh `app/materi/**` dan `app/ujian/**` setelah audit menunjukkan tidak ada lagi tautan dari UI baru. Entri `Stack.Screen`/`Tabs.Screen` terkait dihapus.

Komponen/hook/util khusus jalur lama juga dihapus karena tidak lagi diimpor: `components/ScreenShell.tsx`, `navbar.tsx`, `sidebar.tsx`, `LevelCard.tsx`, `SoundTouchableOpacity.tsx`, `src/hooks/useLegacySession.ts`, `src/hooks/useSidebar.ts`, `src/utils/{progressTracker,streakTracker,shareProgress,session}.ts`, dan `src/audio/soundManager.ts`.

## Impor progres lama
`src/utils/imporProgresLama.ts` memetakan `subjectId` lama (`PETROFISIKA_SERI1`, `CHEMICAL_EOR_SURFAKTAN`, `NIHONGO_BAB1`, `TJ_AL_FATIHAH`, dst.) ke mapel/seri katalog baru dan mengirimkannya sekali ke `impor-progres.php` dengan `client_id` unik. Penanda `progres_impor_lama_v1_<akun>` mencegah impor ulang; setelah berhasil, salinan `app_progress_*`/`app_progress` dihapus. XP dan streak lama tidak dikirim agar tidak dihitung dua kali. Fungsi dipanggil dari `useProgres` sebelum memuat progres server.

## Verifikasi akhir
- `npx tsc --noEmit` bersih (typed routes dibuat ulang lokal lewat skrip Node).
- `npx eslint app src components --ext .ts,.tsx` bersih: 0 error, 0 warning (sebelumnya 10 warning pada `hasil.tsx`, `soal.tsx`, `email.tsx`, `InkInput`, `InkToggle`, `tilawah.ts`).
- Audit tautan: semua `router.push/replace` mengarah ke rute yang ada (`/belajar/**`, `/tilawah`, `/statistik`, `/saya/**`, `/auth/**`); tidak ada lagi referensi ke `/materi`, `/ujian`, `/speech`, `/profile`, `/change-email`, `/change-password`, `/help-center`, `/privacy-policy`, `/share-progress`, atau `/pengaturan` lama.
- Rute saran server (`progres_lib.php`) sudah cocok: latih ke `/belajar/{mapel}/{seri}/soal`, uji ke `/belajar/{mapel}/{seri}/uji`.
- Katalog server (`sumber_katalog.php`, 21 bagian) cocok dengan id mapel/seri/bagian di `src/data/katalog.ts`.


## GitHub Actions
- `.github/workflows/android.yml`: build APK di Actions, nama `Ambativasi-v{version}.apk`, source `Ambativasi-v{version}-source.zip`, unggah ke GitHub Release.
- `android-actions/setup-android@v3` dipanggil dengan `packages: platform-tools` karena paket `tools` sudah dihapus dari repositori Google (build pertama gagal di langkah ini).
- Font dimuat per-weight (`@expo-google-fonts/.../700Bold`, dst.) agar bundle tidak menarik semua weight/italic; paket `zen-maru-gothic` lokal sempat korup dan dipasang ulang.
- `scripts/ci-configure-signing.js` untuk signing release dari secrets.
- Panduan secrets: `docs/redesign/GITHUB_ACTIONS.md`.
- Versi `1.2.0` di `app.json`/`package.json`.
- Temuan rilis 1.2.0: workflow jatuh ke `assembleDebug` saat secrets kosong, sehingga APK yang terbit tidak standalone (JavaScript diambil dari Metro/Expo Go). Sejak 1.2.1 workflow selalu `assembleRelease`, memverifikasi `assets/index.android.bundle` ada di APK, dan memakai debug keystore template bila secrets kosong.
- `app.json` memakai `android.versionCode` dengan pola versi (`1.2.1` menjadi `10201`) agar APK bisa dipasang menimpa versi lama.
- Temuan uji perangkat 1.2.1: Beranda tampil lalu layar putih. Log `adb logcat` menunjukkan `TypeError: Cannot read property 'find' of undefined` di `BerandaScreen`. Penyebab: `progres.php` membalas HTTP 200 `{status:"error"}` tanpa `mapel`, lalu `seriProgres` memanggil `.find` pada `undefined`. Perbaikan 1.2.2: validasi bentuk respons di `useProgres`, akses `mapel` opsional di `learning.ts`, gerbang sesi di root layout (arahkan ke `/auth/login`), `ErrorBoundary` dengan pesan + tombol coba lagi, dan HTTP 401 pada endpoint progres di server.
- `useSession` menginisialisasi state dari cache `sessionStore` supaya render pertama sudah tahu status login (splash tidak menutup terlalu cepat).
- Navigasi 1.2.3: helper `src/utils/navigasi.ts` (`gantiBersih`, `keLogin`, `kembaliAtau`) dipakai untuk login, logout, dan kembali dari layar auth. Beranda memakai `router.navigate("/belajar")` agar tidak menumpuk tab; hasil memakai `router.dismissTo` agar soal/hasil ditutup sekaligus; rute awal Stack diubah ke `(tabs)` sehingga tidak ada layar Masuk tersisa di bawah Beranda; tautan Tanya Amba dari materi memakai `navigate`.
- Layout auth 1.2.4: `AuthFrame` memakai `edges={["top", "bottom"]}` dan padding bawah 24 agar tautan bawah tidak tertutup navigation bar Android (edge-to-edge aktif).

## Berikutnya
- Uji perangkat untuk Tilawah (izin mikrofon, pengenalan Arab, panel surah, keyboard pencarian).
- Uji staging backend: MySQL, Gemini, SMTP, tiket ubah email, `catat-tilawah.php`, dan `impor-progres.php`.
- Terjemahan EN, ekspresi maskot, haptic/animasi halus, dan perbandingan visual akhir dengan `ref/*.png`.
- Build APK hanya lewat GitHub Actions; tidak build di PC lokal.

## Catatan risiko
- Backend belum diuji ke MySQL/Gemini/SMTP nyata; hanya lint PHP. Perlu uji staging.
- `.env` dan `uploads/` tidak boleh ikut repo/zip. Kunci Gemini dan sandi SMTP perlu diputar bila zip lama pernah dibagikan.
- `catat-tilawah.php` adalah endpoint tambahan yang belum disetujui eksplisit; lihat QUESTIONS #4.
- `npx tsc --noEmit` bersih setelah setiap kelompok layar; `.expo/types/router.d.ts` dibuat ulang secara lokal (gitignored).
