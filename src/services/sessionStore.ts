import AsyncStorage from "@react-native-async-storage/async-storage";

import { clearAuthToken } from "./tokenStorage";

const SESSION_KEY = "userSession";

export type SessionUser = {
  id: number;
  username: string;
  email: string;
  profile_image: string | null;
};

type Listener = (user: SessionUser | null) => void;

const listeners = new Set<Listener>();
let cached: SessionUser | null = null;
let loaded = false;

function notify(user: SessionUser | null) {
  cached = user;
  loaded = true;
  listeners.forEach((fn) => fn(user));
}

export function subscribeSession(fn: Listener): () => void {
  listeners.add(fn);
  if (loaded) fn(cached);
  return () => {
    listeners.delete(fn);
  };
}

/** Nilai sesi yang sudah dibaca dari AsyncStorage (untuk render pertama). */
export function getCachedSessionUser(): SessionUser | null {
  return loaded ? cached : null;
}

export function isSessionLoaded(): boolean {
  return loaded;
}

export async function getSessionUser(): Promise<SessionUser | null> {
  if (loaded) return cached;
  try {
    const raw = await AsyncStorage.getItem(SESSION_KEY);
    if (!raw) {
      notify(null);
      return null;
    }
    const parsed = JSON.parse(raw) as SessionUser;
    notify(parsed);
    return parsed;
  } catch {
    notify(null);
    return null;
  }
}

export async function saveSessionUser(user: SessionUser): Promise<void> {
  await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(user));
  notify(user);
}

export async function patchSessionUser(
  patch: Partial<SessionUser>,
): Promise<SessionUser | null> {
  const current = await getSessionUser();
  if (!current) return null;
  const next = { ...current, ...patch };
  await saveSessionUser(next);
  return next;
}

/** Keluar: hapus sesi tampilan dan token Bearer sekaligus. */
export async function clearSessionUser(): Promise<void> {
  await AsyncStorage.removeItem(SESSION_KEY);
  await clearAuthToken();
  notify(null);
}
