/**
 * Dipakai hanya oleh GitHub Actions (lihat .github/workflows/android.yml).
 * Menambahkan signingConfigs.release ke android/app/build.gradle hasil
 * `expo prebuild`, memakai keystore dari secrets. Tidak dijalankan lokal.
 */
const fs = require("fs");
const path = require("path");

const gradlePath = path.join(__dirname, "..", "android", "app", "build.gradle");
let gradle = fs.readFileSync(gradlePath, "utf8");

const required = [
  "ANDROID_KEYSTORE_PASSWORD",
  "ANDROID_KEY_ALIAS",
  "ANDROID_KEY_PASSWORD",
];
for (const key of required) {
  if (!process.env[key]) {
    console.error(`Secret ${key} belum diisi.`);
    process.exit(1);
  }
}

const releaseBlock = `
        release {
            storeFile file('release.keystore')
            storePassword System.getenv('ANDROID_KEYSTORE_PASSWORD')
            keyAlias System.getenv('ANDROID_KEY_ALIAS')
            keyPassword System.getenv('ANDROID_KEY_PASSWORD')
        }
`;

if (!gradle.includes("signingConfigs.release")) {
  // Sisipkan blok release tepat setelah "signingConfigs {".
  gradle = gradle.replace(/signingConfigs\s*\{/, (match) => `${match}${releaseBlock}`);

  // Arahkan buildType release ke signing config release.
  gradle = gradle.replace(
    /(release\s*\{[\s\S]*?)signingConfig signingConfigs\.debug/,
    "$1signingConfig signingConfigs.release",
  );
}

fs.writeFileSync(gradlePath, gradle);
console.log("Signing release sudah dikonfigurasi.");
