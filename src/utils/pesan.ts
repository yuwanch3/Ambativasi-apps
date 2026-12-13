import { getActiveLanguage } from "../../context/LanguageContext";

/**
 * Teks pesan bawaan untuk layanan (bukan komponen).
 * Server masih mengirim pesan Indonesia; bila server tidak mengirim pesan,
 * pakai versi sesuai bahasa aplikasi yang sedang aktif.
 */
export function pesanAktif(id: string, en: string): string {
  return getActiveLanguage() === "en" ? en : id;
}
