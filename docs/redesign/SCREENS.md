# Spesifikasi layar

Semua ukuran dalam dp, acuan lebar 360. Padding horizontal layar 20. Gambar acuan: `ref/<nama>.png`. Data tetap dari sumber yang sudah ada.

## 1. Beranda  (ganti `app/(tabs)/index.tsx`)  [P0]
Urutan atas ke bawah: header (maskot 48 bulat + "Halo, {username}" + StreakPill) -> kartu hero (RingProgress 88 "n/3 aktivitas", teks "Satu lagi, dan streak aman." dengan stabilo di "streak aman", tombol utama "Lanjut: {seri terakhir}") -> WeekStrip 7 hari (selesai = vermilion + centang, hari ini = garis putus-putus bergaris mark) -> judul "Pelajaranmu" + tautan "Semua" -> grid 2 kolom kartu mapel (Stamp 44, nama, sub "Seri x dari y", ProgressBar).
Data: `getSubjectSummary()` (progressTracker), `getCurrentStreak()`, `getLast7Days()` (streakTracker), session dari `useSession`.
Selesai bila: tombol "Lanjut" membuka langkah terakhir yang belum selesai; kartu mapel membuka Jalur.

## 2. Jalur pelajaran  (ganti `materi/index`, `petrofisika/petrofisika`, `seriMateri`, dst.)  [P0]
Rute baru `app/belajar/[mapel]/index.tsx` dan `[seri]`. Header: tombol kembali 44 bulat, Stamp 64, nama mapel, ProgressBar. Jejak vertikal garis putus-putus dengan simpul 32: selesai (ink + centang), aktif (vermilion + nomor), terkunci (putus-putus + nomor).
Kartu seri aktif berisi tiga tombol 48 tinggi: **Baca** (mark + centang bila selesai), **Latih** (vermilion), **Uji** (terkunci putus-putus + ikon gembok). Uji terbuka setelah Latih skor >= 75 (`UJI_BUKA_SKOR = 75`, diputuskan pemilik dan dicek server).
Data: `src/data/materiSumber.ts` per mapel. Baca membuka PDF/video/teks yang sudah ada; Latih dan Uji memakai layar Soal.

## 3. Soal  (ganti `latihanSoal.tsx` dan `ujian-*.tsx` di semua mapel)  [P0]
Satu layar generik `app/belajar/[mapel]/[seri]/soal.tsx` dengan parameter `mode=latih|uji`. Atas: tombol tutup 44, SegmentedBar 10 segmen (selesai = ink, sekarang = mark), "4/10". Chip jenis soal. Pertanyaan Bricolage 23/29. OptionRow x4. Bawah: tautan "Butuh petunjuk?" (hanya bila data soal punya petunjuk) dan tombol utama "Periksa".
Pecah menjadi komponen per tipe: `PilihanGanda`, `IsianKosong`, `SeretKata` (logika dari latihanSoal.tsx tidak diubah). Umpan balik setelah Periksa: panel bawah (benar: blueTint, salah: vermilionTint) berisi penjelasan dan tombol "Lanjut".

## 4. Hasil  (ganti bagian ringkasan `reviewJawaban.tsx`)  [P0]
Maskot dalam RingProgress 172 (skor), judul "{n} dari {total} benar" dengan stabilo di "benar", tiga kartu statistik (+XP baru, hari streak, langkah seri), peta jawaban 10 kotak 44 tinggi (biru + centang / vermilion + silang, bisa diketuk untuk membahas), tombol utama "Lanjut ke Uji" (atau "Selesai" di akhir), tombol sekunder "Bahas semua jawaban".

## 5. Tilawah  (ganti tampilan `speech/qur'an/index.tsx`; logika pengenalan suara tidak diubah)  [P1]
Atas: tutup, nama surah + "ayat x dari n", tombol pilih surah, SegmentedBar per ayat. Ayat sebelumnya dan sesudahnya 22sp mute. Kartu ayat aktif: kata RTL, tiap kata berstatus **benar** (garis bawah biru), **perlu diulang** (latar vermilionTint + garis bawah vermilion), **belum dibaca** (mute + garis putus-putus). Kotak petunjuk mark di bawah kata. Legenda 3 status. Mikrofon 80 vermilion dalam cincin putus-putus 104, label "Mendengarkan...", tautan "Lewati ayat".

## 6. Peringkat  (ganti `(tabs)/leaderboard.tsx`)  [P1]
Judul, podium 3 kolom urutan 2-1-3 (blok 72/104/52, juara 1 berlatar mark), baris peringkat 4 dst. (tinggi 56), baris "Kamu" menempel di atas TabBar berlatar mark dengan "Lv. n, x XP lagi ke Lv. n+1". Data dan XP_PER_LEVEL tetap dari kode sekarang.

## 7. Tanya Amba  (ganti `(tabs)/chat.tsx`)  [P1]
Header putih dengan maskot 44. Gelembung pengguna (mark, sudut kanan-bawah lancip) dan gelembung Amba (putih, bayangan 3). **Fitur baru: tombol sumber** di bawah jawaban, satu per item `sumber[]` (maksimal 3 terlihat, sisanya "Lainnya (n)"), "Buka: {judul}", membuka bagian materi lewat rute `/belajar/{mapel}/{seri}/{bagian}`. Kebutuhan dan desain lengkap di BACKEND.md E (katalog sumber di server, tervalidasi; backend `chat-ai.php` saat ini hanya mengembalikan `reply`). Bila `sumber` kosong atau tidak ada, jangan render tombol. Chip saran cepat di atas kolom input; input 52 tinggi + tombol kirim vermilion 52.

## 8. Saya  (tab ke-5; gantikan sidebar lama dan pintu masuk profil)  [P1]  ref: saya.png
Judul "Saya". Kartu profil (foto 72, nama, email, chip "Lv. n", ProgressBar XP, "x XP lagi ke Lv. n+1", tombol sekunder "Ubah profil"). Tiga kartu kecil: hari streak, total XP, peringkat. Daftar menu tinggi 56 dengan ikon dalam kotak 36: **Statistik belajar** -> `app/statistik`, **Pengaturan**, **Bagikan progres**, **Pusat bantuan** -> `help-center`. Tombol sekunder "Keluar" (bukan vermilion).
Data: `useSession`, XP/level/peringkat dari endpoint leaderboard yang sudah dipakai `(tabs)/leaderboard.tsx`.
Sidebar dan Navbar dihapus total. Pemetaan isi sidebar lama: Dashboard = tab Beranda, AI Assistant = tab Tanya, Profil/Pengaturan/Bagikan progres/Keluar = layar Saya.

## 9. Pengaturan  (ganti `(tabs)/pengaturan.tsx`, 1.419 baris)  [P1]  ref: pengaturan.png
Rute `app/saya/pengaturan.tsx`, tanpa TabBar. Bagian (label huruf kapital 12sp, kartu putih berbaris, pemisah garis putus-putus):
- **Akun dan keamanan**: Ubah email (sub: email saat ini) -> `change-email`; Ubah kata sandi -> `change-password`.
- **Tampilan**: Mode tampilan (segmen Terang / Gelap / Sistem) dan Bahasa (segmen Indonesia / English). Segmen aktif berlatar mark + bayangan 2. Memakai `ThemeContext.setThemeMode` dan `LanguageContext.setLanguage` apa adanya; modal pemilih lama dihapus.
- **Pengingat belajar**: sakelar "Pengingat harian" dan baris "Atur hari dan jam" yang membuka panel pengaturan per hari yang sudah ada (logika `expo-notifications` tidak diubah).
- **Penyimpanan**: Hapus cache (dengan dialog konfirmasi yang sudah ada).
- **Bantuan**: Tanya jawab -> `help-center`, Kebijakan privasi -> `privacy-policy`, Syarat dan ketentuan -> `terms`.
- Teks versi aplikasi di bawah.
Sakelar harus `accessibilityRole="switch"`; segmen memakai `accessibilityState.selected`.

## 10. Ubah profil  (ganti mode edit di `profile.tsx`, 1.247 baris)  [P1]  ref: ubah-profil.png
Foto 128 dengan tombol kamera 44 di pojok. Memilih foto membuka pemilih gambar + pemotong yang sudah ada. Kolom "Nama pengguna" (bisa diubah), kolom Email (hanya baca, garis putus-putus, catatan menuju Pengaturan). Tombol utama "Simpan", sekunder "Batal". Logika unggah foto dan simpan nama tetap dari `profile.tsx`.

## 11. Bagikan progres  (ganti `share-progress.tsx` dan kartu di `src/utils/shareProgress.tsx`)  [P1]  ref: bagikan.png
Kolom "Pesan di kartu" (multiline), pratinjau kartu bergaya Tinta (maskot + nama, pesan dengan stabilo, tiga tile streak/XP/level, "Skor terbaik per mapel" dengan Stamp kecil + bar), tombol utama "Bagikan ke WhatsApp" yang membuka lembar berbagi Android. **Kartu yang dipratinjau adalah kartu yang ditangkap** (`react-native-view-shot` + `expo-sharing` tetap). Hapus emoji di kartu lama ("Belajar Makin Asik" dengan roket).

---
# Layar tambahan (12 sampai 30)
Semua memakai komponen yang sama. Tombol kembali selalu bulat 44, judul 26sp, satu tombol vermilion per layar. Data demo di gambar (nama, angka) bukan data asli.

## Pemetaan rute lama ke layar baru
| Rute lama | Layar baru |
|---|---|
| `(tabs)/index`, `speech/index` | 01 Beranda, 12 Belajar (kartu Tilawah) |
| `materi/index`, `materi/*/<mapel>.tsx`, `seriMateri`, `babMateri` | 12 Belajar, 02 Jalur |
| `materi/*/materi*.tsx` | 13 Baca ringkasan |
| `materi/*/pdf*.tsx` | 14 Baca PDF |
| `materi/*/video*.tsx` | 15 Tonton video |
| `materi/*/latihanSoal.tsx` | 03 Soal (mode latih) |
| `materi/*/reviewJawaban.tsx`, `ujian/**/review-Jawaban-ujian.tsx` | 04 Hasil + 16 Bahas jawaban |
| `ujian/index`, `ujian/*-ujian/*`, `bab-list` | 17 Mulai uji, lalu 03 Soal (mode uji) |
| `speech/qur'an` | 05 Tilawah + 18 Pilih surah |
| `statistik/index` | 19 Statistik progress |
| `change-email`, `change-password` | 20, 21 |
| `(tabs)/pengaturan` | 09 Pengaturan + 22 Pengingat + 25 Dialog |
| `help-center`, `privacy-policy`, `terms` | 23, 24 |
| `auth/login`, `register`, `forgot-password`, `reset-password` | 26, 27, 28, 29 |

## 12 Belajar (tab ke-2)
Judul, empat kartu mapel besar (Stamp 64, nama, sub "seri . persen", ProgressBar, chevron), label "Latihan bicara", kartu Tilawah (latar mark, ikon mikrofon vermilion bulat). Data sama dengan Beranda.

## 13 Baca ringkasan  /  14 Baca PDF  /  15 Tonton video
Header seri + segmen tiga tab (Ringkasan, PDF, Video; aktif = mark). Satu tombol utama "Tandai selesai ..." menandai langkah **Baca** selesai di Jalur.
- 13: kartu putih berisi judul, paragraf dengan stabilo pada istilah kunci, tabel ringkas, chip istilah kunci. Tautan "Tanya Amba tentang bagian ini" membuka tab Tanya dengan konteks bagian tersebut (butuh dukungan backend yang sama dengan tombol sumber).
- 14: pembaca PDF memakai komponen PDF yang sudah ada di dalam bingkai ink; kontrol halaman sebelumnya/berikutnya 52 dan penunjuk "Halaman x / n".
- 15: pemutar 16:9 berbingkai ink, bar waktu, tombol -10 dtk / kecepatan / +10 dtk. Pemutar yang sudah ada dipertahankan.

## 16 Bahas jawaban
Deretan nomor soal 44x44 yang bisa digeser (benar = biru, salah = vermilion, aktif = bayangan 3). Kartu soal, baris "Jawabanmu" dan "Jawaban benar" memakai OptionRow status salah/benar, kotak penjelasan berlatar mark, tombol Sebelumnya / Berikutnya.

## 17 Mulai uji
Stamp mapel, "Uji . Seri n", daftar aturan (jumlah soal **50**, sebagian soal dibuat AI dari materi, syarat skor 75 membuka seri berikutnya), dua kartu (skor terbaik, syarat buka), tombol "Mulai uji" dan "Latihan dulu". Angka 50 dan penjelasan AI diambil dari label di `statistik` dan `help-center`; ambang 75 diputuskan pemilik, dicek di server.

## 18 Pilih surah
Panel bawah (sheet) 640 tinggi di atas layar Tilawah yang digelapkan, pegangan, kolom cari, daftar surah tinggi 56 (nomor, nama, jumlah ayat, centang bila selesai, surah aktif berlatar mark). Daftar surah dibaca dari data yang sudah dipakai `speech/qur'an`.

## 19 Statistik progress
Pemilih mapel (4 tab bergambar cap, aktif = mark), nama mapel, dua kartu **Materi (10 soal)** dan **Ujian (50 soal)**: Terbaik, Rata-rata, Kali dikerjakan + bar rata-rata. Di bawahnya blok **"Saran untuk kamu"**: sampai 3 kartu (label kecil, satu kalimat, tombol 44 tinggi) yang **datang dari server** (`statistik.php`, aturan di BACKEND.md D). Kartu: Titik lemah (vermilionTint), Hampir terbuka (mark), Jaga ritme (putih). Tidak ada data cukup = blok tidak ditampilkan. Tombol memakai `aksi.rute` dari server.

## 20 Ubah email
Urutan MENGIKUTI SERVER (bukan kode ke email baru): **1 Kirim kode** (ke email SAAT INI, `send-verification-code.php`), **2 Masukkan kode** (`verify-code.php`, 6 digit, berlaku 5 menit, sekali pakai, `maxLength=6`), **3 Email baru** (`update-email.php` dengan `ticket` dari langkah 2, lihat BACKEND.md C1). Gambar menunjukkan langkah 2: email saat ini (baca saja), info "kode dikirim ke email saat ini", kolom kode, "Verifikasi kode", "Kirim ulang kode (0:42)" nonaktif selama hitung mundur (cooldown 60 dtk dari balasan server). Langkah 1: email saat ini + tombol "Kirim kode". Langkah 3: kolom email baru + "Simpan email baru". Layar 20 harus memakai `cooldown` dan `ttl` dari server, bukan angka tetap.

## 21 Ubah kata sandi
Tiga kolom (saat ini, baru, ulangi) dengan tombol mata 44. Validasi: minimal **8 karakter** dan harus beda dari yang lama; ketidakcocokan ditandai latar vermilionTint + ikon silang + teks (bukan warna saja). Diputuskan: minimal 8 di register, ubah sandi, dan reset; server juga memeriksa (lihat BACKEND.md C3).

## 22 Pengingat belajar
Sakelar utama (kartu mark) + tujuh baris hari: sakelar, nama hari, chip jam 44 tinggi (format 24 jam `HH.MM`, nonaktif = garis putus-putus `--.--`). Memakai logika penjadwalan notifikasi yang sudah ada.

## 23 Pusat bantuan
Akordeon FAQ (satu terbuka: header berlatar mark + bayangan, isi putih), kartu kontak "Belum terjawab?" dengan email dari kode dan tombol "Kirim email" (intent mailto). Isi FAQ tetap dari `help-center.tsx`; tambahan pertanyaan (streak/XP, Tilawah) perlu teks dari pemilik.

## 24 Kebijakan dan syarat
Satu layar dengan segmen dua tab. Teks asli dari `privacy-policy.tsx` dan `terms.tsx`; gambar hanya menunjukkan tata letak (judul bagian bernomor + paragraf).

## 25 Dialog konfirmasi
Komponen `InkDialog`: latar redup 62% ink, kartu paper berbingkai + bayangan 4, judul, satu kalimat, dua tombol sejajar (Batal putih, aksi vermilion). Dipakai untuk Hapus cache dan Keluar; kalimat Hapus cache perlu dicek ke perilaku asli.

## 26 Masuk  /  27 Daftar  /  28 Lupa kata sandi  /  29 Kata sandi baru
Maskot bulat 104 + judul. Masuk: spanduk status server (offline = vermilionTint + "Coba lagi"; saat memeriksa = spanduk mark "Memeriksa koneksi server..."), Email, Kata sandi + mata, "Lupa kata sandi?", tombol Masuk, "Belum punya akun? Daftar". Daftar: Nama pengguna, Email, Kata sandi (min 8). Lupa: ikon gembok dalam kotak mark, satu kolom email, "Reset kata sandi", "Kembali ke login". Baru: satu kolom, "Simpan dan masuk". Hapus emoji di teks "Server Offline".

## 30 Beranda mode gelap
Pembalikan token: paper #17161C, kartu #23222A, garis dan bayangan #F4F3EE, teks #F4F3EE, mute #A9A8B1, lintasan #3A3944. Warna aksen (vermilion, mark, biru) tidak berubah dan teks di atasnya tetap ink. Cap Tajwid berbalik jadi paper. Berlaku untuk semua layar lewat `useInk()` yang membaca ThemeContext.
