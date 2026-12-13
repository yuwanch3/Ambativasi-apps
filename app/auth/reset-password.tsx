import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import { Text, View } from "react-native";

import { AuthFrame } from "../../components/auth/AuthFrame";
import { Icon, InkButton, InkInput } from "../../components/ink";
import { useLanguage } from "../../context/LanguageContext";
import { simpanKataSandiBaru } from "../../src/services/authApi";
import { useInk } from "../../src/theme";
import { keLogin } from "../../src/utils/navigasi";

const MIN_SANDI = 8;

export default function KataSandiBaruScreen() {
  const { palette, font } = useInk();
  const { language, tr } = useLanguage();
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
      setGalat(
        tr(
          "Tautan reset tidak lengkap. Minta tautan baru dari halaman Lupa kata sandi.",
          "The reset link is incomplete. Request a new link from the Forgot password page.",
        ),
      );
      return;
    }
    if (sandi.length < MIN_SANDI) {
      setGalat(
        tr(`Kata sandi minimal ${MIN_SANDI} karakter.`, `Password must be at least ${MIN_SANDI} characters.`),
      );
      return;
    }
    setSibuk(true);
    try {
      await simpanKataSandiBaru(email, sandi, token);
      setSukses(
        language === "en"
          ? "Password updated. Taking you to sign in..."
          : "Kata sandi berhasil diperbarui. Mengarahkan ke halaman masuk...",
      );
      setTimeout(() => keLogin(router), 1500);
    } catch (error) {
      setGalat(
        error instanceof Error
          ? error.message
          : tr("Kata sandi gagal diperbarui.", "Could not update the password."),
      );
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
        {tr("Buat kata sandi baru", "Create a new password")}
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
        {tr(
          "Pilih kata sandi yang belum pernah kamu pakai.",
          "Choose a password you have never used before.",
        )}
      </Text>

      <InkInput
        label={tr("Kata sandi baru", "New password")}
        value={sandi}
        onChangeText={setSandi}
        secureTextEntry={!lihat}
        onToggleSecure={() => setLihat((v) => !v)}
        autoComplete="password"
        note={tr(`Minimal ${MIN_SANDI} karakter`, `At least ${MIN_SANDI} characters`)}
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

      <InkButton label={tr("Simpan dan masuk", "Save and sign in")} onPress={submit} loading={sibuk} />
    </AuthFrame>
  );
}
