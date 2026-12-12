# Prompt untuk AI agent (paste utuh)

Kamu mengerjakan redesain total aplikasi Ambativasi (Expo SDK 54, React Native, Android) beserta backend PHP-nya (`ambativasi-api`). Desain sudah final dan disetujui pemilik. Tugasmu mengimplementasikannya persis, bukan menafsirkan ulang.

Baca berurutan sebelum menulis kode: `docs/redesign/README.md`, `DESIGN.md`, `SCREENS.md` (30 layar), `BACKEND.md`, `TASKS.md`; token ada di `src/theme/tokens.ts`. Baca juga dokumentasi Expo v54 sesuai `AGENTS.md`. Gambar acuan ada di `docs/redesign/ref/` (bila kosong, ikuti spesifikasi tertulis; jangan menebak warna, pakai token).

Aturan:
1. Kerjakan menurut urutan `TASKS.md`, mulai Fase 0 (backend) paralel dengan fondasi UI. Satu PR atau commit per kelompok, setiap selesai jalankan `npx tsc --noEmit` dan aplikasi harus tetap bisa dibuka.
2. Jangan ubah perilaku endpoint lama; tambahkan yang baru (BACKEND.md D) dan perbaiki yang ditandai di bagian C.
3. Semua request memakai `Authorization: Bearer <auth_token>` lewat satu `apiClient`. Simpan token di `expo-secure-store`.
4. Keputusan final yang tidak boleh diubah: streak naik bila 3 aktivitas harian tercapai; Uji terbuka di skor Latih >= 75 (dicek server); maskot dan asisten bernama "Amba"; kata sandi minimal 8 (klien dan server); Ubah email urutannya kirim kode ke email SAAT INI, masukkan kode, lalu email baru dengan ticket; saran Statistik dari server; sumber jawaban Tanya Amba dari katalog server dan tervalidasi.
5. Data di gambar (nama, XP, skor) hanya contoh. Placeholder `[TARGET]`, `[TANGGAL]` di dokumen hukum jangan diisi sendiri; tanyakan pemilik.
6. Jangan menambah fitur, warna, ikon, atau animasi di luar spesifikasi. Tanpa emoji. Benar/salah selalu memakai ikon, bukan warna saja. Target sentuh minimal 44.
7. Jangan menyalin isi `.env`, kunci, atau foto pengguna ke repo. Jangan commit `.env` dan `uploads/`.
8. Bila spesifikasi bertentangan dengan kode yang ada atau ada hal yang tidak jelas, berhenti dan tulis pertanyaannya di `docs/redesign/QUESTIONS.md`, lanjutkan bagian lain.
9. Setelah tiap kelompok layar: bandingkan dengan gambar acuan dan daftar periksa di `SCREENS.md`, lalu catat yang belum sesuai di `docs/redesign/PROGRESS.md`.
