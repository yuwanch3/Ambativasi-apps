# Ambativasi — Aplikasi Belajar Interaktif

**Ambativasi** adalah aplikasi mobile belajar yang menggabungkan **materi pembelajaran**, **latihan soal (ujian)**, dan **latihan membaca Al-Qur'an berbasis suara** dalam satu platform. Dibangun dengan **React Native (Expo SDK 54)** dan memanfaatkan **backend API + database terpusat** sehingga progres belajar tersinkron di semua perangkat. Tampilan memakai sistem desain **Tinta** dengan mode terang dan gelap.

> **Versi saat ini:** 1.2.7 · Package: `org.misa.ambativasi`

---

## Apa Itu Ambativasi?

Ambativasi adalah aplikasi belajar interaktif untuk materi teknis dan keagamaan yang dikemas ringkas, lengkap dengan:

- **Materi pembelajaran** dalam format PDF, video, dan teks interaktif.
- **Latihan soal dan ujian** dengan koreksi otomatis dan pembahasan jawaban.
- **Latihan membaca Al-Qur'an** dengan *speech recognition* (deteksi bacaan per kata).
- **Gamifikasi**: XP, level, streak, dan papan peringkat.
- **Asisten AI (Tanya Amba)** untuk menjawab pertanyaan materi dengan rujukan dari katalog server.
- **Pelacakan progres** dan pembagian progres belajar.

### Materi yang Tersedia

| Mata Pelajaran | Kategori |
|---|---|
| **Nihongo (Bahasa Jepang)** | N5 — kosakata, tata bahasa, latihan |
| **Chemical EOR** | Enhanced Oil Recovery — konsep dasar |
| **Petrofisika** | Fundamental dan seri lanjutan |
| **Tajwid Islam** | Surat Al-Fatihah dan kaidah bacaan |

---

## Fitur Utama

| Fitur | Deskripsi |
|---|---|
| **Materi Interaktif** | Teks ringkasan, PDF, dan video per bagian |
| **Latihan dan Uji** | Latihan 10 soal dan uji 50 soal; uji terbuka setelah skor Latih minimal 75 |
| **Tilawah** | Latihan melafalkan Juz Amma, koreksi per kata, pilih surah, dan pencatatan aktivitas |
| **Papan Peringkat dan XP** | Kompetisi antar pengguna, level, dan streak harian |
| **Tanya Amba** | Chat tanya-jawab materi dengan sumber dari katalog server; teks jawaban bisa dipilih dan tiap gelembung punya aksi salin, bagikan, dan hapus |
| **Statistik** | Statistik per mata pelajaran, rincian subtopik, dan saran belajar dari server |
| **Akun Aman** | Token di `expo-secure-store`, login dengan email **atau username**, daftar, lupa kata sandi, ubah email bertiket, ubah kata sandi |
| **Pengingat Belajar** | Jadwal pengingat tujuh hari (satu jam per hari), izin notifikasi, uji notifikasi, dan info zona waktu HP |
| **Bagikan Progres** | Kartu progres Tinta yang bisa dibagikan |
| **Multi Bahasa** | Indonesia dan English |
| **Tema** | Mode terang dan gelap |

---

## Instalasi dan Menjalankan

### Prasyarat

- Node.js (LTS) dan npm
- Expo CLI
- Perangkat Android/iOS dengan aplikasi **Expo Go**, atau emulator

### Langkah

```bash
# 1. Install dependency
npm install

# 2. Jalankan aplikasi
npx expo start
```

Kemudian pindai QR code dengan Expo Go (Android) atau tekan `a` untuk emulator Android.

### Pemeriksaan Kode

```bash
npx tsc --noEmit
npm run lint
```

### Build APK

Build APK hanya dilakukan lewat **GitHub Actions**, bukan di PC lokal:

- Buka **Actions → Build Android APK → Run workflow**, atau
- Dorong tag versi, misalnya `git tag v1.2.1 && git push origin v1.2.1`.

Hasil build berupa `Ambativasi-v<versi>.apk`, `Ambativasi.apk` (nama tetap untuk tautan stabil), dan `Ambativasi-v<versi>-source.zip` yang diunggah ke GitHub Release. Workflow juga memperbarui `release.json` di root repo (versi, ukuran, URL APK) sebagai cadangan metadata untuk landing page bila API GitHub kena batas laju.

Workflow selalu membangun **APK release** yang berdiri sendiri (bundle JavaScript ikut di dalam APK), sehingga tidak butuh Metro atau Expo Go. Bila secrets keystore belum diisi, APK ditandatangani dengan debug keystore bawaan template Expo; isi secrets `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, dan `ANDROID_KEY_PASSWORD` bila ingin tanda tangan rilis sendiri.

---

## Arsitektur dan Backend

- **Frontend:** React Native + Expo Router (file-based routing), Context API untuk tema, bahasa, chat, dan sesi.
- **Backend:** REST API berbasis PHP + MySQL, di-host di **InfinityFree** (`ambativasi.page.gd/ambativasi-api`).
- **Autentikasi:** Token disimpan di `expo-secure-store` dan dikirim sebagai `Authorization: Bearer <token>` pada setiap request.
- **Keamanan API:** Perlindungan anti-bot slowAES challenge, token sesi, dan validasi di sisi server.

### Struktur Folder Utama

```
app/
├── (tabs)/          # Beranda, Belajar, Tanya Amba, Peringkat, Saya
├── auth/            # Masuk, daftar, lupa kata sandi, kata sandi baru
├── belajar/         # Jalur, baca (ringkasan/PDF/video), soal, hasil, bahas, uji
├── saya/            # Pengaturan, profil, email, kata sandi, pengingat, bantuan, hukum
├── statistik/       # Statistik belajar per mata pelajaran
└── tilawah/         # Tilawah Juz Amma dan pilih surah
components/
├── ink/             # Sistem desain Tinta
├── soal/            # Komponen tipe soal
├── tilawah/         # Panel pilih surah
└── auth/            # Kerangka layar autentikasi
src/
├── data/            # Katalog mapel/seri/bagian, teks legal, data tilawah
├── services/        # apiClient, token/session, auth, progres, akun, profil
├── theme/           # Token dan useInk (warna/typografi)
├── hooks/           # useSession dan useProgres
└── utils/           # Kuis, learning, pengingat, tilawah, impor progres lama
```

---

## Changelog

### v1.2.7 (terbaru)

- **Ikon aksi chat lebih ringkas**: tombol salin, bagikan, dan hapus di bawah gelembung Tanya Amba diperkecil agar tidak mendominasi pesan. Tetap maksimal tiga aksi per gelembung.
- **Umpan balik pada ikon chat**: setelah ditekan, ikon salin/bagikan berubah menjadi ceklis sesaat (dengan animasi dan getaran halus) lalu kembali normal; tombol hapus memberi animasi tekan.
- **Soal campuran Arab lebih rapi**: potongan Arab di tengah kalimat tampil inline dengan font Arab dan arah RTL-nya sendiri, sehingga kalimat tetap utuh dan mengalir rata kiri; teks Arab penuh (ayat/contoh bacaan) tetap rata kanan RTL. Aturan yang sama berlaku untuk pilihan jawaban A–D.
- **Ukuran dan pembersihan "Hapus cache" lebih akurat**: perhitungan menyusuri seluruh subfolder cache, dan pembersihan melanjutkan walau satu berkas gagal dihapus, sehingga angkanya mendekati pengaturan Android.
- **Jadwal diverifikasi setelah disimpan**: aplikasi memeriksa bahwa jadwal benar-benar tersimpan di sistem dan menampilkan pesan bila gagal, bukan diam saja.
- **Daftar hari dirapikan**: nama hari (Senin–Minggu) pada layar Pengingat belajar kini rata tengah sehingga semua sejajar.
- **Layar Masuk dirapikan**: label kolom pertama kini "Email atau Username", dan pesan galat muncul tepat di bawah kolom kata sandi (tidak lagi berjarak jauh karena tautan "Lupa kata sandi?").

### v1.2.6

- **Masuk dengan email atau username**: kolom pertama di layar Masuk menerima keduanya (label "Email dan Username"), sehingga pengguna tidak perlu mengingat email yang dipakai saat mendaftar. Pesan galat membedakan "Password salah" dan "Email atau username tidak terdaftar". Server `login.php` menerima `identifier` sekaligus tetap kompatibel dengan payload `email` versi lama.
- **Notifikasi pengingat diperbaiki**: handler notifikasi dipasang agar pengingat tetap tampil (dengan suara `ding`) walau aplikasi sedang dibuka; izin notifikasi diminta dan statusnya ditampilkan; channel Android dibuat ulang (`v6`) supaya pengaturan suara benar; jadwal disinkronkan ulang saat aplikasi dibuka tanpa dialog izin.
- **Tombol "Tes notifikasi (5 detik)"** di layar Pengingat belajar untuk melihat langsung judul, isi, ikon, dan suara notifikasi. Layar itu juga menampilkan jumlah pengingat terjadwal dan zona waktu HP (mis. `WIB (GMT+7)`).
- **Ikon notifikasi baru** berupa siluet putih transparan 96×96, plus izin `SCHEDULE_EXACT_ALARM` agar alarm lebih tepat waktu di Android 12+.
- **Pembersihan suara**: `assets/sounds/click.mp3` yang tidak dipakai dihapus. Suara Tilawah (`button`, `success`, `error`) dan suara notifikasi (`ding`) tetap dipertahankan.
- **Gelembung chat Tanya Amba bisa dipilih dan diberi aksi**: teks pesan (pengguna maupun Amba) kini bisa ditekan lama untuk memunculkan menu bawaan Android (pilih teks, salin, dan lainnya). Di bawah setiap gelembung ada maksimal tiga tombol ikon: **salin**, **bagikan**, dan **hapus** (dengan dialog konfirmasi). Dependency `expo-clipboard` ditambahkan untuk menyalin teks.

### v1.2.5

- **adjust**
- Tidak ada perubahan fitur, tampilan, atau alur lain.

### v1.2.4

- **Lokalisasi penuh Indonesia / English**: seluruh layar, ringkasan materi, dokumen hukum (privasi & syarat), FAQ, dialog, toast, pesan error layanan, dan label aksesibilitas kini tersedia dalam dua bahasa. Nama mapel/seri/hari/tanggal, format angka, serta saran statistik dari server juga mengikuti bahasa aktif.
- **Mode gelap nyaman**: palet charcoal hangat (`#151419` / `#201F26` / teks `#E6E0D4`) menggantikan hitam pekat. Shadow, stamp, overlay, dan kartu ikut menyesuaikan. Tombol kirim chat kini kuning terang `#FFC94A` dengan teks gelap di semua tema.
- **Safe area bawah & keyboard di semua halaman**: `ScreenShell` menangani inset bawah secara konsisten; halaman bertab menyerahkan inset ke tab bar. Keyboard mendorong konten ke atas dan input yang fokus otomatis di-scroll ke area terlihat (chat, email, kata sandi, alarm, pencarian surah). Tab bar disembunyikan saat keyboard muncul.
- **Perbaikan UI**: logo Beranda diganti avatar pengguna (ikon default bila belum ada foto); angka ring `0/3` rata tengah. Kartu bagikan progres kini memakai foto profil, bukan maskot. Teks versi di Pengaturan tidak lagi tertutup navigasi. Foto profil: pratinjau + tombol "Pakai foto"/"Pilih ulang" sebelum diunggah. `ErrorBoundary` mengikuti tema dan bahasa.
- **Server**: `statistik.php` membaca `?lang=` dan meneruskan ke `progress_saran`; `chat-ai.php` memakai aturan bahasa dari aplikasi.

### v1.2.3

- **Riwayat layar tidak menumpuk lagi**: pindah ke tab Belajar dari Beranda kini memakai navigasi tab, bukan menumpuk layar baru di atas tab. Sebelumnya pola ini membuat rute tab yang sama bertumpuk dan tombol back memutar ulang halaman lama.
- **Selesai sesi kembali dengan memangkas riwayat**: tombol "Selesai" pada layar hasil kini memakai `dismissTo`, sehingga soal, hasil, dan pembahasan ditutup sekaligus menuju daftar seri.
- **Login dan logout membersihkan riwayat**: setelah masuk, riwayat layar auth dibuang; setelah keluar, seluruh layar lama ditutup dan aplikasi kembali ke layar Masuk. Tombol back di Beranda kini keluar dari aplikasi, bukan membuka layar sebelumnya.
- **Layar auth tidak bertumpuk**: daftar, lupa kata sandi, dan kata sandi baru kembali dengan `back` bila memungkinkan, atau mengganti layar bila dibuka langsung.
- **Rute awal tab**: aplikasi memakai `(tabs)` sebagai rute awal, sehingga aplikasi yang dibuka dengan sesi aktif tidak menyisakan layar Masuk di bawah Beranda.
- **Tanya Amba dari materi** memakai navigasi tab (`navigate`) agar tidak membuat salinan tab baru.

### v1.2.2

- **Perbaikan layar putih setelah Beranda tampil**: data progres dari server kini diperiksa bentuknya sebelum dipakai, dan pembacaan `progres.mapel` dibuat aman bila server membalas objek error. Sebelumnya balasan `{status:"error"}` tanpa field `mapel` memicu `TypeError` dan seluruh tampilan dilepas menjadi putih.
- **Wajib masuk sebelum memakai aplikasi**: aplikasi sekarang mengarahkan ke layar Masuk ketika belum ada sesi, sehingga Beranda tidak lagi memanggil API dengan token kosong.
- **Splash menunggu status sesi**: splash baru ditutup setelah sesi selesai dibaca, jadi tidak ada kedipan Beranda sebelum pindah ke layar Masuk.
- **Layar darurat**: kegagalan render sekarang menampilkan pesan kesalahan dan tombol "Coba lagi", bukan layar putih tanpa keterangan.
- **Server**: endpoint progres, statistik, aktivitas, tandai baca, catat sesi, catat tilawah, dan impor progres membalas HTTP 401 saat sesi tidak valid agar aplikasi otomatis kembali ke layar Masuk.

### v1.2.1

- **APK sekarang standalone**: build memakai APK release dengan bundle JavaScript di dalamnya, sehingga aplikasi bisa dipasang dan dibuka langsung tanpa Metro atau Expo Go.
- **Perbaikan workflow build**: build tidak lagi jatuh ke APK debug saat secrets keystore kosong, dan hasil APK diperiksa otomatis agar bundle JavaScript benar-benar ada.
- **versionCode Android** ditambahkan dengan pola `1.2.1` menjadi `10201` agar pembaruan APK bisa dipasang menimpa versi sebelumnya.

### v1.2.0

- **Redesain total sistem Tinta** pada seluruh aplikasi: latar kertas, tinta, aksen vermilion, tipografi Bricolage Grotesque, Figtree, dan Zen Maru Gothic, serta dukungan mode gelap.
- **Seluruh layar diperbarui** mengikuti alur baru: Beranda, Belajar, Jalur, Baca ringkasan, PDF, video, Soal, Hasil, Bahas jawaban, Tilawah, Pilih surah, Peringkat, Tanya Amba, Saya, Pengaturan, Ubah profil, Bagikan progres, Mulai uji, Statistik, Ubah email, Ubah kata sandi, Pengingat belajar, Pusat bantuan, Kebijakan dan syarat, serta layar autentikasi.
- **Alur belajar baru**: Latih memakai 10 soal, Uji memakai 50 soal, dan Uji terbuka setelah skor Latih minimal 75 yang dicek di server.
- **Hasil dan pembahasan**: hasil sesi disimpan ke server, pembahasan jawaban per nomor, dan progres/XP diperbarui otomatis.
- **Statistik dari server**: ringkasan materi dan ujian, rincian per subtopik, serta saran belajar yang dapat langsung membuka latihan atau uji.
- **Tilawah Juz Amma**: teks Arab memakai font AmiriQuran, panel pilih surah, penilaian bacaan per kata, serta pencatatan aktivitas dan XP.
- **Streak dan XP**: streak bertambah setelah tiga aktivitas harian; XP diberikan dari persentase jawaban benar dan bonus streak.
- **Akun lebih aman**: token disimpan di `expo-secure-store`, semua request memakai Bearer token, ubah email memakai tiket verifikasi tiga tahap, dan kata sandi minimal 8 karakter.
- **Pengingat tujuh hari**: satu jam per hari untuk Senin–Minggu, dengan migrasi otomatis dari pengaturan lama.
- **Impor progres lama**: riwayat latihan/ujian dari versi sebelumnya dipetakan ke katalog baru dan dikirim sekali ke server.
- **Backend baru**: endpoint progres, statistik, aktivitas, tandai baca, catat sesi, catat tilawah, impor progres, katalog sumber Tanya Amba, serta perbaikan keamanan leaderboard dan verifikasi email.
- **Build APK melalui GitHub Actions** dengan nama `Ambativasi-v1.2.0.apk` dan source zip `Ambativasi-v1.2.0-source.zip`.

### v1.1.2

- **Teks di percakapan AI Chat bisa disalin**: teks pada jawaban AI maupun pesan sendiri kini bisa ditekan lama untuk diblok/dipilih, lalu memunculkan menu bawaan HP (Salin, Bagikan, Pilih Semua).
- **Tautan di chat langsung bisa diklik**: URL pada jawaban AI tampil biru bergaris bawah dan saat ditekan membuka halamannya lewat browser in-app (tab Chrome di Android / lembar Safari di iOS) — posisi percakapan tetap tersimpan karena aplikasi tidak tertutup.
- **Jawaban terpilih warnanya biru**: opsi soal yang dipilih pada latihan soal dan ujian di seluruh materi (Bahasa Jepang, Tajwid, Petrofisika, Chemical EOR) kini menampilkan warna biru menggantikan hijau, lebih seragam dengan tema aplikasi.
- **Perapian kecil**: ucapan streak di halaman Beranda tidak lagi memakai emoji, plus penataan impor dan format kode.

### v1.1.1

- **Ikon Ambativasi diperbarui**: ikon baru kini digunakan pada loading/splash screen, halaman Login dan Register, serta ikon aplikasi Android.

### v1.1.0

- **Layout lebih fleksibel dan proporsional di semua HP Android**: berbagai elemen (Streak Card di Beranda, statistik gabungan, teks surah Al-Qur'an, modal crop foto profil) kini menyesuaikan lebar layar secara otomatis — tidak lagi ke-geser/terpotong/tertutup di layar kecil maupun besar.
- **Tampilan PDF materi tidak lagi terpotong**: viewer PDF kini memenuhi area konten secara proporsional (sebelumnya memakai tinggi layar penuh sehingga bagian bawah bisa terpotong oleh nav bar HP).
- **Form login/daftar/reset tidak tertutup keyboard**: halaman auth kini bisa di-scroll dan konten diangkat otomatis saat keyboard muncul di layar kecil.
- **Halaman Al-Qur'an (Tilawah) rapi di HP ber-notch**: konten menyesuaikan area aman atas (status bar/notch) secara dinamis, dan panel surah tidak lagi terpotong.
- **Kolom chat AI tidak lagi tertutup keyboard**: saat mengetik pesan di halaman AI Chat, kolom input beserta tombol kirim kini terangkat otomatis di atas keyboard (diperbaiki untuk Android modern yang edge-to-edge).
- **Kolom chat AI disempurnakan**: penyesuaian tata letak area chat agar lebih rapi saat keyboard muncul, plus perapihan struktur navigasi (layout) aplikasi.

### v1.0.9

- **Tombol logout Sidebar selalu di atas tab navigasi HP**: posisi tombol logout kini menyesuaikan inset bawah layar (system navigation bar) di semua halaman — tidak lagi tertutup/bentrok dengan navigasi bawaan HP saat membuka sidebar di halaman tanpa tab bar (materi, ujian, pusat bantuan, profil, dll).
- **Posisi tombol logout di halaman utama dan Pengaturan dirapikan**: pada halaman dengan tab navigasi (Beranda, AI Chat, dsb) tombol logout kini duduk tepat di atas tab bar dengan jarak yang pas (tidak terlalu ke atas), karena tab bar sendiri yang menangani inset bawah layar.
- **Data belajar terpisah per akun**: jumlah subject, streak day, dan learning progress kini disimpan khusus per akun (mirip riwayat chat AI) — ganti akun tidak menampilkan data akun lain; data lama otomatis dimigrasi ke akun aktif.

### v1.0.8

- **Tipe soal AI baru: Multiple Choice**: menggantikan tipe "Full" di seluruh materi dan ujian (Bahasa Jepang, Tajwid, Petrofisika, Chemical EOR). Setiap soal multiple choice memiliki **2–3 jawaban benar** dari 4 opsi A/B/C/D — pengguna mengetuk beberapa opsi sekaligus (toggle), dan dinilai benar hanya jika semua jawaban benar terpilih.
- **Keterangan tipe terlihat di soal**: badge "MULTIPLE_CHOICE" ditampilkan di kartu soal seperti tipe lain, plus petunjuk "Pilih 2-3 jawaban yang benar dari opsi di bawah".
- **Bahasa mengikuti materi**: soal multiple choice ditulis dalam bahasa pengantar materi yang dipilih (mis. Bahasa Jepang tetap dengan istilah/aksara Jepang sesuai materinya), bukan paksaan skrip asli.
- **Chat AI terpisah per akun**: riwayat chat asisten AI kini disimpan khusus per akun (berdasarkan ID pengguna). Ganti akun → riwayat akun sebelumnya tidak ikut tampil; data lama otomatis dimigrasi ke akun aktif.

### v1.0.7

- **Halaman Pusat Bantuan / FAQ baru**: daftar pertanyaan umum yang relevan dengan aplikasi (cara belajar, latihan soal, fitur AI, tilawah, ubah email/kata sandi, dsb). Ketuk pertanyaan untuk melihat jawabannya, plus kartu **"Ajukan Pertanyaan"** untuk menghubungi tim dukungan via email `ambativasi2829@gmail.com`.
- **Halaman Kebijakan Privasi baru**: dokumen resmi 11 pasal (pengumpulan data, keamanan, kode verifikasi, pihak ketiga, layanan AI, hak pengguna, kontak) yang relevan dengan sistem Ambativasi.
- **Halaman Syarat dan Ketentuan baru**: dokumen resmi 11 pasal (akun, penggunaan yang diizinkan, kekayaan intelektual, batasan tanggung jawab, dll).
- **Semua halaman baru mendukung tema gelap/terang dan multi-bahasa (Indonesia/English)**, lengkap dengan Navbar dan Sidebar — tombol kembali memakai bawaan sistem HP.
- **Menu Pengaturan diperbarui**: "Pusat Bantuan / FAQ" dan "Kebijakan Privasi" kini membuka halaman penuh, serta menu baru **"Syarat dan Ketentuan"**. Modal FAQ dan privasi lama dihapus.
- **Halaman Ubah Email dan Kata Sandi dirapikan**: layout konten di tengah layar, keterangan di atas form, tanpa tombol kembali custom, plus **modal peringatan** di tiap langkah (bukan toast).
- **Progress ubah email tersimpan sementara**: bila pengguna kembali di tengah alur (email lama → kode verifikasi → email baru), saat membuka lagi lanjut dari tahap terakhir — tidak perlu mengulang dari awal.

### v1.0.6

- **Ubah Email dan Kata Sandi di halaman terpisah**: menu "Ubah Email" dan "Ubah Kata Sandi" di Pengaturan kini membuka halaman khusus (bukan modal) lengkap dengan Navbar, Sidebar, tema gelap/terang, dan multi-bahasa.
- **Verifikasi identitas saat ubah email**: pengguna memasukkan email terdaftar, lalu sistem mengirim **kode verifikasi 6 digit** ke email tersebut (berlaku 5 menit, sekali pakai) sebagai konfirmasi sebelum email diganti.
- **Proteksi anti-spam kirim kode**: jeda minimal 60 detik antar pengiriman kode verifikasi — tidak bisa di-spam.
- **Ubah kata sandi lebih aman**: form kata sandi lama → baru + konfirmasi dengan validasi panjang (min. 8 karakter), kecocokan, dan beda dari kata sandi lama.
- **Pembersihan berkas suara yang tidak terpakai**: file `alert.mp3`, `correct.mp3`, `navigate.mp3`, `wrong.mp3` dihapus beserta kode `playAlert/playCorrect/playNavigate/playWrong` agar aplikasi lebih ringan.

### v1.0.5

- **Navigasi surat dan ayat baru di fitur Speech Al-Qur'an**: header dengan panah ‹ › untuk berpindah surat, plus dropdown pilih surat dan pilih ayat langsung dari atas — mengikuti tema gelap/terang dan multi-bahasa.
- **Menu Materi Tajwid Al-Fatihah dirapikan**: klik "Buka Materi PDF (materi tajwid)" kini langsung membuka file PDF tanpa dropdown bertingkat (membersihkan sisa kode dari materi Bahasa Jepang).
- **Perbaikan sumber materi PDF Chemical EOR Polimer** (`Mobility Ratio, HPAM & Sweep Efficiency`) ke file Google Drive yang valid — viewer PDF langsung terbuka tanpa unduhan rusak.
- **Pembersihan berkas suara**: memastikan seluruh file sound di `assets/sounds` benar-benar terpakai (efek tombol, kuis, dan notifikasi aplikasi).

### v1.0.4

- **Pembaruan versi** ke 1.0.4 (build 2026).
- **Autentikasi token** pada semua request API (`Authorization: Bearer <token>`) — sesi login lebih aman dan konsisten.
- **Perbaikan sesi login**: `auth_token`, username, dan email kini tersimpan utuh saat login.
- **Pembersihan kode**:
  - Hapus file data yang tidak terpakai (`materiChemicalEor.ts`).
  - Hapus *header development* `ngrok-skip-browser-warning` di halaman profil dan pengaturan.
- **Penamaan komponen sesuai standar React** (komponen PDF diubah ke penamaan kapital) — memenuhi aturan *rules-of-hooks*.
- **Perbaikan hook speech recognition**: pemanggilan `useSpeechRecognitionEvent` dipindah ke atas *early return* — mencegah pelanggaran urutan hooks.
- **Migrasi backend** dari localhost ke server InfinityFree (`ambativasi.page.gd`).
- **Penyempurnaan konfigurasi**: file `.gitattributes` agar line-ending kode konsisten lintas platform.
- **Perbaikan crash saat membuka aplikasi** (`ClassNotFoundException: AnyTypeCache`): dependency `expo-asset` kini di-pin ke `~12.0.13` (SDK 54), mencegah npm menaikkan versi SDK 55 secara tidak sengaja lewat `expo-audio`.

### v1.0.3

- Migrasi lengkap fitur voice recognition.
- Perombakan logic soal dan materi (update besar).

---

## Teknologi

- **React Native 0.81** · **Expo SDK 54** · **Expo Router 6**
- React 19, TypeScript 5.9
- `expo-secure-store`, `expo-speech-recognition`, `expo-notifications`, `expo-image-picker`, `expo-image-manipulator`, `react-native-view-shot`, `react-native-svg`
- `@react-native-async-storage/async-storage`, `react-native-toast-message`
- Backend: PHP + MySQL (InfinityFree)

---

## Lisensi

Proyek bersifat privat. Tidak boleh didistribusikan ulang tanpa izin pemilik.
