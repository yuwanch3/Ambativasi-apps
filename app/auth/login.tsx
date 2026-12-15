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
import { useLanguage } from "../../context/LanguageContext";
import { masuk } from "../../src/services/authApi";
import { saveSessionUser } from "../../src/services/sessionStore";
import { setAuthToken } from "../../src/services/tokenStorage";
import { useInk } from "../../src/theme";
import { gantiBersih } from "../../src/utils/navigasi";

type StatusServer = "memeriksa" | "online" | "offline";

export default function MasukScreen() {
  const { palette, font } = useInk();
  const { tr } = useLanguage();
  const router = useRouter();
  const [identitas, setIdentitas] = useState("");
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
    if (!identitas.trim() || !sandi) {
      setGalat(tr("Isi email atau username dan kata sandi.", "Enter your email or username and password."));
      return;
    }
    setGalat(null);
    setSibuk(true);
    try {
      const hasil = await masuk(identitas.trim(), sandi);
      if (hasil.token) await setAuthToken(hasil.token);
      await saveSessionUser(hasil.user);
      gantiBersih(router, "/(tabs)");
    } catch (error) {
      setGalat(error instanceof Error ? error.message : tr("Gagal masuk.", "Sign in failed."));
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
            {tr("Memeriksa koneksi server...", "Checking server connection...")}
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
            {tr("Server belum terhubung.", "The server is not reachable.")}
          </Text>
          <InkPressable
            onPress={cekServer}
            accessibilityLabel={tr("Coba lagi cek server", "Retry server check")}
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
              {tr("Coba lagi", "Try again")}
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
          {tr("Masuk", "Sign in")}
        </Text>
        <Text style={{ color: palette.mute, fontFamily: font.body, fontSize: 16 }}>
          {tr("Masuk untuk melanjutkan belajar", "Sign in to continue learning")}
        </Text>
      </View>

      <View style={{ gap: 16 }}>
        <InkInput
          label={tr("Email atau Username", "Email or Username")}
          value={identitas}
          onChangeText={setIdentitas}
          keyboardType="default"
          autoComplete="username"
          placeholder={tr("nama@email.com atau username", "name@email.com or username")}
        />
        <InkInput
          label={tr("Kata sandi", "Password")}
          value={sandi}
          onChangeText={setSandi}
          secureTextEntry={!lihatSandi}
          onToggleSecure={() => setLihatSandi((v) => !v)}
          autoComplete="password"
          onSubmitEditing={submit}
          returnKeyType="go"
        />

        {galat ? (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
              marginTop: -6,
            }}
          >
            <Icon name="x-circle" size={16} color={palette.vermilion} />
            <Text style={{ flex: 1, color: palette.ink, fontFamily: font.body, fontSize: 13 }}>
              {galat}
            </Text>
          </View>
        ) : null}

        <InkPressable
          onPress={() => router.push("/auth/forgot-password")}
          accessibilityLabel={tr("Lupa kata sandi", "Forgot password")}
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
            {tr("Lupa kata sandi?", "Forgot password?")}
          </Text>
        </InkPressable>
      </View>

      <View style={{ flex: 1, minHeight: 40 }} />

      <InkButton label={tr("Masuk", "Sign in")} onPress={submit} loading={sibuk} />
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
          {tr("Belum punya akun?", "No account yet?")}
        </Text>
        <InkPressable
          onPress={() => router.push("/auth/register")}
          accessibilityLabel={tr("Daftar akun baru", "Create a new account")}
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
            {tr("Daftar", "Sign up")}
          </Text>
        </InkPressable>
      </View>
    </AuthFrame>
  );
}
