import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import { Text, View } from "react-native";

import { AuthFrame } from "../../components/auth/AuthFrame";
import { Icon, InkButton, InkInput } from "../../components/ink";
import { simpanKataSandiBaru } from "../../src/services/authApi";
import { useInk } from "../../src/theme";
import { keLogin } from "../../src/utils/navigasi";

const MIN_SANDI = 8;

export default function KataSandiBaruScreen() {
  const { palette, font } = useInk();
  const router = useRouter();
  const params = useLocalSearchParams<{ email?: string; token?: string }>();
  const email = typeof params.email === "string" ? params.email : "";
  const token = typeof params.token === "string" ? params.token : "";
  const [sandi, setSandi] = useState("");
  const [lihat, setLihat] = useState(false);
  const [sibuk, setSibuk] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);
  const [sukses, setSukses] = useState<string | null>(null);

  const submit = async () => {
    setGalat(null);
    setSukses(null);
    if (!email || !token) {
      setGalat("Tautan reset tidak lengkap. Minta tautan baru dari halaman Lupa kata sandi.");
      return;
    }
    if (sandi.length < MIN_SANDI) {
      setGalat(`Kata sandi minimal ${MIN_SANDI} karakter.`);
      return;
    }
    setSibuk(true);
    try {
      const pesan = await simpanKataSandiBaru(email, sandi, token);
      setSukses(pesan);
      setTimeout(() => keLogin(router), 1500);
    } catch (error) {
      setGalat(error instanceof Error ? error.message : "Kata sandi gagal diperbarui.");
    } finally {
      setSibuk(false);
    }
  };

  return (
    <AuthFrame>
      <View
        style={{
          width: 84,
          height: 84,
          borderRadius: 20,
          borderWidth: 2,
          borderColor: palette.ink,
          backgroundColor: palette.vermilion,
          alignItems: "center",
          justifyContent: "center",
          marginBottom: 16,
        }}
      >
        <Icon name="key" size={36} />
      </View>

      <Text style={{ color: palette.ink, fontFamily: font.display, fontSize: 40, lineHeight: 46 }}>
        Buat kata sandi baru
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
        Pilih kata sandi yang belum pernah kamu pakai.
      </Text>

      <InkInput
        label="Kata sandi baru"
        value={sandi}
        onChangeText={setSandi}
        secureTextEntry={!lihat}
        onToggleSecure={() => setLihat((v) => !v)}
        autoComplete="password"
        note={`Minimal ${MIN_SANDI} karakter`}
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

      <InkButton label="Simpan dan masuk" onPress={submit} loading={sibuk} />
    </AuthFrame>
  );
}
