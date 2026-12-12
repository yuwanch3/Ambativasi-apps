import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, Image, Text, View } from "react-native";

import {
  BackButton,
  Icon,
  InkButton,
  InkInput,
  InkPressable,
  InkShadow,
  ScreenShell,
} from "../../components/ink";
import { useSession } from "../../src/hooks/useSession";
import { pilihDanUnggahFoto, simpanUsername } from "../../src/services/profilApi";
import { patchSessionUser } from "../../src/services/sessionStore";
import { useInk } from "../../src/theme";
import { fotoProfil } from "../../src/utils/foto";

export default function UbahProfilScreen() {
  const { palette, font, radius } = useInk();
  const router = useRouter();
  const { user } = useSession();
  const [nama, setNama] = useState("");
  const [foto, setFoto] = useState<string | null>(null);
  const [mengunggah, setMengunggah] = useState(false);
  const [menyimpan, setMenyimpan] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);

  useEffect(() => {
    setNama(user?.username ?? "");
    setFoto(fotoProfil(user?.profile_image));
  }, [user?.username, user?.profile_image]);

  const kembali = () => (router.canGoBack() ? router.back() : router.replace("/saya"));

  const gantiFoto = async () => {
    if (!user?.email || mengunggah) return;
    setGalat(null);
    setMengunggah(true);
    try {
      const path = await pilihDanUnggahFoto(user.email);
      if (path) {
        await patchSessionUser({ profile_image: path });
        setFoto(fotoProfil(path));
      }
    } catch (error) {
      setGalat(error instanceof Error ? error.message : "Foto gagal diunggah.");
    } finally {
      setMengunggah(false);
    }
  };

  const simpan = async () => {
    if (!user?.email || menyimpan) return;
    if (!nama.trim()) {
      setGalat("Nama pengguna tidak boleh kosong.");
      return;
    }
    setGalat(null);
    setMenyimpan(true);
    try {
      if (nama.trim() !== user.username) {
        await simpanUsername(user.email, nama);
      }
      kembali();
    } catch (error) {
      setGalat(error instanceof Error ? error.message : "Nama pengguna gagal disimpan.");
    } finally {
      setMenyimpan(false);
    }
  };

  return (
    <ScreenShell contentStyle={{ paddingBottom: 40 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <BackButton onPress={kembali} />
        <Text style={{ color: palette.ink, fontFamily: font.display, fontSize: 30, lineHeight: 36 }}>
          Ubah profil
        </Text>
      </View>

      <View style={{ alignItems: "center", gap: 10, marginTop: 24 }}>
        <View style={{ width: 128, height: 128 }}>
          <View
            style={{
              width: 128,
              height: 128,
              borderRadius: 64,
              borderWidth: 2,
              borderColor: palette.ink,
              backgroundColor: palette.white,
              overflow: "hidden",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {mengunggah ? (
              <ActivityIndicator color={palette.vermilion} />
            ) : foto ? (
              <Image source={{ uri: foto }} style={{ width: "100%", height: "100%" }} resizeMode="cover" />
            ) : (
              <Icon name="user" size={46} color={palette.mute} />
            )}
          </View>

          <InkShadow
            offset={2}
            radius={radius.pill}
            style={{ position: "absolute", right: -2, bottom: -2 }}
          >
            <InkPressable
              onPress={gantiFoto}
              disabled={mengunggah}
              accessibilityLabel="Pilih foto profil"
              style={{
                width: 44,
                height: 44,
                borderRadius: 22,
                borderWidth: 2,
                borderColor: palette.ink,
                backgroundColor: palette.mark,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Icon name="camera" size={20} />
            </InkPressable>
          </InkShadow>
        </View>

        <Text style={{ color: palette.mute, fontFamily: font.body, fontSize: 14, textAlign: "center" }}>
          Ketuk kamera untuk memilih foto dan memotongnya
        </Text>
      </View>

      <View style={{ gap: 16, marginTop: 24 }}>
        <InkInput
          label="Nama pengguna"
          value={nama}
          onChangeText={setNama}
          autoCapitalize="words"
          autoComplete="name"
          maxLength={40}
        />

        <View style={{ gap: 6 }}>
          <InkInput label="Email" value={user?.email ?? ""} editable={false} />
          <Text style={{ color: palette.mute, fontFamily: font.body, fontSize: 13 }}>
            Untuk mengganti email, buka Pengaturan, lalu Ubah email.
          </Text>
        </View>

        {galat ? (
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <Icon name="x-circle" size={16} color={palette.vermilion} />
            <Text style={{ flex: 1, color: palette.ink, fontFamily: font.body, fontSize: 13 }}>
              {galat}
            </Text>
          </View>
        ) : null}
      </View>

      <View style={{ gap: 10, marginTop: 28 }}>
        <InkButton label="Simpan" onPress={simpan} loading={menyimpan} disabled={mengunggah} />
        <InkButton label="Batal" variant="secondary" onPress={kembali} />
      </View>
    </ScreenShell>
  );
}
