import * as ImageManipulator from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";

import API_URL, { apiFetch } from "../../config";
import { patchSessionUser } from "./sessionStore";

/**
 * Unggah foto profil (dipakai layar Ubah profil).
 * Pemilih gambar memakai pemotong bawaan sistem (rasio 1:1), lalu hasilnya
 * diperkecil ke 512 px sebelum dikirim ke server.
 */
export async function pilihDanUnggahFoto(email: string): Promise<string> {
  const izin = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!izin.granted) {
    throw new Error("Aplikasi butuh izin galeri untuk mengganti foto profil.");
  }

  const hasil = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.9,
  });
  if (hasil.canceled || !hasil.assets[0]?.uri) {
    return "";
  }

  let uri = hasil.assets[0].uri;
  try {
    const kecil = await ImageManipulator.manipulateAsync(
      uri,
      [{ resize: { width: 512 } }],
      { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG },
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
    throw new Error(data.message || "Foto profil gagal diunggah.");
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
      throw new Error(data.message || "Nama pengguna gagal disimpan.");
    }
  }

  await patchSessionUser({ username: trimmed });
}
