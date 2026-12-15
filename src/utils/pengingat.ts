import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";
import * as FileSystem from "expo-file-system/legacy";
import * as IntentLauncher from "expo-intent-launcher";
import * as Notifications from "expo-notifications";
import { Linking, Platform } from "react-native";

/**
 * Logika pengingat belajar per hari dan pembersihan cache.
 * Pola penjadwalan tetap memakai expo-notifications seperti versi lama,
 * tetapi tiap hari punya sakelar dan satu jam sendiri (layar 22).
 */

export const REMINDER_MASTER_KEY = "setting_reminder";
export const REMINDER_DAYS_KEY = "setting_reminder_days";
export const CHANNEL_ID = "study-reminder-channel-v6";

/** Channel lama dihapus supaya pengaturan suara baru dibuat ulang. */
const CHANNEL_LAMA = ["study-reminder-channel-v4", "study-reminder-channel-v5"];

/** Indeks 0 = Senin ... 6 = Minggu, mengikuti urutan tampilan layar. */
export type HariPengingat = {
  hari: number;
  aktif: boolean;
  hour: number;
  minute: number;
};

export type IzinNotifikasi = "granted" | "undetermined" | "denied";

export const NAMA_HARI = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];

/** Senin-Jumat aktif pukul 19.00; Sabtu-Minggu mati (sesuai gambar 22). */
export const PENGINGAT_AWAL: HariPengingat[] = NAMA_HARI.map((_, hari) => ({
  hari,
  aktif: hari <= 4,
  hour: 19,
  minute: 0,
}));

const ZONA_INDONESIA: Record<string, string> = {
  "Asia/Jakarta": "WIB",
  "Asia/Pontianak": "WIB",
  "Asia/Makassar": "WITA",
  "Asia/Jayapura": "WIT",
};

let handlerTerpasang = false;

/**
 * Tanpa handler ini expo-notifications membuang notifikasi yang tiba saat
 * aplikasi sedang terbuka (perilaku bawaan: tidak ditampilkan).
 */
export function pasangHandlerNotifikasi(): void {
  if (handlerTerpasang) return;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
      priority: Notifications.AndroidNotificationPriority.HIGH,
    }),
  });
  handlerTerpasang = true;
}

async function siapkanChannel(): Promise<void> {
  if (Platform.OS !== "android") return;

  for (const id of CHANNEL_LAMA) {
    try {
      await Notifications.deleteNotificationChannelAsync(id);
    } catch {
      // channel lama tidak ada: abaikan
    }
  }

  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: "Pengingat Belajar",
    importance: Notifications.AndroidImportance.MAX,
    sound: "ding",
    vibrationPattern: [0, 250, 250, 250],
    lightColor: "#EC4A2F",
    enableLights: true,
    enableVibrate: true,
  });
}

async function mintaIzin(): Promise<boolean> {
  const izin = await Notifications.getPermissionsAsync();
  if (izin.granted) return true;
  if (!izin.canAskAgain) return false;
  const hasil = await Notifications.requestPermissionsAsync();
  return hasil.granted;
}

/** Siapkan channel Android lalu minta izin. Mengembalikan status izin. */
export async function siapkanNotifikasi(): Promise<boolean> {
  try {
    await siapkanChannel();
    return await mintaIzin();
  } catch (e) {
    console.log("Gagal meminta izin notifikasi / mendaftarkan channel", e);
    return false;
  }
}

export async function statusIzinNotifikasi(): Promise<IzinNotifikasi> {
  try {
    const izin = await Notifications.getPermissionsAsync();
    if (izin.granted) return "granted";
    return izin.canAskAgain ? "undetermined" : "denied";
  } catch {
    return "denied";
  }
}

export async function jumlahJadwalNotifikasi(): Promise<number> {
  try {
    const jadwal = await Notifications.getAllScheduledNotificationsAsync();
    return jadwal.length;
  } catch {
    return 0;
  }
}

/** Buka pengaturan aplikasi (izin notifikasi, pembatas baterai, dll). */
export async function bukaPengaturanAplikasi(): Promise<void> {
  try {
    await Linking.openSettings();
  } catch (e) {
    console.log("Gagal membuka pengaturan aplikasi", e);
  }
}

const PAKET_APLIKASI = Constants.expoConfig?.android?.package ?? "org.misa.ambativasi";

async function bukaIntent(aksi: string, params?: IntentLauncher.IntentLauncherParams): Promise<void> {
  if (Platform.OS !== "android") return;
  try {
    await IntentLauncher.startActivityAsync(aksi, params);
  } catch (e) {
    console.log(`Gagal membuka pengaturan ${aksi}`, e);
    await bukaPengaturanAplikasi();
  }
}

/** Pengaturan notifikasi khusus aplikasi ini. */
export async function bukaPengaturanNotifikasiAplikasi(): Promise<void> {
  await bukaIntent("android.settings.APP_NOTIFICATION_SETTINGS", {
    extra: {
      "android.provider.extra.APP_PACKAGE": PAKET_APLIKASI,
      app_package: PAKET_APLIKASI,
    },
  });
}

/** Izin "alarm & pengingat" (Android 12+); tanpa ini alarm bisa tertunda. */
export async function bukaPengaturanAlarmTepat(): Promise<void> {
  await bukaIntent("android.settings.REQUEST_SCHEDULE_EXACT_ALARM", {
    data: `package:${PAKET_APLIKASI}`,
  });
}

/** Minta pengecualian optimasi baterai agar alarm tidak dimatikan sistem. */
export async function mintaAbaikanOptimasiBaterai(): Promise<void> {
  await bukaIntent("android.settings.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS", {
    data: `package:${PAKET_APLIKASI}`,
  });
}

/**
 * Status channel notifikasi: "diblokir" bila pengguna mematikan notifikasi
 * aplikasi (importance NONE) walau izin sistem masih terlihat diberikan.
 */
export async function statusChannelNotifikasi(): Promise<"ok" | "diblokir" | "belum-ada"> {
  if (Platform.OS !== "android") return "ok";
  try {
    const channel = await Notifications.getNotificationChannelAsync(CHANNEL_ID);
    if (!channel) return "belum-ada";
    return channel.importance === Notifications.AndroidImportance.NONE ? "diblokir" : "ok";
  } catch {
    return "belum-ada";
  }
}

/** Buat channel Android tanpa meminta izin (aman dipanggil dari layar). */
export async function siapkanChannelNotifikasi(): Promise<void> {
  try {
    await siapkanChannel();
  } catch (e) {
    console.log("Gagal menyiapkan channel notifikasi", e);
  }
}

/** Label zona waktu perangkat, mis. "WIB (GMT+7)". */
export function labelZonaWaktu(): string {
  try {
    const zona = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    const nama = ZONA_INDONESIA[zona] ?? zona;
    const offset = -new Date().getTimezoneOffset();
    const tanda = offset >= 0 ? "+" : "-";
    const abs = Math.abs(offset);
    const jam = Math.floor(abs / 60);
    const menit = abs % 60;
    const gmt = `GMT${tanda}${jam}${menit ? ":" + String(menit).padStart(2, "0") : ""}`;
    return nama ? `${nama} (${gmt})` : gmt;
  } catch {
    return "";
  }
}

function kontenNotifikasi(bahasa: "id" | "en"): Notifications.NotificationContentInput {
  return {
    title: bahasa === "id" ? "Waktunya belajar" : "Time to study",
    body:
      bahasa === "id"
        ? "Yuk luangkan waktu sebentar untuk belajar hari ini."
        : "Let's take a moment to study today.",
    sound: "ding",
    color: "#EC4A2F",
    priority: Notifications.AndroidNotificationPriority.MAX,
  };
}

/** Ambil jam dari model lama (daftar jam harian) sebagai bahan migrasi. */
async function jamLama(): Promise<{ hour: number; minute: number }> {
  try {
    const raw = await AsyncStorage.getItem("setting_reminders_list");
    if (!raw) return { hour: 8, minute: 0 };
    const daftar = JSON.parse(raw) as { hour?: number; minute?: number; active?: boolean }[];
    const aktif = daftar.find((item) => item.active !== false) ?? daftar[0];
    if (!aktif || typeof aktif.hour !== "number" || typeof aktif.minute !== "number") {
      return { hour: 8, minute: 0 };
    }
    return { hour: aktif.hour, minute: aktif.minute };
  } catch {
    return { hour: 8, minute: 0 };
  }
}

export async function muatPengingat(): Promise<{
  aktif: boolean;
  daftar: HariPengingat[];
}> {
  try {
    const master = await AsyncStorage.getItem(REMINDER_MASTER_KEY);
    const aktif = master === null ? true : Boolean(JSON.parse(master));
    const raw = await AsyncStorage.getItem(REMINDER_DAYS_KEY);

    if (raw) {
      const parsed = JSON.parse(raw) as HariPengingat[];
      const daftar = NAMA_HARI.map((_, hari) => {
        const item = parsed.find((entry) => entry.hari === hari);
        return item
          ? {
              hari,
              aktif: Boolean(item.aktif),
              hour: Number(item.hour),
              minute: Number(item.minute),
            }
          : { ...PENGINGAT_AWAL[hari] };
      });
      return { aktif, daftar };
    }

    // Migrasi sekali dari daftar jam lama: pertahankan jam pertama yang aktif
    // dan jadikan pengingat harian agar perilaku lama tidak hilang.
    const lama = await jamLama();
    const daftar = NAMA_HARI.map((_, hari) => ({
      hari,
      aktif: true,
      hour: lama.hour,
      minute: lama.minute,
    }));
    return { aktif, daftar };
  } catch {
    return { aktif: true, daftar: PENGINGAT_AWAL };
  }
}

/**
 * Jadwalkan notifikasi mingguan untuk tiap hari yang aktif.
 * `weekday` expo-notifications: 1 = Minggu ... 7 = Sabtu.
 * Jam mengikuti zona waktu perangkat (bukan zona tetap di kode).
 */
export async function syncNotifikasi(
  daftar: HariPengingat[],
  aktif: boolean,
  bahasa: "id" | "en",
): Promise<boolean> {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (!aktif) return true;

    await siapkanChannel();
    let semuaBerhasil = true;

    for (const item of daftar) {
      if (!item.aktif) continue;
      try {
        await Notifications.scheduleNotificationAsync({
          content: kontenNotifikasi(bahasa),
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
            weekday: item.hari === 6 ? 1 : item.hari + 2,
            hour: item.hour,
            minute: item.minute,
            channelId: CHANNEL_ID,
          },
        });
      } catch (err) {
        semuaBerhasil = false;
        console.log(`Gagal menjadwalkan pengingat hari ke-${item.hari}`, err);
      }
    }

    // Pastikan sistem benar-benar menyimpan jadwal, bukan hanya tidak error.
    const adaHariAktif = daftar.some((item) => item.aktif);
    if (adaHariAktif) {
      const tersimpan = await Notifications.getAllScheduledNotificationsAsync();
      if (tersimpan.length === 0) semuaBerhasil = false;
    }
    return semuaBerhasil;
  } catch (err) {
    console.log("Gagal menjadwalkan notifikasi sistem", err);
    return false;
  }
}

/** Kirim notifikasi percobaan beberapa detik lagi (untuk memeriksa tampilan/suara). */
export async function kirimNotifikasiTes(
  bahasa: "id" | "en",
  detik = 5,
): Promise<"terkirim" | "izin-ditolak"> {
  await siapkanChannel();
  const diizinkan = await mintaIzin();
  if (!diizinkan) return "izin-ditolak";

  await Notifications.scheduleNotificationAsync({
    content: kontenNotifikasi(bahasa),
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: Math.max(1, detik),
      channelId: CHANNEL_ID,
    },
  });
  return "terkirim";
}

/**
 * Saat aplikasi dibuka: pastikan jadwal tersimpan tetap ada, tanpa memunculkan
 * dialog izin. Hanya berjalan bila izin notifikasi sudah diberikan.
 */
export async function sinkronkanPengingatTersimpan(bahasa: "id" | "en"): Promise<void> {
  try {
    const izin = await Notifications.getPermissionsAsync();
    if (!izin.granted) return;
    const { aktif, daftar } = await muatPengingat();
    if (!aktif) return;
    await siapkanChannel();
    await syncNotifikasi(daftar, true, bahasa);
  } catch (e) {
    console.log("Gagal menyinkronkan pengingat tersimpan", e);
  }
}

export async function simpanMaster(aktif: boolean): Promise<void> {
  await AsyncStorage.setItem(REMINDER_MASTER_KEY, JSON.stringify(aktif));
}

export async function simpanDaftar(daftar: HariPengingat[]): Promise<void> {
  await AsyncStorage.setItem(REMINDER_DAYS_KEY, JSON.stringify(daftar));
}

export function formatJam(hour: number, minute: number): string {
  return `${String(hour).padStart(2, "0")}.${String(minute).padStart(2, "0")}`;
}

function gabungPath(induk: string, nama: string): string {
  return induk.endsWith("/") ? `${induk}${nama}` : `${induk}/${nama}`;
}

/** Jumlahkan ukuran file di dalam folder secara rekursif (termasuk subfolder). */
async function ukuranFolder(uri: string): Promise<number> {
  const info = await FileSystem.getInfoAsync(uri);
  if (!info.exists) return 0;
  if (!info.isDirectory) return info.size ?? 0;

  const entries = await FileSystem.readDirectoryAsync(uri);
  let total = 0;
  for (const entry of entries) {
    total += await ukuranFolder(gabungPath(uri, entry));
  }
  return total;
}

function formatUkuran(bytes: number): string {
  if (bytes === 0) return "0.0 KB";
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Ukuran cache sementara, untuk baris "Hapus cache". */
export async function hitungCache(): Promise<string> {
  try {
    if (!FileSystem.cacheDirectory) return "0.0 KB";
    return formatUkuran(await ukuranFolder(FileSystem.cacheDirectory));
  } catch (e) {
    console.log("Gagal menghitung ukuran cache", e);
    return "0.0 KB";
  }
}

/** Hapus cache sistem + kunci AsyncStorage sementara, tanpa menyentuh sesi. */
export async function hapusCache(): Promise<void> {
  if (FileSystem.cacheDirectory) {
    try {
      const files = await FileSystem.readDirectoryAsync(FileSystem.cacheDirectory);
      for (const file of files) {
        // Satu berkas yang gagal dihapus tidak boleh menghentikan sisanya.
        try {
          await FileSystem.deleteAsync(`${FileSystem.cacheDirectory}${file}`, {
            idempotent: true,
          });
        } catch (e) {
          console.log(`Gagal menghapus cache ${file}`, e);
        }
      }
    } catch (e) {
      console.log("Gagal membaca folder cache", e);
    }
  }

  try {
    const allKeys = await AsyncStorage.getAllKeys();
    const essentialKeys = [
      "userSession",
      REMINDER_MASTER_KEY,
      REMINDER_DAYS_KEY,
      "app_language",
      "app_theme",
      "language",
      "theme",
    ];
    const cacheKeys = allKeys.filter(
      (key) => !essentialKeys.includes(key) && (key.startsWith("cache_") || key.includes("temp")),
    );
    if (cacheKeys.length > 0) {
      await AsyncStorage.multiRemove(cacheKeys);
    }
  } catch (e) {
    console.log("Gagal membersihkan cache AsyncStorage", e);
  }
}
