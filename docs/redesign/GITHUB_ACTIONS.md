# Build APK lewat GitHub Actions

Workflow: `.github/workflows/android.yml`.

## Cara menjalankan
1. Buka repo `https://github.com/yuwanch3/Ambativasi-apps`.
2. Tab **Actions** -> **Build Android APK** -> **Run workflow**.
3. Isi versi (mis. `1.2.0`) atau kosongkan untuk memakai versi `app.json`.
4. Setelah selesai, APK dan zip sumber ada di **Artifacts** dan di **Releases**:
   - `Ambativasi-v1.2.0.apk`
   - `Ambativasi-v1.2.0-source.zip`

Alternatif: dorong tag `v1.2.0`; workflow otomatis membuat rilis dengan nama file yang sama.

Keterangan rilis diambil dari `RELEASE_NOTES.md` di root repo. Perbarui file itu setiap kali versi naik agar isi rilis tetap mengikuti pola sebelumnya.

## Secrets untuk APK release bertanda tangan
Tambahkan di **Settings -> Secrets and variables -> Actions**:

| Secret | Isi |
|---|---|
| `ANDROID_KEYSTORE_BASE64` | isi file `.keystore` yang di-encode base64 |
| `ANDROID_KEYSTORE_PASSWORD` | kata sandi keystore |
| `ANDROID_KEY_ALIAS` | alias kunci |
| `ANDROID_KEY_PASSWORD` | kata sandi kunci |

Membuat base64 di PowerShell:

```powershell
[Convert]::ToBase64String([IO.File]::ReadAllBytes("release.keystore")) | Set-Clipboard
```

Bila secrets belum diisi, workflow tetap membangun APK **debug** agar bisa diuji, dengan nama file yang sama. Log Actions akan memberi tahu mode yang dipakai.

## Aturan
- Jangan build APK di PC lokal.
- Jangan commit `.env`, `uploads/`, `android/`, atau `ios/`.
- Simpan keystore hanya di secrets, bukan di repo.
