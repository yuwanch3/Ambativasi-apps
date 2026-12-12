# Urutan kerja

## Fase 1, fondasi (belum ada layar yang berubah)
1. Pasang `react-native-svg`, `expo-font`, `@expo-google-fonts/{bricolage-grotesque,figtree,amiri,zen-maru-gothic}`, set ikon garis (mis. `lucide-react-native`). Salin `src/theme/tokens.ts`. **Selesai bila**: font termuat sebelum layar pertama, `tsc` bersih.
2. Buat `components/ink/*` sesuai DESIGN.md dengan halaman contoh `app/_dev/ink.tsx` yang menampilkan semua komponen dan statusnya. **Selesai bila**: halaman contoh cocok dengan `ref/sistem.png` di 360dp.
3. Buat `TabBar` 5 tab dan `ScreenShell` baru. Jangan hapus yang lama dulu.

## Fase 2, alur inti
4. Beranda. 5. Struktur rute `app/belajar/...` dan layar Jalur (baca bab/seri dari `src/data`). 6. Layar Soal generik, pindahkan logika dari `latihanSoal.tsx` ke komponen per tipe, jalankan untuk satu mapel dulu (Petrofisika). 7. Hasil. 8. Ulangi Soal untuk mapel lain, lalu hapus `app/ujian/*` dan `app/materi/*` yang sudah tergantikan.
**Selesai fase bila**: pengguna bisa Beranda -> Jalur -> Baca/Latih/Uji -> Hasil di semua mapel, XP dan streak tetap tersimpan seperti sebelumnya.

## Fase 3, sisanya
9. Tilawah. 10. Peringkat. 11. Tanya Amba (tombol sumber disembunyikan sampai backend siap). 12. Saya, Pengaturan, Ubah profil, Bagikan progres (layar 8 sampai 11). 13. Seluruh layar tambahan 12 sampai 29 di SCREENS.md (Belajar, Baca/PDF/Video, Bahas jawaban, Mulai uji, Pilih surah, Statistik, Ubah email/sandi, Pengingat, Bantuan, Dokumen, Dialog, Masuk/Daftar/Lupa/Reset), satu PR per kelompok. 14. Mode gelap (`inkDark`). 15. Hapus `Navbar`, `Sidebar`, `ScreenShell` lama, `LevelCard`, ikon PNG mapel.

## Fase 4, poles
16. Animasi cincin dan cap, haptic, ekspresi maskot, uji di beberapa ukuran layar Android.

## Pertanyaan yang harus dijawab pemilik sebelum fase 2
- Streak dihitung dari satu aktivitas atau target harian penuh (3)?
- Uji selalu terbuka atau butuh Latih skor >= 75?
- Nama maskot.


## Fase 0 (BACKEND dulu, lihat BACKEND.md)
0a. Bagian C (keamanan dan bug): ticket ubah email, batas percobaan kode, hapus email dari leaderboard, pesan lupa sandi seragam, validasi submit-xp, min 8 kata sandi, satu endpoint chat.
0b. Bagian D: tabel `hasil_sesi`, `aktivitas_harian`, `langkah_selesai`, `user_streak`; endpoint `catat-sesi`, `tandai-baca`, `progres`, `statistik` (dengan `saran`), `aktivitas`, `impor-progres`.
0c. Bagian E: katalog `sumber_materi`, retrieval, balasan `sumber[]` tervalidasi.
0d. Putar kunci Gemini dan sandi SMTP (file `.env` sempat ikut di zip).
Aplikasi baru boleh dikerjakan paralel dengan stub; versi lama tetap berjalan karena endpoint lama tidak dihapus.

## Keputusan pemilik (final)
Streak = target harian 3 aktivitas. Uji terbuka di skor Latih 75. Maskot/asisten "Amba". Kata sandi min 8. Statistik punya saran cerdas dari server. Tanya Amba punya banyak sumber tervalidasi.
