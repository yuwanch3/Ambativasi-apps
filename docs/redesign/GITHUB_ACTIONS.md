# Build APK lewat GitHub Actions

Workflow: `.github/workflows/android.yml`.

## Cara menjalankan
1. Buka repo `https://github.com/yuwanch3/Ambativasi-apps`.
2. Tab **Actions** -> **Build Android APK** -> **Run workflow**.
3. Isi versi (mis. `1.2.1`) atau kosongkan untuk memakai versi `app.json`.
4. Setelah selesai, APK dan zip sumber ada di **Artifacts** dan di **Releases**:
   - `Ambativasi-v1.2.1.apk`
   - `Ambativasi-v1.2.1-source.zip`

Alternatif: dorong tag `v1.2.1`; workflow otomatis membuat rilis dengan nama file yang sama.

Keterangan rilis diambil dari `RELEASE_NOTES.md` di root repo. Perbarui file itu setiap kali versi naik agar isi rilis tetap mengikuti pola sebelumnya.

## APK selalu standalone

Workflow hanya membangun `assembleRelease`. APK debug tidak dipakai karena APK debug mengambil JavaScript dari Metro/Expo Go sehingga tidak bisa dibuka sendiri. Sebelum diunggah, APK diperiksa: bila `assets/index.android.bundle` tidak ada, build digagalkan.

## Cakupan perangkat

Build release mengompilasi kode native per ABI. Workflow membatasi `reactNativeArchitectures=arm64-v8a,armeabi-v7a` agar build selesai dalam batas waktu runner; ABI emulator (`x86`, `x86_64`) tidak ikut karena tidak dipakai di HP. `gradle/actions/setup-gradle` menyimpan cache Gradle antar build sehingga build berikutnya lebih cepat.

## Versi dan versionCode

Naikkan `expo.version` dan `expo.android.versionCode` di `app.json` setiap rilis. Pola versionCode mengikuti versi: `1.2.1` menjadi `10201`, `1.2.2` menjadi `10202`. versionCode harus selalu naik agar APK bisa dipasang menimpa versi sebelumnya.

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

Bila secrets belum diisi, workflow tetap membangun APK release dan menandatanganinya dengan debug keystore bawaan template Expo. APK tetap standalone dan bisa dipasang, tetapi untuk distribusi resmi sebaiknya isi secrets agar tanda tangannya milik sendiri.

## Aturan
- Jangan build APK di PC lokal.
- Jangan commit `.env`, `uploads/`, `android/`, atau `ios/`.
- Simpan keystore hanya di secrets, bukan di repo.
