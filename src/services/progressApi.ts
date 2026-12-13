import { apiGet, apiPost } from "./apiClient";

export type ProgresSeri = {
  seri: string;
  baca: boolean;
  latih_terbaik: number | null;
  uji_terbaik: number | null;
  uji_terbuka: boolean;
};

export type ProgresMapel = {
  mapel: string;
  seri: ProgresSeri[];
};

export type ProgresResponse = {
  status: string;
  success: boolean;
  streak: number;
  terpanjang: number;
  aktivitas_hari_ini: number;
  target: number;
  syarat_uji: number;
  mapel: ProgresMapel[];
};

export type CatatSesiInput = {
  mapel: string;
  seri: string;
  mode: "latih" | "uji";
  benar: number;
  total: number;
  subtopik?: string | null;
  client_id?: string | null;
};

export type CatatSesiResponse = {
  status: string;
  success: boolean;
  message: string;
  xp_gained: number;
  total_xp: number;
  level: number;
  aktivitas_hari_ini: number;
  target: number;
  streak: number;
  uji_terbuka: boolean;
  syarat_skor: number;
};

export type StatistikSaran = {
  kode: string;
  judul: string;
  teks: string;
  aksi: { label: string; rute: string };
};

export type StatistikResponse = {
  status: string;
  success: boolean;
  mapel: string;
  syarat_uji: number;
  materi: { terbaik: number; rata2: number; kali: number };
  ujian: { terbaik: number; rata2: number; kali: number };
  per_subtopik: { nama: string; rata2: number; kali: number }[];
  saran: StatistikSaran[];
};

export type AktivitasResponse = {
  status: string;
  success: boolean;
  target: number;
  hari: number;
  aktivitas: { tanggal: string; jumlah: number }[];
};

export type LeaderboardEntry = {
  rank: number;
  username: string;
  profile_image: string | null;
  total_xp: number;
  level: number;
  email?: string;
};

export type LeaderboardResponse = {
  status: string;
  success: boolean;
  leaderboard: LeaderboardEntry[];
  me: LeaderboardEntry | null;
};

export type ChatSumber = {
  id: string;
  mapel: string;
  seri: string;
  bagian: string;
  judul: string;
};

export type ChatResponse = {
  status: string;
  success: boolean;
  message?: string;
  reply?: string;
  sumber?: ChatSumber[];
};

export function getProgres(): Promise<ProgresResponse> {
  return apiGet<ProgresResponse>("/progres.php");
}

export function catatSesi(input: CatatSesiInput): Promise<CatatSesiResponse> {
  return apiPost<CatatSesiResponse>("/catat-sesi.php", input);
}

export type CatatTilawahInput = {
  surah: string;
  ayat: number;
  benar: number;
  total: number;
};

export type CatatTilawahResponse = {
  status: string;
  success: boolean;
  message: string;
  xp_gained: number;
  total_xp: number;
  level: number;
  aktivitas_hari_ini: number;
  target: number;
  streak: number;
};

/** Satu sesi Tilawah = satu aktivitas harian + XP sesuai kata benar. */
export function catatTilawah(input: CatatTilawahInput): Promise<CatatTilawahResponse> {
  return apiPost<CatatTilawahResponse>("/catat-tilawah.php", input);
}

export function tandaiBaca(mapel: string, seri: string) {
  return apiPost<{
    status: string;
    success: boolean;
    message: string;
    aktivitas_hari_ini: number;
    target: number;
    streak: number;
  }>("/tandai-baca.php", { mapel, seri });
}

export function getStatistik(mapel: string, lang: "id" | "en" = "id"): Promise<StatistikResponse> {
  return apiGet<StatistikResponse>("/statistik.php", { mapel, lang });
}

export function getAktivitas(hari = 7): Promise<AktivitasResponse> {
  return apiGet<AktivitasResponse>("/aktivitas.php", { hari });
}

export function getLeaderboard(limit = 20): Promise<LeaderboardResponse> {
  return apiGet<LeaderboardResponse>("/get-leaderboard.php", { limit });
}

export function kirimChat(
  messages: { role: "user" | "assistant"; content: string }[],
  context: { subject?: string; topic?: string; mapel?: string; seri?: string; fokus_id?: string },
): Promise<ChatResponse> {
  return apiPost<ChatResponse>("/chat-ai.php", { messages, context });
}

export function imporProgres(payload: {
  items?: unknown[];
  baca?: { mapel: string; seri: string }[];
}) {
  return apiPost<{ status: string; success: boolean; message: string }>("/impor-progres.php", payload);
}
