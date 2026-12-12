import { useRouter } from "expo-router";
import React, { useState } from "react";
import { Text, View } from "react-native";

import { AuthFrame } from "../../components/auth/AuthFrame";
import { Icon, InkButton, InkInput, InkPressable } from "../../components/ink";
import { lupaKataSandi } from "../../src/services/authApi";
import { useInk } from "../../src/theme";
import { kembaliAtau } from "../../src/utils/navigasi";

export default function LupaKataSandiScreen() {
  const { palette, font } = useInk();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [sibuk, setSibuk] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);
  const [sukses, setSukses] = useState<string | null>(null);

  const kembali = () => kembaliAtau(router, "/auth/login");

  const submit = async () => {
    setGalat(null);
    setSukses(null);
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setGalat("Masukkan email akun yang valid.");
      return;
    }
    setSibuk(true);
    try {
      const pesan = await lupaKataSandi(email.trim());
      setSukses(pesan);
      setTimeout(kembali, 1500);
    } catch (error) {
      setGalat(error instanceof Error ? error.message : "Permintaan reset gagal dikirim.");
    } finally {
      setSibuk(false);
    }
  };

  return (
    <AuthFrame onBack={kembali}>
      <View
        style={{
          width: 84,
          height: 84,
          borderRadius: 20,
          borderWidth: 2,
          borderColor: palette.ink,
          backgroundColor: palette.mark,
          alignItems: "center",
          justifyContent: "center",
          marginBottom: 16,
        }}
      >
        <Icon name="lock" size={36} />
      </View>

      <Text style={{ color: palette.ink, fontFamily: font.display, fontSize: 40, lineHeight: 46 }}>
        Lupa kata sandi?
      </Text>
      <Text
        style={{
          color: palette.ink,
          fontFamily: font.body,
          fontSize: 17,
          lineHeight: 25,
          marginTop: 6,
          marginBottom: 20,
        }}
      >
        Masukkan email akunmu. Kami kirim petunjuk untuk membuat kata sandi baru.
      </Text>

      <InkInput
        label="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoComplete="email"
        placeholder="nama@email.com"
        onSubmitEditing={submit}
        returnKeyType="send"
      />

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

      <View style={{ flex: 1, minHeight: 48 }} />

      <InkButton label="Reset kata sandi" onPress={submit} loading={sibuk} />
      <InkPressable
        onPress={kembali}
        accessibilityLabel="Kembali ke login"
        style={{ minHeight: 48, alignItems: "center", justifyContent: "center", marginTop: 8 }}
      >
        <Text
          style={{
            color: palette.ink,
            fontFamily: font.bodyBold,
            fontSize: 15,
            textDecorationLine: "underline",
          }}
        >
          Kembali ke login
        </Text>
      </InkPressable>
    </AuthFrame>
  );
}
