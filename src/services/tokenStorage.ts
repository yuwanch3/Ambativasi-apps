import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const TOKEN_KEY = "ambativasi.auth_token";
const LEGACY_SESSION_KEY = "userSession";

/**
 * Satu-satunya tempat token disimpan.
 * Native: expo-secure-store (terenkripsi). Web: AsyncStorage karena
 * SecureStore tidak tersedia di browser (hanya untuk pratinjau web).
 */
export async function getAuthToken(): Promise<string | null> {
  try {
    if (Platform.OS === "web") {
      return await AsyncStorage.getItem(TOKEN_KEY);
    }
    return await SecureStore.getItemAsync(TOKEN_KEY);
  } catch {
    return null;
  }
}

export async function setAuthToken(token: string): Promise<void> {
  if (Platform.OS === "web") {
    await AsyncStorage.setItem(TOKEN_KEY, token);
    return;
  }
  await SecureStore.setItemAsync(TOKEN_KEY, token, {
    keychainAccessible: SecureStore.WHEN_UNLOCKED,
  });
}

export async function clearAuthToken(): Promise<void> {
  try {
    if (Platform.OS === "web") {
      await AsyncStorage.removeItem(TOKEN_KEY);
      return;
    }
    await SecureStore.deleteItemAsync(TOKEN_KEY);
  } catch {
    // abaikan: token mungkin belum pernah dibuat
  }
}

/**
 * Dipanggil sekali saat aplikasi dibuka. Memindahkan auth_token lama yang
 * masih menempel di AsyncStorage `userSession` ke SecureStore, lalu membuang
 * salinannya dari AsyncStorage sesuai BACKEND.md F.
 */
export async function migrateLegacyToken(): Promise<void> {
  try {
    const raw = await AsyncStorage.getItem(LEGACY_SESSION_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const legacyToken = parsed?.auth_token;
    if (typeof legacyToken === "string" && legacyToken.length > 0) {
      const existing = await getAuthToken();
      if (!existing) await setAuthToken(legacyToken);
      delete parsed.auth_token;
      await AsyncStorage.setItem(LEGACY_SESSION_KEY, JSON.stringify(parsed));
    }
  } catch {
    // data sesi lama rusak: biarkan, sesi akan dibersihkan saat login
  }
}
