import type { Href } from "expo-router";

import { KATALOG, Mapel, Seri } from "../data/katalog";
import type { ProgresResponse, ProgresSeri } from "../services/progressApi";

/** Ambang buka Uji. Server memakai angka yang sama (progres_lib.php). */
export const UJI_BUKA_SKOR = 75;
export const TARGET_AKTIVITAS = 3;

export type SeriProgres = {
  baca: boolean;
  latih: number | null;
  uji: number | null;
  ujiTerbuka: boolean;
};

const KOSONG: SeriProgres = { baca: false, latih: null, uji: null, ujiTerbuka: false };

export function seriProgres(
  progres: ProgresResponse | null,
  mapelId: string,
  seriId: string,
): SeriProgres {
  if (!progres) return KOSONG;
  const mapel = progres.mapel?.find((item) => item.mapel === mapelId);
  const seri = mapel?.seri?.find((item) => item.seri === seriId);
  if (!seri) return KOSONG;
  return {
    baca: seri.baca,
    latih: seri.latih_terbaik,
    uji: seri.uji_terbaik,
    ujiTerbuka: seri.uji_terbuka,
  };
}

export function jumlahLangkah(seri: SeriProgres): number {
  return (seri.baca ? 1 : 0) + (seri.latih !== null ? 1 : 0) + (seri.uji !== null ? 1 : 0);
}

export function seriTuntas(seri: SeriProgres): boolean {
  return seri.baca && seri.latih !== null && seri.latih >= UJI_BUKA_SKOR && seri.uji !== null;
}

/** Nama pendek untuk tombol "Lanjut: ..." di Beranda. */
export function seriPendek(mapel: Mapel, seri: Seri): string {
  const judul = seri.judulId.replace(/^Tajwid\s+/i, "");
  return mapel.seri.length > 1 ? `Seri ${seri.nomor} · ${judul}` : judul;
}

export type LangkahJenis = "baca" | "latih" | "uji";

export type Langkah = {
  mapel: Mapel;
  seri: Seri;
  jenis: LangkahJenis;
  label: string;
  route: Href;
  nomor: number;
};

export function routeBaca(mapelId: string, seriId: string): Href {
  return `/belajar/${mapelId}/${seriId}` as Href;
}

export function routeSoal(mapelId: string, seriId: string, mode: "latih" | "uji"): Href {
  return `/belajar/${mapelId}/${seriId}/soal?mode=${mode}` as Href;
}

export function routeSeri(mapelId: string): Href {
  return `/belajar/${mapelId}` as Href;
}

/** Halaman "Mulai uji" sebelum kuis mode uji dimulai. */
export function routeUji(mapelId: string, seriId: string): Href {
  return `/belajar/${mapelId}/${seriId}/uji` as Href;
}

/** Langkah berikutnya yang belum selesai, untuk tombol utama Beranda. */
export function langkahBerikutnya(progres: ProgresResponse | null): Langkah {
  for (const mapel of KATALOG) {
    for (const seri of mapel.seri) {
      const p = seriProgres(progres, mapel.id, seri.id);
      if (!p.baca) {
        return {
          mapel,
          seri,
          jenis: "baca",
          label: `Baca ${seriPendek(mapel, seri)}`,
          route: routeBaca(mapel.id, seri.id),
          nomor: seri.nomor,
        };
      }
      if (p.latih === null || p.latih < UJI_BUKA_SKOR) {
        return {
          mapel,
          seri,
          jenis: "latih",
          label: `Latih ${seriPendek(mapel, seri)}`,
          route: routeSoal(mapel.id, seri.id, "latih"),
          nomor: seri.nomor,
        };
      }
      if (p.uji === null) {
        return {
          mapel,
          seri,
          jenis: "uji",
          label: `Uji ${seriPendek(mapel, seri)}`,
          route: routeUji(mapel.id, seri.id),
          nomor: seri.nomor,
        };
      }
    }
  }

  const mapel = KATALOG[KATALOG.length - 1];
  const seri = mapel.seri[mapel.seri.length - 1];
  return {
    mapel,
    seri,
    jenis: "latih",
    label: `Latih ${seriPendek(mapel, seri)}`,
    route: routeSoal(mapel.id, seri.id, "latih"),
    nomor: seri.nomor,
  };
}

export type MapelRingkas = {
  mapel: Mapel;
  selesai: number;
  total: number;
  persen: number;
  seriAktif: Seri;
  seriSelesai: number;
};

/** Ringkasan per mapel untuk kartu Beranda dan Belajar. */
export function ringkasMapel(progres: ProgresResponse | null): MapelRingkas[] {
  return KATALOG.map((mapel) => {
    let selesai = 0;
    let seriSelesai = 0;
    let seriAktif = mapel.seri[mapel.seri.length - 1];
    let ketemuAktif = false;

    for (const seri of mapel.seri) {
      const p = seriProgres(progres, mapel.id, seri.id);
      selesai += jumlahLangkah(p);
      if (seriTuntas(p)) seriSelesai += 1;
      if (!seriTuntas(p) && !ketemuAktif) {
        seriAktif = seri;
        ketemuAktif = true;
      }
    }

    const total = mapel.seri.length * 3;
    return {
      mapel,
      selesai,
      total,
      persen: total > 0 ? Math.round((selesai / total) * 100) : 0,
      seriAktif,
      seriSelesai,
    };
  });
}

/** Istilah bagian dari katalog untuk soal yang difokuskan. */
export function fokusBagian(mapel: Mapel, seri: Seri, bagianId?: string) {
  return seri.bagian.find((item) => item.id === bagianId);
}

export function progresSeri(progres: ProgresResponse | null, mapelId: string): ProgresSeri[] {
  return progres?.mapel?.find((item) => item.mapel === mapelId)?.seri ?? [];
}

/** XP per level dipakai Peringkat, Saya, dan Bagikan progres. */
export const XP_PER_LEVEL = 500;

export type LevelInfo = {
  level: number;
  xpDiLevel: number;
  sisaXp: number;
  persen: number;
};

export function levelInfo(totalXp: number, levelServer?: number | null): LevelInfo {
  const level =
    levelServer && levelServer > 0 ? levelServer : Math.floor(totalXp / XP_PER_LEVEL) + 1;
  const xpDiLevel = totalXp % XP_PER_LEVEL;
  return {
    level,
    xpDiLevel,
    sisaXp: XP_PER_LEVEL - xpDiLevel,
    persen: Math.round((xpDiLevel / XP_PER_LEVEL) * 100),
  };
}
