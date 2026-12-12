import AsyncStorage from "@react-native-async-storage/async-storage";
import * as FileSystem from "expo-file-system/legacy";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

/**
 * Logika pengingat belajar per hari dan pembersihan cache.
 * Pola penjadwalan tetap memakai expo-notifications seperti versi lama,
 * tetapi tiap hari punya sakelar dan satu jam sendiri (layar 22).
 */

export const REMINDER_MASTER_KEY = "setting_reminder";
export const REMINDER_DAYS_KEY = "setting_reminder_days";
export const CHANNEL_ID = "study-reminder-channel-v5";

/** Indeks 0 = Senin ... 6 = Minggu, mengikuti urutan tampilan layar. */
export type HariPengingat = {
  hari: number;
  aktif: boolean;
  hour: number;
  minute: number;
};

export const NAMA_HARI = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];

/** Senin-Jumat aktif pukul 19.00; Sabtu-Minggu mati (sesuai gambar 22). */
export const PENGINGAT_AWAL: HariPengingat[] = NAMA_HARI.map((_, hari) => ({
  hari,
  aktif: hari <= 4,
  hour: 19,
  minute: 0,
}));

export async function siapkanNotifikasi(): Promise<void> {
  try {
    if (Platform.OS === "android") {
      try {
        await Notifications.deleteNotificationChannelAsync("study-reminder-channel-v4");
      } catch {
        // channel lama tidak ada: abaikan
      }

      await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
        name: "Pengingat Belajar",
        importance: Notifications.AndroidImportance.MAX,
        sound: "ding",
        vibrationPattern: [0, 250, 250, 250],
        lightColor: "#16A34A",
      });
    }

    const { status } = await Notifications.getPermissionsAsync();
    if (status !== "granted") {
      await Notifications.requestPermissionsAsync();
    }
  } catch (e) {
    console.log("Gagal meminta izin notifikasi / mendaftarkan channel", e);
  }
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
 */
export async function syncNotifikasi(
  daftar: HariPengingat[],
  aktif: boolean,
  bahasa: "id" | "en",
): Promise<void> {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (!aktif) return;

    for (const item of daftar) {
      if (!item.aktif) continue;
      await Notifications.scheduleNotificationAsync({
        content: {
          title: bahasa === "id" ? "Waktunya belajar" : "Time to study",
          body:
            bahasa === "id"
              ? "Yuk luangkan waktu sebentar untuk belajar hari ini."
              : "Let's take a moment to study today.",
          sound: "ding",
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
          weekday: item.hari === 6 ? 1 : item.hari + 2,
          hour: item.hour,
          minute: item.minute,
          channelId: CHANNEL_ID,
        },
      });
    }
  } catch (err) {
    console.log("Gagal menjadwalkan notifikasi sistem", err);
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

/** Ukuran cache sementara, untuk baris "Hapus cache". */
export async function hitungCache(): Promise<string> {
  try {
    if (!FileSystem.cacheDirectory) return "0.0 KB";
    const files = await FileSystem.readDirectoryAsync(FileSystem.cacheDirectory);
    let totalBytes = 0;
    for (const file of files) {
      const fileUri = `${FileSystem.cacheDirectory}${file}`;
      const fileInfo = await FileSystem.getInfoAsync(fileUri);
      if (fileInfo.exists && !fileInfo.isDirectory && fileInfo.size) {
        totalBytes += fileInfo.size;
      }
    }
    if (totalBytes === 0) return "0.0 KB";
    if (totalBytes < 1024 * 1024) return `${(totalBytes / 1024).toFixed(1)} KB`;
    return `${(totalBytes / (1024 * 1024)).toFixed(1)} MB`;
  } catch (e) {
    console.log("Gagal menghitung ukuran cache", e);
    return "0.0 KB";
  }
}

/** Hapus cache sistem + kunci AsyncStorage sementara, tanpa menyentuh sesi. */
export async function hapusCache(): Promise<void> {
  try {
    if (FileSystem.cacheDirectory) {
      const files = await FileSystem.readDirectoryAsync(FileSystem.cacheDirectory);
      for (const file of files) {
        await FileSystem.deleteAsync(`${FileSystem.cacheDirectory}${file}`, {
          idempotent: true,
        });
      }
    }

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
    console.log("Gagal membersihkan cache", e);
  }
}
