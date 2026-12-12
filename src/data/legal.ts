/**
 * Teks dokumen hukum, dipindahkan dari layar privacy-policy dan terms lama.
 * Placeholder [TANGGAL] dan [TARGET] sengaja dibiarkan sampai pemilik
 * memberikan nilai final (lihat QUESTIONS.md).
 */

export const APP_NAME = "Ambativasi";
export const APP_EMAIL = "ambativasi2829@gmail.com";

export type BagianHukum = { title: string; body: string };

export const PRIVASI: BagianHukum[] = [
  {
    title: "1. Pendahuluan",
    body: `Kebijakan Privasi ini menjelaskan bagaimana ${APP_NAME} ("kami", "aplikasi") mengumpulkan, menggunakan, menyimpan, dan melindungi informasi pribadi yang kamu berikan saat menggunakan aplikasi. Dengan mengunduh, menginstal, dan menggunakan aplikasi ini, kamu menyetujui praktik yang dijelaskan dalam kebijakan ini.`,
  },
  {
    title: "2. Informasi yang Kami Kumpulkan",
    body: `Kami mengumpulkan informasi berikut: (a) Informasi akun: nama pengguna (username) dan alamat email yang kamu daftarkan; (b) Data penggunaan: skor latihan, riwayat jawaban, dan progres belajar; (c) Data perangkat: informasi dasar perangkat seperti sistem operasi dan versi aplikasi untuk keperluan teknis. Kami tidak mengumpulkan data biometrik, lokasi, atau kontak secara otomatis.`,
  },
  {
    title: "3. Cara Kami Menggunakan Informasi",
    body: `Informasi yang kami kumpulkan digunakan untuk: (a) membuat dan mengelola akunmu; (b) menyinkronkan progres belajar dan skor antar perangkat; (c) menghasilkan soal latihan yang relevan; (d) memberikan dukungan pelanggan; dan (e) memperbaiki serta mengembangkan fitur aplikasi. Kami tidak menjual atau menyewakan informasi pribadimu kepada pihak mana pun.`,
  },
  {
    title: "4. Penyimpanan dan Keamanan Data",
    body: `Data pribadimu disimpan di server yang dilindungi dengan langkah-langkah keamanan teknis yang wajar, termasuk enkripsi pada proses pengiriman data. Akses ke data dibatasi hanya untuk keperluan operasional dan teknis. Meskipun kami berupaya melindungi data dengan baik, tidak ada metode transmisi atau penyimpanan data yang sepenuhnya aman, sehingga kami tidak dapat menjamin keamanan mutlak.`,
  },
  {
    title: "5. Kode Verifikasi dan Keamanan Akun",
    body: `Untuk menjaga keamanan akun, saat kamu mengubah alamat email, aplikasi mengirimkan kode verifikasi satu kali (one-time code) ke email terdaftar. Kode ini berlaku sementara dan otomatis kedaluwarsa setelah waktu tertentu. Kami menghimbau kamu untuk tidak membagikan kode verifikasi atau kata sandi kepada siapa pun.`,
  },
  {
    title: "6. Berbagi Data dengan Pihak Ketiga",
    body: `Kami hanya membagikan data kepada pihak ketiga apabila diperlukan untuk menjalankan layanan inti aplikasi, misalnya layanan server dan penyedia email untuk pengiriman kode verifikasi. Pihak ketiga tersebut hanya memproses data sesuai instruksi kami dan terikat kewajiban kerahasiaan. Kami tidak mengizinkan pihak ketiga menggunakan datamu untuk kepentingan lain.`,
  },
  {
    title: "7. Layanan AI dan Data Latihan",
    body: `Sebagian soal latihan dihasilkan secara otomatis menggunakan layanan kecerdasan buatan (AI). Input yang digunakan untuk menghasilkan soal adalah materi dari bab yang kamu pilih, bukan data pribadimu. Kami berupaya memastikan soal yang dihasilkan sesuai dan relevan, namun jawaban serta hasil AI tidak digunakan untuk mengidentifikasi pengguna.`,
  },
  {
    title: "8. Hak Pengguna",
    body: `Kamu berhak untuk: (a) mengakses informasi akun yang kami simpan; (b) memperbarui atau mengubah email dan kata sandi; (c) meminta penghapusan akun dan data terkait; (d) menolak pengumpulan data yang tidak diperlukan. Untuk menggunakan hak-hak tersebut, hubungi kami melalui email yang tercantum pada bagian akhir kebijakan ini.`,
  },
  {
    title: "9. Privasi Anak-anak",
    body: `Aplikasi ini ditujukan untuk pengguna umum. Kami tidak dengan sengaja mengumpulkan informasi pribadi dari anak-anak di bawah usia yang disyaratkan tanpa persetujuan orang tua atau wali. Jika kamu mengetahui bahwa seorang anak telah memberikan data pribadi kepada kami, silakan hubungi kami agar data tersebut dapat dihapus.`,
  },
  {
    title: "10. Perubahan Kebijakan Privasi",
    body: `Kami dapat memperbarui Kebijakan Privasi ini dari waktu ke waktu. Setiap perubahan akan ditampilkan pada halaman ini dengan tanggal pembaruan terbaru. Penggunaan aplikasi setelah perubahan kebijakan dianggap sebagai persetujuan terhadap kebijakan yang telah diperbarui.`,
  },
  {
    title: "11. Kontak Kami",
    body: `Jika kamu memiliki pertanyaan, keluhan, atau permintaan terkait Kebijakan Privasi ini, silakan hubungi kami melalui email: ${APP_EMAIL}. Kami akan meninjau dan merespons setiap permintaan secepat mungkin.`,
  },
];

export const SYARAT: BagianHukum[] = [
  {
    title: "1. Penerimaan Ketentuan",
    body: `Dengan mengunduh, menginstal, atau menggunakan aplikasi ${APP_NAME}, kamu dianggap telah membaca, memahami, dan menyetujui seluruh Syarat & Ketentuan ini. Jika kamu tidak setuju dengan sebagian atau seluruh ketentuan ini, mohon jangan menggunakan aplikasi ini.`,
  },
  {
    title: "2. Deskripsi Layanan",
    body: `${APP_NAME} adalah aplikasi pembelajaran yang menyediakan materi belajar, latihan soal, ujian, fitur tilawah, dan asisten belajar. Layanan tersedia untuk perangkat seluler dan dapat diperbarui dari waktu ke waktu tanpa pemberitahuan terlebih dahulu.`,
  },
  {
    title: "3. Akun Pengguna",
    body: `Kamu bertanggung jawab untuk menjaga kerahasiaan kata sandi dan keamanan akunmu. Kamu setuju untuk memberikan informasi yang benar dan akurat saat mendaftar. Kami berhak menonaktifkan akun yang terbukti menggunakan data palsu atau melakukan pelanggaran.`,
  },
  {
    title: "4. Penggunaan yang Diizinkan",
    body: `Aplikasi ini hanya boleh digunakan untuk tujuan pembelajaran pribadi dan non-komersial. Kamu dilarang untuk: (a) memodifikasi, menyalin, atau mendistribusikan konten aplikasi tanpa izin; (b) menggunakan aplikasi untuk aktivitas ilegal; (c) mencoba merusak, meretas, atau mengganggu sistem dan layanan aplikasi.`,
  },
  {
    title: "5. Konten Materi dan Hak Kekayaan Intelektual",
    body: `Seluruh materi, teks, logo, dan konten dalam aplikasi dilindungi oleh hak kekayaan intelektual. Kamu tidak diperbolehkan menggunakan konten tersebut untuk kepentingan komersial tanpa izin tertulis dari pemilik aplikasi.`,
  },
  {
    title: "6. Layanan AI dan Kelengkapan Materi",
    body: `Sebagian soal latihan dihasilkan oleh kecerdasan buatan. Meskipun kami berupaya menyajikan materi yang akurat, kami tidak menjamin kebenaran, kelengkapan, atau kesesuaian materi secara mutlak. Penggunaan materi dan hasil latihan sepenuhnya menjadi tanggung jawab pengguna.`,
  },
  {
    title: "7. Pembatasan Tanggung Jawab",
    body: `Aplikasi disediakan "sebagaimana adanya" (as is). Dalam batas yang diizinkan hukum, kami tidak bertanggung jawab atas kerugian langsung maupun tidak langsung yang timbul dari penggunaan atau ketidakmampuan menggunakan aplikasi ini, termasuk kehilangan data belajar.`,
  },
  {
    title: "8. Keamanan Akun dan Kode Verifikasi",
    body: `Kamu setuju untuk tidak membagikan kode verifikasi, kata sandi, atau informasi keamanan akun lainnya kepada pihak lain. Kami tidak bertanggung jawab atas kerugian yang timbul akibat kelalaianmu dalam menjaga kerahasiaan informasi akun.`,
  },
  {
    title: "9. Pembaruan dan Penghentian Layanan",
    body: `Kami dapat menghentikan, membatasi, atau mengubah sebagian atau seluruh layanan kapan saja. Kami juga dapat menonaktifkan akun yang melanggar ketentuan. Pengguna berhak berhenti menggunakan aplikasi dan menghapus akun kapan saja.`,
  },
  {
    title: "10. Perubahan Syarat & Ketentuan",
    body: `Syarat & Ketentuan ini dapat diperbarui sewaktu-waktu. Perubahan akan berlaku setelah ditampilkan pada halaman ini. Dengan tetap menggunakan aplikasi setelah perubahan, kamu dianggap menyetujui ketentuan yang telah diperbarui.`,
  },
  {
    title: "11. Hukum yang Berlaku dan Kontak",
    body: `Ketentuan ini diatur dan ditafsirkan sesuai dengan hukum yang berlaku di Republik Indonesia. Jika kamu memiliki pertanyaan terkait Syarat & Ketentuan ini, hubungi kami melalui email: ${APP_EMAIL}.`,
  },
];
