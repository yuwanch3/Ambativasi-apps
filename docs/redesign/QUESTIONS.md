# Pertanyaan dan keputusan yang perlu dikonfirmasi pemilik

Diperbarui: 11 Desember 2026. Pekerjaan tetap dilanjutkan pada bagian lain sambil menunggu jawaban.

1. **Kontradiksi README vs BACKEND.** `README.md` melarang mengubah backend/API, tetapi prompt pemilik dan `BACKEND.md` mewajibkan perubahan backend (keamanan, progres, katalog sumber). Keputusan sementara: mengikuti `BACKEND.md`; endpoint lama tetap hidup dan perilakunya tidak dihapus.
2. **Placeholder dokumen legal.** `[TARGET]` dan `[TANGGAL]` di kebijakan privasi/syarat belum diisi. Sesuai instruksi, tidak diisi tanpa data dari pemilik.
3. **Jumlah soal Uji = 50.** `SCREENS.md` menyebut 50 soal, sedangkan alur lama membuat 10 soal per permintaan. Implementasi sekarang benar-benar meminta 50 soal ke `generate-soal.php`. Perlu konfirmasi bila kuota/biaya Gemini terlalu besar.
4. **Aktivitas Tilawah.** `BACKEND.md` mewajibkan "Tilawah satu sesi" sebagai aktivitas, tetapi `catat-sesi.php` hanya menerima `mode=latih|uji` dan `submit-xp.php` menolak total selain 10/50 (total kata Tilawah tidak selalu 10/50). Sementara ditambahkan `catat-tilawah.php`: satu sesi = satu aktivitas harian + XP persen kata benar (aturan XP sama). Mohon konfirmasi apakah Tilawah sebaiknya hanya menambah aktivitas tanpa XP, atau memakai endpoint lain.
5. **Aset maskot/ekspresi.** Repo hanya punya `assets/images/icon-keren.png`; belum ada aset ekspresi maskot (senang, berpikir, dll.) sesuai Fase 4. Sementara memakai aset yang ada.
6. **Versi rilis.** `app.json` dan `package.json` dinaikkan ke `1.2.0` agar tidak menimpa rilis `v1.1.2`. Mohon konfirmasi nomor versi final.
7. **Label tombol Beranda.** Teks "Lanjut: {seri terakhir}" mengikuti spesifikasi; bila ingin label lain (mis. nama bagian), perlu teks final.
8. **Teks FAQ resmi.** FAQ layar 23 sudah ditulis ulang dari `help-center.tsx`; pertanyaan resmi soal streak/XP belum ada teksnya dari pemilik. Tilawah sudah ditambahkan dengan kalimat sementara.
9. **Mode gelap.** `ThemeContext` lama menyimpan `setting_theme` dengan nilai `terang|gelap|sistem`. Layar baru memakai `useInk()`; nilai lama tetap kompatibel, tetapi kontras tiap layar baru perlu dicek di perangkat.
10. **Kode sumber zip.** Workflow Actions mengecualikan `.env`, `uploads/`, `android/`, `ios/`, dan `node_modules`. Bila ingin Android native ikut di zip sumber, beri tahu.
11. **Penampil PDF.** Layar Baca memakai penampil Google tanpa kontrol halaman (perilaku lama). Bila ingin kontrol halaman/unduh di dalam aplikasi, perlu keputusan desain dan kemungkinan paket baru.
12. **Migrasi pengingat.** Model lama mendukung sampai 3 jam harian; layar 22 memakai satu jam per hari selama seminggu. Saat pertama dibuka, jam lama yang aktif dipakai untuk semua hari. Bila pengguna lama membutuhkan beberapa jam per hari, model baru perlu disesuaikan.
13. **Rute lama yang dihapus.** `/speech`, `/profile`, `/pengaturan`, `/change-email`, `/change-password`, `/help-center`, `/privacy-policy`, `/terms`, `/share-progress`, serta seluruh `/materi/**` dan `/ujian/**` sudah dihapus/diganti. Bila ada tautan luar/deep link yang masih memakai rute itu, perlu pengalihan khusus.

## Keputusan yang sudah final (dari pemilik)
- Streak naik setelah 3 aktivitas harian.
- Uji terbuka pada skor Latih >= 75, dicek server.
- Maskot/asisten bernama **Amba**.
- Kata sandi minimal 8 karakter.
- Ubah email: kode ke email **saat ini** -> masukkan kode -> email baru dengan tiket.
- Saran Statistik datang dari server.
- Tanya Amba memakai katalog sumber tervalidasi di server.
- Build APK hanya lewat GitHub Actions; tidak build di PC lokal.
