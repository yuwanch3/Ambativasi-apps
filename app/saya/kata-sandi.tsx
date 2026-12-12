import { useRouter } from "expo-router";
import React, { useState } from "react";
import { Text, View } from "react-native";

import { Icon, InkButton, InkDialog, InkInput, ScreenShell } from "../../components/ink";
import { useSession } from "../../src/hooks/useSession";
import { ubahKataSandi } from "../../src/services/akunApi";
import { useInk } from "../../src/theme";

const MIN_SANDI = 8;

export default function UbahKataSandiScreen() {
  const { palette, font } = useInk();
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
      setGalat("Isi ketiga kolom kata sandi.");
      return;
    }
    if (baru.length < MIN_SANDI) {
      setGalat(`Kata sandi baru minimal ${MIN_SANDI} karakter.`);
      return;
    }
    if (baru === lama) {
      setGalat("Kata sandi baru harus berbeda dari yang lama.");
      return;
    }
    if (baru !== ulangi) {
      setGalatUlangi("Kata sandi tidak sama");
      return;
    }
    if (!user?.email) {
      setGalat("Email akun belum dimuat. Coba lagi.");
      return;
    }

    setSibuk(true);
    try {
      await ubahKataSandi(user.email, lama, baru);
      setSelesai(true);
    } catch (error) {
      setGalat(error instanceof Error ? error.message : "Kata sandi gagal diperbarui.");
    } finally {
      setSibuk(false);
    }
  };

  return (
    <ScreenShell
      header={{ title: "Ubah kata sandi", onBack: kembali }}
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
        Masukkan kata sandi lama, lalu buat yang baru.
      </Text>

      <View style={{ gap: 16, marginTop: 8 }}>
        <InkInput
          label="Kata sandi saat ini"
          value={lama}
          onChangeText={setLama}
          secureTextEntry={!lihatLama}
          onToggleSecure={() => setLihatLama((v) => !v)}
          autoComplete="off"
        />

        <View style={{ gap: 6 }}>
          <InkInput
            label="Kata sandi baru"
            value={baru}
            onChangeText={setBaru}
            secureTextEntry={!lihatBaru}
            onToggleSecure={() => setLihatBaru((v) => !v)}
            autoComplete="off"
          />
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <Icon name="check" size={16} color={palette.blue} />
            <Text style={{ flex: 1, color: palette.mute, fontFamily: font.body, fontSize: 13 }}>
              Minimal {MIN_SANDI} karakter, dan berbeda dari yang lama
            </Text>
          </View>
        </View>

        <InkInput
          label="Ulangi kata sandi baru"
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
        <InkButton label="Simpan kata sandi" onPress={simpan} loading={sibuk} />
      </View>

      <InkDialog
        visible={selesai}
        title="Kata sandi diperbarui"
        message="Gunakan kata sandi baru saat masuk berikutnya."
        confirmLabel="Selesai"
        cancelLabel="Tutup"
        onConfirm={() => {
          setSelesai(false);
          kembali();
        }}
        onCancel={() => setSelesai(false)}
      />
    </ScreenShell>
  );
}
