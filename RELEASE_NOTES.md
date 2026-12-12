## Ambativasi v1.2.1

- **APK kini standalone**: build memakai APK release dengan bundle JavaScript di dalamnya, jadi aplikasi bisa dipasang dan dibuka langsung tanpa Metro atau Expo Go. Versi 1.2.0 yang beredar sebelumnya adalah APK debug yang masih membutuhkan server pengembangan, jangan dipakai.
- **Perbaikan workflow build**: build tidak lagi turun ke APK debug ketika secrets keystore kosong, dan hasil APK diverifikasi otomatis agar bundle JavaScript benar-benar tertanam.
- **versionCode Android** memakai pola versi, `1.2.1` menjadi `10201`, supaya pembaruan APK dapat dipasang menimpa versi lama.

APK dan source ZIP tersedia di bawah. Pasang versi ini dan hapus APK 1.2.0 yang lama.
