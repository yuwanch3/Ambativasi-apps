import { useRouter } from "expo-router";
import React, { useState } from "react";
import { Text, View } from "react-native";

import { Icon, InkButton, InkDialog, InkInput, ScreenShell } from "../../components/ink";
import { useLanguage } from "../../context/LanguageContext";
import { useSession } from "../../src/hooks/useSession";
import { ubahKataSandi } from "../../src/services/akunApi";
import { useInk } from "../../src/theme";

const MIN_SANDI = 8;

export default function UbahKataSandiScreen() {
  const { palette, font } = useInk();
  const { tr } = useLanguage();
  const router = useRouter();
  const { user } = useSession();
  const [lama, setLama] = useState("");
  const [baru, setBaru] = useState("");
  const [ulangi, setUlangi] = useState("");
  const [lihatLama, setLihatLama] = useState(false);
  const [lihatBaru, setLihatBaru] = useState(false);
  const [lihatUlangi, setLihatUlangi] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);
  const [galatUlangi, setGalatUlangi] = useState<string | null>(null);
  const [sibuk, setSibuk] = useState(false);
  const [selesai, setSelesai] = useState(false);

  const kembali = () => (router.canGoBack() ? router.back() : router.replace("/saya/pengaturan"));

  const simpan = async () => {
    setGalat(null);
    setGalatUlangi(null);

    if (!lama || !baru || !ulangi) {
      setGalat(tr("Isi ketiga kolom kata sandi.", "Fill in all three password fields."));
      return;
    }
    if (baru.length < MIN_SANDI) {
      setGalat(
        tr(
          `Kata sandi baru minimal ${MIN_SANDI} karakter.`,
          `The new password must be at least ${MIN_SANDI} characters.`,
        ),
      );
      return;
    }
    if (baru === lama) {
      setGalat(
        tr(
          "Kata sandi baru harus berbeda dari yang lama.",
          "The new password must differ from the old one.",
        ),
      );
      return;
    }
    if (baru !== ulangi) {
      setGalatUlangi(tr("Kata sandi tidak sama", "Passwords do not match"));
      return;
    }
    if (!user?.email) {
      setGalat(tr("Email akun belum dimuat. Coba lagi.", "Your account email is not loaded yet. Try again."));
      return;
    }

    setSibuk(true);
    try {
      await ubahKataSandi(user.email, lama, baru);
      setSelesai(true);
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
    <ScreenShell
      header={{ title: tr("Ubah kata sandi", "Change password"), onBack: kembali }}
      contentStyle={{ paddingBottom: 40 }}
    >
      <Text
        style={{
          color: palette.ink,
          fontFamily: font.body,
          fontSize: 16,
          lineHeight: 23,
          marginBottom: 8,
        }}
      >
        {tr(
          "Masukkan kata sandi lama, lalu buat yang baru.",
          "Enter your old password, then create a new one.",
        )}
      </Text>

      <View style={{ gap: 16, marginTop: 8 }}>
        <InkInput
          label={tr("Kata sandi saat ini", "Current password")}
          value={lama}
          onChangeText={setLama}
          secureTextEntry={!lihatLama}
          onToggleSecure={() => setLihatLama((v) => !v)}
          autoComplete="off"
        />

        <View style={{ gap: 6 }}>
          <InkInput
            label={tr("Kata sandi baru", "New password")}
            value={baru}
            onChangeText={setBaru}
            secureTextEntry={!lihatBaru}
            onToggleSecure={() => setLihatBaru((v) => !v)}
            autoComplete="off"
          />
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <Icon name="check" size={16} color={palette.blue} />
            <Text style={{ flex: 1, color: palette.mute, fontFamily: font.body, fontSize: 13 }}>
              {tr(
                `Minimal ${MIN_SANDI} karakter, dan berbeda dari yang lama`,
                `At least ${MIN_SANDI} characters, and different from the old one`,
              )}
            </Text>
          </View>
        </View>

        <InkInput
          label={tr("Ulangi kata sandi baru", "Repeat new password")}
          value={ulangi}
          onChangeText={setUlangi}
          secureTextEntry={!lihatUlangi}
          onToggleSecure={() => setLihatUlangi((v) => !v)}
          autoComplete="off"
          error={galatUlangi ?? undefined}
        />

        {galat ? (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
              padding: 12,
              borderRadius: 12,
              borderWidth: 2,
              borderColor: palette.vermilion,
              backgroundColor: palette.vermilionTint,
            }}
          >
            <Icon name="x-circle" size={18} color={palette.vermilion} />
            <Text style={{ flex: 1, color: palette.ink, fontFamily: font.body, fontSize: 14 }}>
              {galat}
            </Text>
          </View>
        ) : null}
      </View>

      <View style={{ marginTop: 28 }}>
        <InkButton
          label={tr("Simpan kata sandi", "Save password")}
          onPress={simpan}
          loading={sibuk}
        />
      </View>

      <InkDialog
        visible={selesai}
        title={tr("Kata sandi diperbarui", "Password updated")}
        message={tr(
          "Gunakan kata sandi baru saat masuk berikutnya.",
          "Use the new password the next time you sign in.",
        )}
        confirmLabel={tr("Selesai", "Done")}
        cancelLabel={tr("Tutup", "Close")}
        onConfirm={() => {
          setSelesai(false);
          kembali();
        }}
        onCancel={() => setSelesai(false)}
      />
    </ScreenShell>
  );
}
