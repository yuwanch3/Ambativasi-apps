import type { Language } from "../../context/LanguageContext";
import type { Bagian, Mapel, Seri } from "../data/katalog";

/** Nama mapel sesuai bahasa aplikasi. */
export function namaMapel(mapel: Mapel, language: Language): string {
  return language === "en" ? mapel.namaEn : mapel.namaId;
}

/** Label pendek mapel untuk pemilih/statistik. */
export function pendekMapel(mapel: Mapel, language: Language): string {
  return language === "en" ? mapel.pendekEn : mapel.pendekId;
}

/** Judul seri sesuai bahasa aplikasi. */
export function judulSeri(seri: Seri, language: Language): string {
  return language === "en" ? seri.judulEn : seri.judulId;
}

/** Subjudul seri sesuai bahasa aplikasi. */
export function subSeri(seri: Seri, language: Language): string {
  return language === "en" ? seri.subEn : seri.subId;
}

/** Judul bagian sesuai bahasa aplikasi. */
export function judulBagian(bagian: Bagian, language: Language): string {
  return language === "en" ? bagian.judulEn : bagian.judulId;
}

/** "Seri 1" / "Series 1". */
export function labelSeri(nomor: number, language: Language): string {
  return language === "en" ? `Series ${nomor}` : `Seri ${nomor}`;
}

/** Nama pendek seri untuk tombol "Lanjut: ..." di Beranda. */
export function seriPendek(mapel: Mapel, seri: Seri, language: Language): string {
  const judul = judulSeri(seri, language).replace(/^(Tajwid|Tajweed)\s+/i, "");
  return mapel.seri.length > 1 ? `${labelSeri(seri.nomor, language)} · ${judul}` : judul;
}

/** "dari" / "of" untuk hitungan. */
export function dariKata(language: Language): string {
  return language === "en" ? "of" : "dari";
}

export const NAMA_HARI_ID = [
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
  "Minggu",
];

export const NAMA_HARI_EN = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

/** Nama hari (0 = Senin) sesuai bahasa. */
export function namaHari(hari: number, language: Language): string {
  const daftar = language === "en" ? NAMA_HARI_EN : NAMA_HARI_ID;
  return daftar[hari] ?? "";
}

/** Singkatan hari untuk strip mingguan Beranda. */
const HARI_SINGKAT_ID = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
const HARI_SINGKAT_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function hariSingkat(indexMinggu: number, language: Language): string {
  const daftar = language === "en" ? HARI_SINGKAT_EN : HARI_SINGKAT_ID;
  return daftar[indexMinggu] ?? "";
}

export function tanggalPanjang(iso: string, language: Language): string {
  const date = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString(language === "en" ? "en-GB" : "id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
