import AsyncStorage from "@react-native-async-storage/async-storage";

import { imporProgres } from "../services/progressApi";
import { getAccountId } from "./accountSession";

/**
 * Impor sekali progres latihan/ujian dari versi lama ke server.
 * Data lama hanya menyimpan subjectId berupa `sumberData` (mis.
 * `PETROFISIKA_SERI1`) dan skor mentah, jadi dipetakan ke mapel/seri baru.
 * Setelah berhasil, salinan lokal dihapus agar tidak diimpor dua kali.
 */

type EntryLama = {
  subjectId?: string;
  type?: "latihan" | "ujian";
  score?: number;
  total?: number;
  timestamp?: number;
  date?: string;
};

const MIGRASI_KEY = "progres_impor_lama_v1";
const PROGRESS_PREFIX = "app_progress_";
const PROGRESS_GLOBAL = "app_progress";

/** subjectId lama (sumberData huruf kecil) -> mapel/seri katalog baru. */
const PETA: Record<string, { mapel: string; seri: string }> = {
  petrofisika_seri1: { mapel: "petrofisika", seri: "seri-1" },
  petrofisika_seri2: { mapel: "petrofisika", seri: "seri-2" },
  petrofisika_seri3: { mapel: "petrofisika", seri: "seri-3" },
  chemical_eor_surfaktan: { mapel: "chemical-eor", seri: "surfaktan" },
  chemical_eor_alkaline: { mapel: "chemical-eor", seri: "alkaline" },
  chemical_eor_polimer: { mapel: "chemical-eor", seri: "polimer" },
  nihongo_bab1: { mapel: "bahasa-jepang", seri: "n5" },
  tj_al_fatihah: { mapel: "tajwid", seri: "al-fatihah" },
};

const kunciMigrasi = (accountId: string) => `${MIGRASI_KEY}_${accountId}`;

export async function imporProgresLama(): Promise<void> {
  const accountId = await getAccountId();
  if (!accountId) return;

  try {
    const sudah = await AsyncStorage.getItem(kunciMigrasi(accountId));
    if (sudah === "1") return;

    const scoped = await AsyncStorage.getItem(`${PROGRESS_PREFIX}${accountId}`);
    const global = await AsyncStorage.getItem(PROGRESS_GLOBAL);
    const raw = scoped ?? global;
    if (!raw) {
      await AsyncStorage.setItem(kunciMigrasi(accountId), "1");
      return;
    }

    let daftar: EntryLama[] = [];
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) daftar = parsed as EntryLama[];
    } catch {
      daftar = [];
    }

    const items = daftar
      .map((entry, index) => {
        const subject = String(entry.subjectId ?? "").toLowerCase();
        const target = PETA[subject];
        if (!target) return null;
        const total = Number(entry.total);
        const benar = Number(entry.score);
        if (!Number.isFinite(total) || total < 1 || total > 100) return null;
        if (!Number.isFinite(benar) || benar < 0 || benar > total) return null;

        return {
          mapel: target.mapel,
          seri: target.seri,
          mode: entry.type === "ujian" ? "uji" : "latih",
          benar,
          total,
          client_id: `lama-${accountId}-${entry.timestamp ?? index}`,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);

    if (items.length > 0) {
      await imporProgres({ items });
    }

    await AsyncStorage.setItem(kunciMigrasi(accountId), "1");
    await AsyncStorage.removeItem(`${PROGRESS_PREFIX}${accountId}`);
    await AsyncStorage.removeItem(PROGRESS_GLOBAL);
  } catch (error) {
    // Biarkan penanda kosong supaya dicoba lagi saat progres dimuat berikutnya.
    console.log("Gagal mengimpor progres lama", error);
  }
}
