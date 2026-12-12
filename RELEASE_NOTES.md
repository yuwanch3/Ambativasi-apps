## Ambativasi v1.2.2

- **Perbaikan layar putih**: setelah Beranda tampil, aplikasi bisa berubah putih dan tidak bisa disentuh karena data progres dari server tidak sesuai bentuk lalu memicu `TypeError`. Data kini diperiksa sebelum dipakai, dan tampilan tidak lagi dilepas saat ada kesalahan.
- **Wajib masuk dulu**: bila belum ada sesi, aplikasi langsung membuka layar Masuk, sehingga Beranda tidak memanggil API dengan token kosong.
- **Splash menunggu sesi**: splash baru ditutup setelah status login diketahui, jadi tidak ada kedipan Beranda sebelum pindah ke layar Masuk.
- **Layar darurat**: kesalahan render menampilkan pesan dan tombol "Coba lagi", bukan layar putih tanpa keterangan.
- **Server**: endpoint progres, statistik, aktivitas, tandai baca, catat sesi, catat tilawah, dan impor progres kini membalas HTTP 401 saat sesi tidak valid.

APK dan source ZIP tersedia di bawah. Pasang versi ini menimpa 1.2.1.
