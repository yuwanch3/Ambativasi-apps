import AsyncStorage from "@react-native-async-storage/async-storage";

import type { SoalAI } from "../service/geminiService";

/**
 * Logika penilaian soal dan penyimpanan hasil sesi.
 * Dipindahkan apa adanya dari reviewJawaban.tsx supaya layar Soal, Hasil,
 * dan Bahas jawaban memakai satu aturan yang sama.
 */

export type QuizMode = "latih" | "uji";
export type QuizAnswer = string | string[];

export type QuizMeta = {
  mapel: string;
  seri: string;
  mapelNama: string;
  seriJudul: string;
  mode: QuizMode;
  subtopik?: string | null;
  sumberData: string;
  ringkasan?: string;
  fokusId?: string;
};

export type QuizResult = {
  clientId: string;
  meta: QuizMeta;
  soal: SoalAI[];
  jawaban: Record<number, QuizAnswer>;
  benar: number;
  total: number;
  skor: number;
  dibuatAt: string;
};

export const QUIZ_RESULT_KEY = "ambativasi.quiz_result";
export const QUIZ_TERBUKA_KEY = "ambativasi.uji_terbuka";

/** Pembersih teks: abaikan harakat Arab dan beda huruf besar/kecil. */
export function normalizeAnswer(teks: string): string {
  if (!teks) return "";
  return teks
    .trim()
    .toLowerCase()
    .replace(/[\u064B-\u0652\u0670]/g, "")
    .replace(/[أإآ]/g, "ا");
}

/** Penguji jawaban toleran multi-varian (sama dengan alur lama). */
export function checkAnswer(soal: SoalAI, jawaban: QuizAnswer | undefined): boolean {
  if (!soal) return false;
  const target = jawaban ?? "";

  if (soal.tipe_soal === "fill_blank") {
    const cleanUser = normalizeAnswer(typeof target === "string" ? target : "");

    if (Array.isArray(soal.jawaban_benar)) {
      return soal.jawaban_benar.some((opsi) => normalizeAnswer(opsi) === cleanUser);
    }

    if (typeof soal.jawaban_benar === "string") {
      try {
        if (soal.jawaban_benar.startsWith("[")) {
          const parsed: string[] = JSON.parse(soal.jawaban_benar);
          if (Array.isArray(parsed)) {
            return parsed.some((opsi) => normalizeAnswer(opsi) === cleanUser);
          }
        }
      } catch {
        // bukan JSON: lanjut membandingkan sebagai teks biasa
      }
      return normalizeAnswer(soal.jawaban_benar) === cleanUser;
    }
    return false;
  }

  if (soal.tipe_soal === "multiple_choice") {
    const kunci = Array.isArray(soal.jawaban_benar)
      ? soal.jawaban_benar
      : [String(soal.jawaban_benar)];
    const pilihan = Array.isArray(target) ? target : [];
    if (kunci.length === 0) return false;
    if (pilihan.length !== kunci.length) return false;
    const kunciSorted = [...kunci].sort();
    const pilihanSorted = [...pilihan].sort();
    return kunciSorted.every((v, i) => v === pilihanSorted[i]);
  }

  return soal.jawaban_benar === target;
}

/** Soal yang boleh dijawab lebih dari satu huruf. */
export function isMultiAnswer(soal: SoalAI | undefined): boolean {
  return soal?.tipe_soal === "multiple_choice";
}

export function typeLabel(tipe: SoalAI["tipe_soal"] | undefined, language: "id" | "en"): string {
  if (language === "en") {
    switch (tipe) {
      case "multiple_choice":
        return "Multiple answers";
      case "drag_drop":
        return "Arrange words";
      case "fill_blank":
        return "Fill in";
      default:
        return "Single answer";
    }
  }
  switch (tipe) {
    case "multiple_choice":
      return "Pilihan ganda";
    case "drag_drop":
      return "Susun kata";
    case "fill_blank":
      return "Isian kosong";
    default:
      return "Pilihan tunggal";
  }
}

/** Huruf kunci jawaban sebagai array. */
export function correctKeys(soal: SoalAI): string[] {
  const raw = soal.jawaban_benar;
  if (Array.isArray(raw)) return raw.map((v) => String(v).trim()).filter(Boolean);
  if (typeof raw === "string" && raw.trim().startsWith("[")) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed.map((v) => String(v).trim()).filter(Boolean);
    } catch {
      // bukan JSON
    }
  }
  return String(raw ?? "")
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);
}

/** Deteksi aksara Arab untuk tipografi tilawah/tajwid. */
export function isArabicText(teks: string): boolean {
  return /[\u0600-\u06FF]/.test(teks);
}

/** Deteksi aksara Jepang (hiragana, katakana, kanji). */
export function isJapaneseText(teks: string): boolean {
  return /[\u3040-\u30ff\u4e00-\u9faf]/.test(teks);
}

/** Teks kunci jawaban untuk layar Bahas jawaban. */
export function correctAnswerText(soal: SoalAI): string {
  const raw = soal.jawaban_benar;
  if (Array.isArray(raw)) return raw.join(", ");
  if (typeof raw === "string" && raw.startsWith("[")) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed.join(", ");
    } catch {
      // biarkan teks aslinya
    }
  }
  return String(raw ?? "");
}

/** Huruf jawaban pengguna untuk ditampilkan di kartu review. */
export function userAnswerText(
  soal: SoalAI,
  jawaban: QuizAnswer | undefined,
  language: "id" | "en" = "id",
): string {
  const kosong = language === "en" ? "Not answered" : "Belum dijawab";
  if (jawaban === undefined) return kosong;
  if (Array.isArray(jawaban)) return jawaban.length ? jawaban.join(", ") : kosong;
  if (jawaban.trim() === "") return kosong;
  if (soal.tipe_soal === "fill_blank") return jawaban;
  if (soal.pilihan && jawaban in soal.pilihan) {
    return `${jawaban}. ${soal.pilihan[jawaban as keyof typeof soal.pilihan]}`;
  }
  return jawaban;
}

export function correctAnswerDisplay(soal: SoalAI): string {
  const keys = correctAnswerText(soal)
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);
  if (soal.tipe_soal === "fill_blank") return keys.join(" / ");
  return keys
    .map((key) =>
      soal.pilihan && key in soal.pilihan
        ? `${key}. ${soal.pilihan[key as keyof typeof soal.pilihan]}`
        : key,
    )
    .join(", ");
}

export function countBenar(soal: SoalAI[], jawaban: Record<number, QuizAnswer>): number {
  return soal.reduce((total, item, index) => (checkAnswer(item, jawaban[index]) ? total + 1 : total), 0);
}

/** Id unik sesi agar catat-sesi.php tidak menghitung ganda saat kirim ulang. */
export function createClientId(): string {
  const acak = Math.random().toString(36).slice(2, 10);
  return `q_${Date.now().toString(36)}_${acak}`;
}

export async function saveQuizResult(result: QuizResult): Promise<void> {
  await AsyncStorage.setItem(QUIZ_RESULT_KEY, JSON.stringify(result));
}

export async function loadQuizResult(): Promise<QuizResult | null> {
  try {
    const raw = await AsyncStorage.getItem(QUIZ_RESULT_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as QuizResult;
  } catch {
    return null;
  }
}

export async function clearQuizResult(): Promise<void> {
  await AsyncStorage.removeItem(QUIZ_RESULT_KEY);
}

/** Cache status Uji per seri supaya Jalur bisa menampilkan gembok tanpa jeda. */
export async function saveUjiTerbuka(mapel: string, seri: string, terbuka: boolean): Promise<void> {
  try {
    const raw = await AsyncStorage.getItem(QUIZ_TERBUKA_KEY);
    const data = raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
    data[`${mapel}|${seri}`] = terbuka;
    await AsyncStorage.setItem(QUIZ_TERBUKA_KEY, JSON.stringify(data));
  } catch {
    // cache opsional: server tetap sumber keputusan
  }
}

export async function getUjiTerbuka(mapel: string, seri: string): Promise<boolean | null> {
  try {
    const raw = await AsyncStorage.getItem(QUIZ_TERBUKA_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as Record<string, boolean>;
    const value = data[`${mapel}|${seri}`];
    return value === undefined ? null : value;
  } catch {
    return null;
  }
}
