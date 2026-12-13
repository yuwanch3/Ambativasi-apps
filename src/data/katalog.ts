import {
  SUMBER_MATERI_BAHASA_JEPANG,
  SUMBER_MATERI_CHEMICAL_EOR,
  SUMBER_MATERI_PETROFISIKA,
  SUMBER_MATERI_TAJWID,
} from "./materiSumber";

/**
 * Katalog tunggal mapel -> seri -> bagian.
 * Dipakai Beranda, Belajar, Jalur, Soal, Hasil, Statistik, dan Tanya Amba
 * supaya tidak ada daftar mapel yang disalin di tiap layar.
 */

export type MapelId = "petrofisika" | "chemical-eor" | "bahasa-jepang" | "tajwid";

export type Bagian = {
  /** id bagian, dipakai di rute /belajar/[mapel]/[seri]/[bagian] */
  id: string;
  judulId: string;
  judulEn: string;
  /** kunci RINGKASAN_MATERI; undefined bila materi tidak punya ringkasan teks */
  ringkasanKey?: string;
};

export type Seri = {
  id: string;
  nomor: number;
  judulId: string;
  judulEn: string;
  subId: string;
  subEn: string;
  sumberData: string;
  pdfUrl: string;
  videoId: string;
  bagian: Bagian[];
};

export type Mapel = {
  id: MapelId;
  namaId: string;
  namaEn: string;
  /** label pendek untuk pemilih Statistik */
  pendekId: string;
  pendekEn: string;
  /** kunci cap di components/ink/Stamp */
  stamp: "petrofisika" | "chemicalEor" | "nihongo" | "tajwid";
  seri: Seri[];
};

const SERI_PETROFISIKA: Seri[] = ["seri-1", "seri-2", "seri-3"].map((id, index) => {
  const sumber = SUMBER_MATERI_PETROFISIKA[id];
  const nomor = index + 1;
  const bagian: Bagian[] =
    nomor === 1
      ? [
          { id: "porositas", judulId: "Porositas", judulEn: "Porosity", ringkasanKey: "PETROFISIKA_SERI1_POROSITAS" },
          { id: "permeabilitas", judulId: "Permeabilitas", judulEn: "Permeability", ringkasanKey: "PETROFISIKA_SERI1_PERMEABILITAS" },
          { id: "kompresibilitas", judulId: "Kompresibilitas", judulEn: "Compressibility", ringkasanKey: "PETROFISIKA_SERI1_COMPRESSIBILITY" },
          { id: "salinitas", judulId: "Salinitas", judulEn: "Salinity", ringkasanKey: "PETROFISIKA_SERI1_SALINITAS" },
          { id: "saturasi-air", judulId: "Saturasi Air", judulEn: "Water Saturation", ringkasanKey: "PETROFISIKA_SERI1_WATER_SATURATION" },
        ]
      : nomor === 2
        ? [
            { id: "wettability", judulId: "Wettability", judulEn: "Wettability", ringkasanKey: "PETROFISIKA_SERI2_WETTABILITY" },
            { id: "resistivitas", judulId: "Resistivitas", judulEn: "Resistivity", ringkasanKey: "PETROFISIKA_SERI2_RESISTIVITY" },
            { id: "tegangan-antarmuka", judulId: "Tegangan Antarmuka", judulEn: "Interfacial Tension", ringkasanKey: "PETROFISIKA_SERI2_INTERFACIAL_TENSION" },
            { id: "tekanan-kapiler", judulId: "Tekanan Kapiler", judulEn: "Capillary Pressure", ringkasanKey: "PETROFISIKA_SERI2_CAPILLARY_PRESSURE" },
            { id: "permeabilitas-relatif", judulId: "Permeabilitas Relatif", judulEn: "Relative Permeability", ringkasanKey: "PETROFISIKA_SERI2_RELATIVE_PERMEABILITY" },
          ]
        : [
            { id: "digital-rock-physics", judulId: "Digital Rock Physics", judulEn: "Digital Rock Physics", ringkasanKey: "PETROFISIKA_SERI3_DIGITAL_ROCK_PHYSICS" },
            { id: "komputasi-software", judulId: "Komputasi & Software", judulEn: "Computation & Software", ringkasanKey: "PETROFISIKA_SERI3_KOMPUTASI_SOFTWARE" },
            { id: "porositas", judulId: "Porositas", judulEn: "Porosity", ringkasanKey: "PETROFISIKA_SERI3_POROSITAS" },
            { id: "permeabilitas", judulId: "Permeabilitas", judulEn: "Permeability", ringkasanKey: "PETROFISIKA_SERI3_PERMEABILITAS" },
            { id: "saturasi-air", judulId: "Saturasi Air", judulEn: "Water Saturation", ringkasanKey: "PETROFISIKA_SERI3_SATURASI_AIR" },
            { id: "kompresibilitas", judulId: "Kompresibilitas", judulEn: "Compressibility", ringkasanKey: "PETROFISIKA_SERI3_KOMPRESIBILITAS" },
          ];

  return {
    id,
    nomor,
    judulId: sumber.judulId,
    judulEn: sumber.judulEn,
    subId: sumber.subId,
    subEn: sumber.subEn,
    sumberData: sumber.sumberData,
    pdfUrl: sumber.pdfUrl,
    videoId: sumber.videoId,
    bagian,
  };
});

const SERI_CHEMICAL_EOR: Seri[] = ["surfaktan", "alkaline", "polimer"].map((id, index) => {
  const sumber = SUMBER_MATERI_CHEMICAL_EOR[id];
  return {
    id,
    nomor: index + 1,
    judulId: sumber.judulId,
    judulEn: sumber.judulEn,
    subId: sumber.subId,
    subEn: sumber.subEn,
    sumberData: sumber.sumberData,
    pdfUrl: sumber.pdfUrl,
    videoId: sumber.videoId,
    bagian: [
      {
        id: "dasar",
        judulId: sumber.judulId,
        judulEn: sumber.judulEn,
        ringkasanKey: sumber.sumberData,
      },
    ],
  };
});

const sumberNihongo =
  SUMBER_MATERI_BAHASA_JEPANG["bab1-bjp"] ?? SUMBER_MATERI_BAHASA_JEPANG["bab1-bin"];

const SERI_NIHONGO: Seri[] = [
  {
    id: "n5",
    nomor: 1,
    judulId: "Minna no Nihongo N5",
    judulEn: "Minna no Nihongo N5",
    subId: "Bab 1: Hiragana, Katakana & Gramatika Dasar",
    subEn: "Chapter 1: Hiragana, Katakana & Basic Grammar",
    sumberData: sumberNihongo.sumberData,
    pdfUrl: sumberNihongo.pdfUrl,
    videoId: sumberNihongo.videoId,
    bagian: [
      { id: "bab-1", judulId: "Bab 1", judulEn: "Chapter 1" },
    ],
  },
];

const sumberTajwid = SUMBER_MATERI_TAJWID["al-fatihah"];

const SERI_TAJWID: Seri[] = [
  {
    id: "al-fatihah",
    nomor: 1,
    judulId: "Tajwid Al-Fatihah",
    judulEn: "Tajweed of Al-Fatihah",
    subId: "Hukum mad, nun/mim, dan qalqalah",
    subEn: "Mad, nun/mim, and qalqalah rules",
    sumberData: sumberTajwid.sumberData,
    pdfUrl: sumberTajwid.pdfUrl,
    videoId: sumberTajwid.videoId,
    bagian: [
      { id: "al-fatihah", judulId: "Surah Al-Fatihah", judulEn: "Surah Al-Fatihah" },
    ],
  },
];

export const KATALOG: Mapel[] = [
  {
    id: "petrofisika",
    namaId: "Petrofisika",
    namaEn: "Petrophysics",
    pendekId: "Petro",
    pendekEn: "Petro",
    stamp: "petrofisika",
    seri: SERI_PETROFISIKA,
  },
  {
    id: "chemical-eor",
    namaId: "Chemical EOR",
    namaEn: "Chemical EOR",
    pendekId: "EOR",
    pendekEn: "EOR",
    stamp: "chemicalEor",
    seri: SERI_CHEMICAL_EOR,
  },
  {
    id: "bahasa-jepang",
    namaId: "Bahasa Jepang",
    namaEn: "Japanese",
    pendekId: "Nihongo",
    pendekEn: "Japanese",
    stamp: "nihongo",
    seri: SERI_NIHONGO,
  },
  {
    id: "tajwid",
    namaId: "Tajwid",
    namaEn: "Tajweed",
    pendekId: "Tajwid",
    pendekEn: "Tajweed",
    stamp: "tajwid",
    seri: SERI_TAJWID,
  },
];

export function getMapel(id: string | undefined): Mapel | undefined {
  return KATALOG.find((mapel) => mapel.id === id);
}

export function getSeri(mapelId: string | undefined, seriId: string | undefined): Seri | undefined {
  const mapel = getMapel(mapelId);
  if (!mapel) return undefined;
  return (
    mapel.seri.find((seri) => seri.id === seriId) ??
    mapel.seri.find((seri) => String(seri.nomor) === String(seriId))
  );
}

export function getBagian(seri: Seri | undefined, bagianId: string | undefined): Bagian | undefined {
  if (!seri) return undefined;
  return seri.bagian.find((bagian) => bagian.id === bagianId);
}

/** "Seri 2 dari 3" untuk subjudul kartu mapel. */
export function labelSeri(seri: Seri, mapel: Mapel): string {
  return `Seri ${seri.nomor} dari ${mapel.seri.length}`;
}

/** Jumlah bagian seluruh mapel, dipakai progres "x dari y". */
export function totalBagian(mapel: Mapel): number {
  return mapel.seri.reduce((sum, seri) => sum + seri.bagian.length, 0);
}
