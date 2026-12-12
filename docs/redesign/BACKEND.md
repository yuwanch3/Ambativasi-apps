# BACKEND.md  (kontrak API + perubahan yang wajib)

Sumber: `ambativasi-api` (PHP 8 + MySQL, mysqli, PHPMailer, Gemini). Dibaca penuh. Semua endpoint JSON, CORS `*`, balasan selalu HTTP 200 kecuali 401 di endpoint AI. Format balasan: `{status, success, message, ...}`.

## A. Yang sudah ada (JANGAN diubah perilakunya, hanya dipanggil dari UI baru)

| Endpoint | Metode | Input | Output penting | Dipakai layar |
|---|---|---|---|---|
| `cek-status.php` | GET (`email` opsional) | - | `success`, `timestamp` | 26 spanduk server offline, tombol "Coba lagi" |
| `login.php` | POST JSON | `email`, `password` | `user{id,username,email,profile_image,auth_token}` | 26 |
| `register.php` | POST JSON | `username`,`email`,`password` | `success`,`message` (TIDAK auto-login, arahkan ke Masuk) | 27 |
| `forgot-password.php` | POST JSON | `email` | kirim email berisi link `reset-redirect.php` lalu deep link `ambativasi://auth/reset-password?email=&token=`. Token 30 menit, jeda 60 dtk per email | 28 |
| `update-password.php` | POST JSON | `email`,`password`,`token` | `success` | 29 (email+token dari deep link) |
| `change-password.php` | POST JSON | `email`,`old_password`,`new_password` | `success` | 21 |
| `send-verification-code.php` | POST JSON | `email` | `cooldown`(60), `ttl`(300). Kode 6 digit **dikirim ke email SAAT INI/lama** | 20 langkah 1 |
| `verify-code.php` | POST JSON | `email`,`code` | `success`. Kode sekali pakai, 5 menit | 20 langkah 2 |
| `update-email.php` | POST JSON | `current_email`,`new_email` | `success` | 20 langkah 3 |
| `update-username.php` | POST form/JSON | `email`,`new_username` | `username` | 10 Ubah profil |
| `upload-profile.php` | POST multipart | `email`, `image` (jpg/png/webp) atau `action=delete` | `profile_image` path | 10 |
| `get-profile.php` | GET | `email` | `username,email,profile_image` | 8 Saya |
| `get-leaderboard.php` | GET | `email`,`limit`(<=100) | `leaderboard[]{rank,username,email,profile_image,total_xp,level}`, `me` | 6 Peringkat |
| `submit-xp.php` | POST JSON | `email`,`correct`,`total`,`streak` | `total_xp`,`level`,`xp_gained` | 4 Hasil |
| `generate-soal.php` | POST JSON, **Bearer** | `sumberData`,`jumlahSoal`(1..100),`bahasaSoal`,`ringkasanMateri` | daftar soal | 3 Soal, 17 Mulai uji |
| `chat-ai.php` (= `asisten-ai.php`, salinan identik) | POST JSON, **Bearer** | `messages[{role,content}]`,`context{subject,topic}` | `reply` | 7 Tanya Amba |

Auth: `Authorization: Bearer <auth_token>`. `resolve_user()` memakai token bila ada, kalau tidak ada jatuh ke `email`. Satu token per akun (login baru mematikan sesi lama). Level = `floor(xp/500)+1`. XP per sesi = persen benar (min 1) + bonus 25 bila `streak>=7` sekali per hari.

Aplikasi WAJIB mengirim Bearer di semua request. Jangan kirim `email` saja.

## B. Keputusan pemilik yang harus masuk ke backend

1. **Target harian = 3 aktivitas, streak naik bila tercapai.** Aktivitas = menyelesaikan salah satu: Baca (tandai selesai), Latih, Uji, Tilawah satu sesi. Hari dihitung zona Asia/Jakarta. Saat ini `streak` dikirim klien ke `submit-xp.php` (bisa dipalsukan, dan tidak ada penyimpanan). Harus pindah ke server.
2. **Uji terbuka bila skor Latih terbaik pada seri itu >= 75.** Konstanta tunggal `UJI_BUKA_SKOR = 75` di server dan di `tokens`/config aplikasi. Server yang memutuskan.
3. **Kata sandi minimal 8** di register, ubah sandi, dan reset. Server belum memeriksa panjang sama sekali. Tambahkan di `register.php`, `change-password.php`, `update-password.php`. Pesan: "Kata sandi minimal 8 karakter."
4. **Maskot dan asisten bernama "Amba"** (sementara). Ganti string UI dan `systemPrompt` di `chat-ai.php`.
5. **Statistik cerdas**: saran per akun dihitung server dari riwayat. Lihat D.
6. **Tanya Amba dengan banyak sumber**: lihat E.

## C. Perbaikan keamanan dan bug yang ditemukan (kerjakan sebelum rilis)

1. **Ubah email tidak benar-benar terlindungi.** `update-email.php` tidak memeriksa bahwa kode sudah diverifikasi; siapa pun yang punya token bisa langsung mengganti. Perbaikan: `verify-code.php` yang sukses menulis `email_change_ticket` (acak 32 byte, berlaku 10 menit, terikat `user_id`) dan mengembalikannya; `update-email.php` wajib menerima `ticket`, mencocokkan, lalu menghapusnya. Kolom baru di `users`: `email_change_ticket`, `email_change_expires`.
2. **Urutan Ubah email di UI mengikuti server**: (1) kirim kode ke email SAAT INI, (2) masukkan kode, (3) isi email baru lalu simpan. Desain layar 20 sudah diubah begitu. Jangan buat alur "kode ke email baru".
3. **Percobaan kode tak dibatasi.** Kode 6 digit dapat ditebak. Tambah hitung salah di `verification_codes` (kolom `attempts`), hapus kode setelah 5 kali salah.
4. **`get-leaderboard.php` membocorkan email semua pengguna.** Hapus `email` dari tiap entri kecuali `me`; klien memakai `rank` dan `username`. Layar Peringkat tidak menampilkan email.
5. **`forgot-password.php` membocorkan apakah email terdaftar** (pesan berbeda). Samakan pesannya: "Jika email terdaftar, instruksi dikirim." UI layar 28 memakai kalimat itu.
6. **`submit-xp.php` memercayai klien** (`correct`,`total`,`streak`). Minimal: batasi `total` ke {10,50}, `correct<=total`, hapus `streak` dari input (hitung di server). Ideal: server menyimpan soal yang dibuat dan menilai sendiri.
7. **Salinan ganda** `chat-ai.php` dan `asisten-ai.php`. Pertahankan satu (`chat-ai.php`), arahkan yang lama ke yang baru.
8. **`.env` ikut di zip yang dikirim.** Isinya kunci Gemini dan sandi SMTP. Anggap bocor bila pernah dibagikan: putar (rotate) `GEMINI_API_KEY` dan App Password Gmail. Folder `uploads/` juga berisi foto pengguna; jangan dimasukkan ke repo.
9. `register.php` tidak membatasi panjang/karakter `username`. Batasi 3 sampai 24 karakter.

## D. Endpoint BARU: progres, harian, statistik

Tabel baru (buat dengan pola `CREATE TABLE IF NOT EXISTS` di `db.php`):

```sql
hasil_sesi(id, user_id, mapel, seri, mode ENUM('latih','uji'), subtopik NULL,
           benar INT, total INT, skor TINYINT, dibuat_at DATETIME,  KEY(user_id,mapel,seri,mode))
aktivitas_harian(user_id, tanggal DATE, jumlah TINYINT, PRIMARY KEY(user_id,tanggal))
langkah_selesai(user_id, mapel, seri, bagian ENUM('baca'), selesai_at, PRIMARY KEY(user_id,mapel,seri,bagian))
user_streak(user_id PRIMARY KEY, streak INT, terpanjang INT, tanggal_terakhir DATE)
```

Endpoint (semua Bearer, balasan standar):

- `POST catat-sesi.php` `{mapel, seri, mode, benar, total, subtopik?}` : simpan `hasil_sesi`, tambah XP (aturan lama, tanpa input streak), tambah `aktivitas_harian`, perbarui streak. Balasan: `xp_gained,total_xp,level,aktivitas_hari_ini,target:3,streak,uji_terbuka(bool)`. Menggantikan `submit-xp.php` (biarkan yang lama hidup untuk aplikasi versi lama).
- `POST tandai-baca.php` `{mapel, seri}` : isi `langkah_selesai`, hitung sebagai satu aktivitas (maksimal satu kali per seri per hari).
- `GET progres.php` : balasan `{streak, aktivitas_hari_ini, target:3, mapel:[{mapel, seri:[{seri, baca:bool, latih_terbaik, uji_terbaik, uji_terbuka}]}]}`. Dipakai Beranda, Belajar, Jalur.
- `GET statistik.php?mapel=` : per mapel `{materi:{terbaik,rata2,kali}, ujian:{terbaik,rata2,kali}, per_subtopik:[{nama,rata2,kali}]}`, ditambah `saran:[...]` (di bawah). Dipakai layar 19.
- `GET aktivitas.php?hari=7` : daftar tanggal + jumlah untuk grafik/ritme.

**Aturan saran (deterministik, di server, maksimal 3, urut prioritas)**. Tiap saran: `{kode, judul, teks, aksi:{label, rute}}`.
1. `titik_lemah`: subtopik dengan rata-rata terendah (<65) dari minimal 3 percobaan pada 14 hari terakhir. Aksi: Latih subtopik itu.
2. `hampir_terbuka`: skor Latih terbaik antara 60 dan 74 pada seri yang Uji-nya masih terkunci. Aksi: Latih seri itu.
3. `uji_siap`: Uji terbuka tetapi belum pernah dikerjakan. Aksi: Mulai uji.
4. `jaga_ritme`: aktivitas hari ini < 3 dan streak > 0 (menyelamatkan streak, tampil sore/malam waktu Jakarta). Aksi: lanjutkan langkah berikutnya di Jalur.
5. `kembali_belajar`: tidak ada aktivitas >= 3 hari. Aksi: buka langkah terakhir.
6. `ujian_menurun`: rata-rata 3 Uji terakhir turun >= 10 poin dari 3 sebelumnya. Aksi: Baca ulang seri itu.
Tanpa data cukup: jangan tampilkan kartu saran (kosong lebih baik daripada menebak). Teks bisa dihaluskan Gemini nanti, tetapi pemilihan saran tetap dari aturan di atas, bukan dari LLM.

Migrasi: data progres lama di perangkat (AsyncStorage) diunggah sekali saat versi baru pertama kali login (`POST impor-progres.php`), lalu dihapus lokal.

## E. Tanya Amba: sumber jawaban banyak dan terverifikasi

Masalah: `chat-ai.php` hanya mengembalikan `reply`. Sumber banyak (4 mapel, tiap mapel beberapa seri, tiap seri beberapa bagian) sehingga model tidak boleh mengarang tautan.

Desain:
1. **Katalog sumber di server** (tabel `sumber_materi` atau file JSON yang dibaca server):
   `id` (mis. `petrofisika.seri2.wettability`), `mapel`, `seri`, `bagian`, `judul`, `kata_kunci[]`, `ringkasan` (1 sampai 3 kalimat). Satu baris per bagian yang bisa dibuka di aplikasi. `subtopik.php` sudah punya daftar subtopik per seri; jadikan itu titik awal katalog.
2. **Retrieval sebelum menjawab**: server memilih maksimal 5 kandidat dari katalog (pencocokan kata kunci + `context.subject/topic`; boleh diganti embedding nanti). Hanya kandidat ini yang dimasukkan ke prompt.
3. **Prompt**: jawab hanya berdasar pengetahuan umum yang konsisten dengan kandidat; model WAJIB mengembalikan JSON `{reply, sumber_ids:[...]}` memakai `responseMimeType: application/json`. `sumber_ids` hanya boleh berisi id dari kandidat.
4. **Validasi**: server membuang id yang tidak ada di katalog, lalu membalas

```json
{"success":true,"reply":"...","sumber":[
  {"id":"petrofisika.seri2.wettability","mapel":"petrofisika","seri":2,"bagian":"wettability","judul":"Seri 2 · Wettability"}
]}
```
   Tanpa sumber yang valid: `sumber: []` (jangan karang).
5. **Klien**: tombol "Buka: {judul}" untuk tiap item `sumber` (maksimal 3 ditampilkan, sisanya "Lainnya (n)"). Rute: `/belajar/{mapel}/{seri}/{bagian}`. Bila `sumber` kosong atau tidak ada, tombol tidak dirender. Tautan "Tanya Amba tentang bagian ini" di layar 13 mengirim `context{subject:mapel, topic:judul}` dan id bagian sebagai `fokus_id`; server menaruhnya sebagai kandidat pertama.
6. Persona: ganti nama di `systemPrompt` menjadi Amba. Tetap hanya topik belajar.
7. Batas: maksimal 20 pesan riwayat per permintaan, dan batas permintaan per pengguna per menit (mis. 10) karena memakai kuota berbayar.

## F. Catatan integrasi klien (`src/services`)
- Satu `apiClient.ts`: `BASE_URL` dari `.env` (`EXPO_PUBLIC_API_URL`), tambah header Bearer otomatis, tangani 401 dengan logout dan arahkan ke Masuk, tangani jaringan gagal dengan spanduk layar 26.
- Server offline: panggil `cek-status.php` sebelum login dan saat tombol "Coba lagi".
- Jangan simpan kata sandi. Simpan `auth_token` di `expo-secure-store`, bukan AsyncStorage.
