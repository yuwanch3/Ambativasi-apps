import { useRouter } from "expo-router";
import React, { useState } from "react";
import { Text, View } from "react-native";

import { AuthFrame } from "../../components/auth/AuthFrame";
import { Icon, InkButton, InkInput, InkPressable, Mascot } from "../../components/ink";
import { useLanguage } from "../../context/LanguageContext";
import { daftarAkun } from "../../src/services/authApi";
import { useInk } from "../../src/theme";
import { keLogin, kembaliAtau } from "../../src/utils/navigasi";

const MIN_SANDI = 8;

export default function DaftarScreen() {
  const { palette, font } = useInk();
  const { language, tr } = useLanguage();
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [sandi, setSandi] = useState("");
  const [lihatSandi, setLihatSandi] = useState(false);
  const [sibuk, setSibuk] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);
  const [sukses, setSukses] = useState<string | null>(null);

  const submit = async () => {
    setGalat(null);
    setSukses(null);
    if (!username.trim() || !email.trim() || !sandi) {
      setGalat(tr("Isi nama pengguna, email, dan kata sandi.", "Fill in username, email, and password."));
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setGalat(tr("Format email tidak valid.", "Invalid email format."));
      return;
    }
    if (sandi.length < MIN_SANDI) {
      setGalat(tr(`Kata sandi minimal ${MIN_SANDI} karakter.`, `Password must be at least ${MIN_SANDI} characters.`));
      return;
    }
    setSibuk(true);
    try {
      await daftarAkun(username.trim(), email.trim(), sandi);
      setSukses(
        language === "en"
          ? "Account created. Taking you to sign in..."
          : "Akun berhasil dibuat. Mengarahkan ke halaman masuk...",
      );
      setTimeout(() => keLogin(router), 1200);
    } catch (error) {
      setGalat(error instanceof Error ? error.message : tr("Pendaftaran gagal.", "Sign up failed."));
    } finally {
      setSibuk(false);
    }
  };

  return (
    <AuthFrame>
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
          {tr("Daftar", "Sign up")}
        </Text>
        <Text style={{ color: palette.mute, fontFamily: font.body, fontSize: 16 }}>
          {tr("Buat akun untuk mulai belajar", "Create an account to start learning")}
        </Text>
      </View>

      <View style={{ gap: 16 }}>
        <InkInput
          label={tr("Nama pengguna", "Username")}
          value={username}
          onChangeText={setUsername}
          autoCapitalize="words"
          autoComplete="name"
          maxLength={40}
        />
        <InkInput
          label="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoComplete="email"
          placeholder="nama@email.com"
        />
        <InkInput
          label={tr("Kata sandi", "Password")}
          value={sandi}
          onChangeText={setSandi}
          secureTextEntry={!lihatSandi}
          onToggleSecure={() => setLihatSandi((v) => !v)}
          autoComplete="password"
          note={tr(`Minimal ${MIN_SANDI} karakter`, `At least ${MIN_SANDI} characters`)}
        />
      </View>

      {galat ? (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginTop: 10 }}>
          <Icon name="x-circle" size={16} color={palette.vermilion} />
          <Text style={{ flex: 1, color: palette.ink, fontFamily: font.body, fontSize: 13 }}>
            {galat}
          </Text>
        </View>
      ) : null}
      {sukses ? (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginTop: 10 }}>
          <Icon name="check-circle" size={16} color={palette.blue} />
          <Text style={{ flex: 1, color: palette.ink, fontFamily: font.body, fontSize: 13 }}>
            {sukses}
          </Text>
        </View>
      ) : null}

      <View style={{ flex: 1, minHeight: 40 }} />

      <InkButton label={tr("Daftar", "Sign up")} onPress={submit} loading={sibuk} />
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
          {tr("Sudah punya akun?", "Already have an account?")}
        </Text>
        <InkPressable
          onPress={() => kembaliAtau(router, "/auth/login")}
          accessibilityLabel={tr("Masuk ke akun", "Sign in to your account")}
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
            {tr("Masuk", "Sign in")}
          </Text>
        </InkPressable>
      </View>
    </AuthFrame>
  );
}
