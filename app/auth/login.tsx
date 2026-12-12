import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import { Text, View } from "react-native";

import { AuthFrame } from "../../components/auth/AuthFrame";
import {
  Icon,
  InkButton,
  InkInput,
  InkPressable,
  Mascot,
} from "../../components/ink";
import API_URL, { apiFetch } from "../../config";
import { masuk } from "../../src/services/authApi";
import { saveSessionUser } from "../../src/services/sessionStore";
import { setAuthToken } from "../../src/services/tokenStorage";
import { useInk } from "../../src/theme";
import { gantiBersih } from "../../src/utils/navigasi";

type StatusServer = "memeriksa" | "online" | "offline";

export default function MasukScreen() {
  const { palette, font } = useInk();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [sandi, setSandi] = useState("");
  const [lihatSandi, setLihatSandi] = useState(false);
  const [sibuk, setSibuk] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);
  const [status, setStatus] = useState<StatusServer>("memeriksa");

  const cekServer = useCallback(async () => {
    setStatus("memeriksa");
    try {
      const response = await apiFetch(`${API_URL}/cek-status.php`, { method: "GET" });
      setStatus(response.ok ? "online" : "offline");
    } catch {
      setStatus("offline");
    }
  }, []);

  useEffect(() => {
    cekServer();
  }, [cekServer]);

  const submit = async () => {
    if (!email.trim() || !sandi) {
      setGalat("Isi email dan kata sandi.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setGalat("Format email tidak valid.");
      return;
    }
    setGalat(null);
    setSibuk(true);
    try {
      const hasil = await masuk(email.trim(), sandi);
      if (hasil.token) await setAuthToken(hasil.token);
      await saveSessionUser(hasil.user);
      gantiBersih(router, "/(tabs)");
    } catch (error) {
      setGalat(error instanceof Error ? error.message : "Gagal masuk.");
    } finally {
      setSibuk(false);
    }
  };

  return (
    <AuthFrame>
      {status === "memeriksa" ? (
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
            padding: 12,
            marginBottom: 20,
            borderRadius: 16,
            borderWidth: 2,
            borderColor: palette.ink,
            backgroundColor: palette.mark,
          }}
        >
          <Icon name="loader" size={20} />
          <Text style={{ flex: 1, color: palette.ink, fontFamily: font.body, fontSize: 15 }}>
            Memeriksa koneksi server...
          </Text>
        </View>
      ) : status === "offline" ? (
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
            padding: 12,
            marginBottom: 20,
            borderRadius: 16,
            borderWidth: 2,
            borderColor: palette.ink,
            backgroundColor: palette.vermilionTint,
          }}
        >
          <Icon name="alert-circle" size={20} color={palette.vermilion} />
          <Text style={{ flex: 1, color: palette.ink, fontFamily: font.bodyBold, fontSize: 15 }}>
            Server belum terhubung.
          </Text>
          <InkPressable
            onPress={cekServer}
            accessibilityLabel="Coba lagi cek server"
            style={{
              minHeight: 44,
              paddingHorizontal: 16,
              justifyContent: "center",
              borderRadius: 12,
              borderWidth: 2,
              borderColor: palette.ink,
              backgroundColor: palette.white,
            }}
          >
            <Text style={{ color: palette.ink, fontFamily: font.bodyBold, fontSize: 14 }}>
              Coba lagi
            </Text>
          </InkPressable>
        </View>
      ) : null}

      <View style={{ alignItems: "center", gap: 8, marginBottom: 22 }}>
        <Mascot size={104} />
        <Text
          style={{
            color: palette.ink,
            fontFamily: font.display,
            fontSize: 40,
            lineHeight: 46,
            marginTop: 4,
          }}
        >
          Masuk
        </Text>
        <Text style={{ color: palette.mute, fontFamily: font.body, fontSize: 16 }}>
          Masuk untuk melanjutkan belajar
        </Text>
      </View>

      <View style={{ gap: 16 }}>
        <InkInput
          label="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoComplete="email"
          placeholder="nama@email.com"
        />
        <InkInput
          label="Kata sandi"
          value={sandi}
          onChangeText={setSandi}
          secureTextEntry={!lihatSandi}
          onToggleSecure={() => setLihatSandi((v) => !v)}
          autoComplete="password"
          onSubmitEditing={submit}
          returnKeyType="go"
        />

        <InkPressable
          onPress={() => router.push("/auth/forgot-password")}
          accessibilityLabel="Lupa kata sandi"
          style={{ alignSelf: "flex-end", minHeight: 44, justifyContent: "center" }}
        >
          <Text
            style={{
              color: palette.ink,
              fontFamily: font.bodyBold,
              fontSize: 15,
              textDecorationLine: "underline",
            }}
          >
            Lupa kata sandi?
          </Text>
        </InkPressable>
      </View>

      {galat ? (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginTop: 8 }}>
          <Icon name="x-circle" size={16} color={palette.vermilion} />
          <Text style={{ flex: 1, color: palette.ink, fontFamily: font.body, fontSize: 13 }}>
            {galat}
          </Text>
        </View>
      ) : null}

      <View style={{ flex: 1, minHeight: 40 }} />

      <InkButton label="Masuk" onPress={submit} loading={sibuk} />
      <View
        style={{
          flexDirection: "row",
          justifyContent: "center",
          alignItems: "center",
          gap: 6,
          marginTop: 14,
        }}
      >
        <Text style={{ color: palette.ink, fontFamily: font.body, fontSize: 15 }}>
          Belum punya akun?
        </Text>
        <InkPressable
          onPress={() => router.push("/auth/register")}
          accessibilityLabel="Daftar akun baru"
          style={{ minHeight: 44, justifyContent: "center" }}
        >
          <Text
            style={{
              color: palette.ink,
              fontFamily: font.bodyBold,
              fontSize: 15,
              textDecorationLine: "underline",
            }}
          >
            Daftar
          </Text>
        </InkPressable>
      </View>
    </AuthFrame>
  );
}
