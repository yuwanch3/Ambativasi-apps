import API_URL from "../../config";

/** URL foto profil dari server; null bila belum ada foto. */
export function fotoProfil(path: string | null | undefined): string | null {
  if (!path) return null;
  if (path.startsWith("http")) return path;
  return `${API_URL}/${path}`;
}
