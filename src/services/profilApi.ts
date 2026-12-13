import * as ImageManipulator from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";

import API_URL, { apiFetch } from "../../config";
import { pesanAktif } from "../utils/pesan";
import { patchSessionUser } from "./sessionStore";

export type FotoPilihan = { uri: string; width: number; height: number };

/**
 * Buka galeri tanpa pemotong bawaan sistem.
 * Pemotongan dilakukan di dalam aplikasi supaya pengguna selalu mendapat
 * pratinjau dan tombol simpan yang jelas (lihat layar Ubah profil).
 */
export async function pilihFotoProfil(): Promise<FotoPilihan | null> {
  const izin = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!izin.granted) {
    throw new Error(pesanAktif("Aplikasi butuh izin galeri untuk mengganti foto profil.", "The app needs gallery permission to change your profile photo."));
  }

  const hasil = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    allowsEditing: false,
    quality: 1,
  });
  const aset = hasil.canceled ? undefined : hasil.assets[0];
  if (!aset?.uri) return null;
  return { uri: aset.uri, width: aset.width ?? 1, height: aset.height ?? 1 };
}

/**
 * Potong persegi di tengah, perkecil ke 512 px, lalu unggah.
 * Ukuran asli dipakai untuk menghitung area potong sehingga hasilnya tidak
 * gepeng walau gambar bukan persegi.
 */
export async function unggahFotoProfil(email: string, foto: FotoPilihan): Promise<string> {
  let uri = foto.uri;
  try {
    const lebar = foto.width || 1;
    const tinggi = foto.height || 1;
    const sisi = Math.min(lebar, tinggi);
    const crop = {
      originX: Math.max(0, Math.round((lebar - sisi) / 2)),
      originY: Math.max(0, Math.round((tinggi - sisi) / 2)),
      width: sisi,
      height: sisi,
    };
    const kecil = await ImageManipulator.manipulateAsync(
      uri,
      [{ crop }, { resize: { width: 512, height: 512 } }],
      { compress: 0.85, format: ImageManipulator.SaveFormat.JPEG },
    );
    uri = kecil.uri;
  } catch {
    // biarkan ukuran asli bila manipulasi gagal
  }

  const formData = new FormData();
  formData.append("email", email);
  formData.append("image", {
    uri,
    name: `profile_${Date.now()}.jpg`,
    type: "image/jpeg",
  } as any);

  const response = await apiFetch(`${API_URL}/upload-profile.php`, {
    method: "POST",
    body: formData,
  });
  const data = await response.json();
  if (!(data.status === "success" || data.success)) {
    throw new Error(data.message || pesanAktif("Foto profil gagal diunggah.", "Could not upload the profile photo."));
  }
  return data.profile_image as string;
}

/** Simpan nama pengguna baru dan sinkronkan sesi tampilan. */
export async function simpanUsername(email: string, username: string): Promise<void> {
  const trimmed = username.trim();
  if (!trimmed) throw new Error("Nama pengguna tidak boleh kosong.");

  const formData = new FormData();
  formData.append("email", email);
  formData.append("new_username", trimmed);
  formData.append("username", trimmed);

  let response = await apiFetch(
    `${API_URL}/update-username.php?email=${encodeURIComponent(email)}&new_username=${encodeURIComponent(trimmed)}&username=${encodeURIComponent(trimmed)}`,
    { method: "POST", body: formData },
  );
  let data: any = {};
  try {
    data = JSON.parse(await response.text());
  } catch {
    data = {};
  }

  if (!(data.status === "success" || data.success) && !response.ok) {
    response = await apiFetch(
      `${API_URL}/update-username.php?email=${encodeURIComponent(email)}&new_username=${encodeURIComponent(trimmed)}&username=${encodeURIComponent(trimmed)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, new_username: trimmed, username: trimmed }),
      },
    );
    try {
      data = JSON.parse(await response.text());
    } catch {
      data = {};
    }
    if (!(data.status === "success" || data.success) && !response.ok) {
      throw new Error(data.message || pesanAktif("Nama pengguna gagal disimpan.", "Could not save the username."));
    }
  }

  await patchSessionUser({ username: trimmed });
}
