import API_URL, { apiFetch } from "../../config";
import { pesanAktif } from "../utils/pesan";

/** Endpoint akun: ubah email bertiket dan ubah kata sandi. */

async function bacaJson(response: Response): Promise<any> {
  const teks = await response.text();
  try {
    return JSON.parse(teks);
  } catch {
    throw new Error(pesanAktif("Respon server tidak valid.", "Invalid server response."));
  }
}

export type HasilKirimKode =
  | { ok: true; cooldown: number; ttl: number }
  | { ok: false; pesan: string; cooldown?: number };

export async function kirimKodeVerifikasi(email: string): Promise<HasilKirimKode> {
  const response = await apiFetch(`${API_URL}/send-verification-code.php`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
  });
  const data = await bacaJson(response);
  if (data.status === "success" || data.success) {
    return {
      ok: true,
      cooldown: Number(data.cooldown ?? 60),
      ttl: Number(data.ttl ?? 300),
    };
  }
  return {
    ok: false,
    pesan: data.message || pesanAktif("Kode verifikasi gagal dikirim.", "Could not send the verification code."),
    cooldown: data.cooldown != null ? Number(data.cooldown) : undefined,
  };
}

export type HasilVerifikasi =
  | { ok: true; ticket: string; ttl: number }
  | { ok: false; pesan: string };

export async function verifikasiKode(email: string, code: string): Promise<HasilVerifikasi> {
  const response = await apiFetch(`${API_URL}/verify-code.php`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, code }),
  });
  const data = await bacaJson(response);
  if ((data.status === "success" || data.success) && data.ticket) {
    return { ok: true, ticket: String(data.ticket), ttl: Number(data.ttl ?? 600) };
  }
  return {
    ok: false,
    pesan: data.message || pesanAktif("Kode verifikasi tidak valid atau sudah kedaluwarsa.", "Invalid or expired verification code."),
  };
}

export async function simpanEmailBaru(
  currentEmail: string,
  newEmail: string,
  ticket: string,
): Promise<string> {
  const response = await apiFetch(`${API_URL}/update-email.php`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ current_email: currentEmail, new_email: newEmail, ticket }),
  });
  const data = await bacaJson(response);
  if (data.status === "success" || data.success) {
    return data.message || pesanAktif("Email berhasil diperbarui.", "Email updated successfully.");
  }
  throw new Error(data.message || pesanAktif("Email gagal diperbarui.", "Could not update the email."));
}

export async function ubahKataSandi(
  email: string,
  oldPassword: string,
  newPassword: string,
): Promise<string> {
  const response = await apiFetch(`${API_URL}/change-password.php`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, old_password: oldPassword, new_password: newPassword }),
  });
  const data = await bacaJson(response);
  if (data.status === "success" || data.success) {
    return data.message || pesanAktif("Kata sandi berhasil diperbarui.", "Password updated successfully.");
  }
  throw new Error(data.message || pesanAktif("Kata sandi gagal diperbarui.", "Could not update the password."));
}
