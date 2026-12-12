import API_URL, { apiFetch } from "../../config";
import type { SessionUser } from "./sessionStore";

/** Panggilan autentikasi dasar. Semua respons server dibaca sebagai JSON. */

async function bacaJson(response: Response): Promise<any> {
  const teks = await response.text();
  try {
    return JSON.parse(teks);
  } catch {
    throw new Error("Respon server tidak valid.");
  }
}

export type LoginHasil = {
  user: SessionUser;
  token: string | null;
  message: string;
};

export async function masuk(email: string, password: string): Promise<LoginHasil> {
  const response = await apiFetch(`${API_URL}/login.php`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await bacaJson(response);
  if (!data.success) {
    throw new Error(data.message || "Email atau kata sandi salah.");
  }
  const user = data.user ?? {};
  return {
    user: {
      id: Number(user.id ?? 0),
      username: user.username || "",
      email: user.email || email,
      profile_image: user.profile_image ?? null,
    },
    token: user.auth_token ?? null,
    message: data.message || "Berhasil masuk.",
  };
}

export async function daftarAkun(
  username: string,
  email: string,
  password: string,
): Promise<string> {
  const response = await apiFetch(`${API_URL}/register.php`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, email, password }),
  });
  const data = await bacaJson(response);
  if (!(data.success || data.status === "success")) {
    throw new Error(data.message || "Pendaftaran gagal.");
  }
  return data.message || "Akun berhasil dibuat. Silakan masuk.";
}

export async function lupaKataSandi(email: string): Promise<string> {
  const response = await apiFetch(`${API_URL}/forgot-password.php`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
  });
  const data = await bacaJson(response);
  if (!(data.success || data.status === "success")) {
    throw new Error(data.message || "Permintaan reset gagal dikirim.");
  }
  return data.message || "Petunjuk reset sudah dikirim.";
}

export async function simpanKataSandiBaru(
  email: string,
  password: string,
  token: string,
): Promise<string> {
  const response = await apiFetch(`${API_URL}/update-password.php`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, token }),
  });
  const data = await bacaJson(response);
  if (!(data.success || data.status === "success")) {
    throw new Error(data.message || "Kata sandi gagal diperbarui.");
  }
  return data.message || "Kata sandi berhasil diperbarui.";
}
