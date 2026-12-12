import { useCallback, useEffect, useRef, useState } from "react";
import { useFocusEffect } from "expo-router";

import { getSessionUser, subscribeSession, SessionUser } from "../services/sessionStore";
import { imporProgresLama } from "../utils/imporProgresLama";

/** Sesi pengguna (tanpa token) dengan pembaruan otomatis setelah login/logout. */
export function useSession() {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getSessionUser().finally(() => {
      if (active) setLoading(false);
    });
    const unsubscribe = subscribeSession((next) => {
      if (active) {
        setUser(next);
        setLoading(false);
      }
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  return { user, loading };
}

/**
 * Data progres server. Menyegarkan saat layar difokuskan dan menyediakan
 * refresh manual untuk setelah menyelesaikan sesi.
 */
export function useProgres() {
  const [data, setData] = useState<import("../services/progressApi").ProgresResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const mounted = useRef(true);

  const refresh = useCallback(async () => {
    try {
      setError(null);
      await imporProgresLama();
      const next = await import("../services/progressApi").then((m) => m.getProgres());
      if (mounted.current) setData(next);
    } catch (e) {
      if (mounted.current) {
        setError(e instanceof Error ? e.message : "Gagal memuat progres.");
      }
    } finally {
      if (mounted.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  return { data, loading, error, refresh };
}
