import API_URL, { apiFetch } from "../../config";
import { pesanAktif } from "../utils/pesan";
import type { SessionUser } from "./sessionStore";

/** Panggilan autentikasi dasar. Semua respons server dibaca sebagai JSON. */

async function bacaJson(response: Response): Promise<any> {
  const teks = await response.text();
  try {
    return JSON.parse(teks);
  } catch {
    throw new Error(pesanAktif("Respon server tidak valid.", "Invalid server response."));
  }
}

export type LoginHasil = {
  user: SessionUser;
  token: string | null;
  message: string;
};

export async function masuk(identifier: string, password: string): Promise<LoginHasil> {
  const response = await apiFetch(`${API_URL}/login.php`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    // "identifier" untuk API baru; "email" menjaga kompatibilitas server lama.
    body: JSON.stringify({ identifier, email: identifier, password }),
  });
  const data = await bacaJson(response);
  if (!data.success) {
    throw new Error(data.message || pesanAktif("Email/username atau kata sandi salah.", "Incorrect email/username or password."));
  }
  const user = data.user ?? {};
  return {
    user: {
      id: Number(user.id ?? 0),
      username: user.username || "",
      email: user.email || identifier,
      profile_image: user.profile_image ?? null,
    },
    token: user.auth_token ?? null,
    message: data.message || pesanAktif("Berhasil masuk.", "Signed in successfully."),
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
    throw new Error(data.message || pesanAktif("Pendaftaran gagal.", "Sign up failed."));
  }
  return data.message || pesanAktif("Akun berhasil dibuat. Silakan masuk.", "Account created. Please sign in.");
}

export async function lupaKataSandi(email: string): Promise<string> {
  const response = await apiFetch(`${API_URL}/forgot-password.php`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
  });
  const data = await bacaJson(response);
  if (!(data.success || data.status === "success")) {
    throw new Error(data.message || pesanAktif("Permintaan reset gagal dikirim.", "Could not send the reset request."));
  }
  return data.message || pesanAktif("Petunjuk reset sudah dikirim.", "Reset instructions have been sent.");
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
    throw new Error(data.message || pesanAktif("Kata sandi gagal diperbarui.", "Could not update the password."));
  }
  return data.message || pesanAktif("Kata sandi berhasil diperbarui.", "Password updated successfully.");
}
