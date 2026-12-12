import { useRouter } from "expo-router";
import React, { useState } from "react";
import { Text, View } from "react-native";

import { AuthFrame } from "../../components/auth/AuthFrame";
import { Icon, InkButton, InkInput, InkPressable, Mascot } from "../../components/ink";
import { daftarAkun } from "../../src/services/authApi";
import { useInk } from "../../src/theme";
import { keLogin, kembaliAtau } from "../../src/utils/navigasi";

const MIN_SANDI = 8;

export default function DaftarScreen() {
  const { palette, font } = useInk();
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
      setGalat("Isi nama pengguna, email, dan kata sandi.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setGalat("Format email tidak valid.");
      return;
    }
    if (sandi.length < MIN_SANDI) {
      setGalat(`Kata sandi minimal ${MIN_SANDI} karakter.`);
      return;
    }
    setSibuk(true);
    try {
      const pesan = await daftarAkun(username.trim(), email.trim(), sandi);
      setSukses(pesan);
      setTimeout(() => keLogin(router), 1200);
    } catch (error) {
      setGalat(error instanceof Error ? error.message : "Pendaftaran gagal.");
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
          Daftar
        </Text>
        <Text style={{ color: palette.mute, fontFamily: font.body, fontSize: 16 }}>
          Buat akun untuk mulai belajar
        </Text>
      </View>

      <View style={{ gap: 16 }}>
        <InkInput
          label="Nama pengguna"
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
          label="Kata sandi"
          value={sandi}
          onChangeText={setSandi}
          secureTextEntry={!lihatSandi}
          onToggleSecure={() => setLihatSandi((v) => !v)}
          autoComplete="password"
          note={`Minimal ${MIN_SANDI} karakter`}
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

      <InkButton label="Daftar" onPress={submit} loading={sibuk} />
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
          Sudah punya akun?
        </Text>
        <InkPressable
          onPress={() => kembaliAtau(router, "/auth/login")}
          accessibilityLabel="Masuk ke akun"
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
            Masuk
          </Text>
        </InkPressable>
      </View>
    </AuthFrame>
  );
}
