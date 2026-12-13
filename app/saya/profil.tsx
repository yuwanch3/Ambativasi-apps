import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Modal,
  Text,
  useWindowDimensions,
  View,
} from "react-native";

import {
  BackButton,
  Icon,
  InkButton,
  InkInput,
  InkPressable,
  InkShadow,
  ScreenShell,
} from "../../components/ink";
import { useLanguage } from "../../context/LanguageContext";
import { useSession } from "../../src/hooks/useSession";
import {
  pilihFotoProfil,
  simpanUsername,
  unggahFotoProfil,
  type FotoPilihan,
} from "../../src/services/profilApi";
import { patchSessionUser } from "../../src/services/sessionStore";
import { useInk } from "../../src/theme";
import { fotoProfil } from "../../src/utils/foto";

export default function UbahProfilScreen() {
  const { palette, font, radius } = useInk();
  const { tr } = useLanguage();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { user } = useSession();
  const [nama, setNama] = useState("");
  const [foto, setFoto] = useState<string | null>(null);
  const [pilihan, setPilihan] = useState<FotoPilihan | null>(null);
  const [mengunggah, setMengunggah] = useState(false);
  const [menyimpan, setMenyimpan] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);

  useEffect(() => {
    setNama(user?.username ?? "");
    setFoto(fotoProfil(user?.profile_image));
  }, [user?.username, user?.profile_image]);

  const kembali = () => (router.canGoBack() ? router.back() : router.replace("/saya"));

  const pilih = async () => {
    if (mengunggah) return;
    setGalat(null);
    try {
      const ambil = await pilihFotoProfil();
      if (ambil) {
        setPilihan(ambil);
      }
    } catch (error) {
      setGalat(error instanceof Error ? error.message : tr("Foto gagal dipilih.", "Could not pick a photo."));
    }
  };

  const pakaiFoto = async () => {
    if (!user?.email || !pilihan || mengunggah) return;
    setGalat(null);
    setMengunggah(true);
    try {
      const path = await unggahFotoProfil(user.email, pilihan);
      await patchSessionUser({ profile_image: path });
      setFoto(fotoProfil(path));
      setPilihan(null);
    } catch (error) {
      setGalat(error instanceof Error ? error.message : tr("Foto gagal diunggah.", "Photo upload failed."));
    } finally {
      setMengunggah(false);
    }
  };

  const simpan = async () => {
    if (!user?.email || menyimpan) return;
    if (!nama.trim()) {
      setGalat(tr("Nama pengguna tidak boleh kosong.", "Username cannot be empty."));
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
      setGalat(error instanceof Error ? error.message : tr("Nama pengguna gagal disimpan.", "Username could not be saved."));
    } finally {
      setMenyimpan(false);
    }
  };

  const ukuranPratinjau = Math.min(width - 96, 300);

  return (
    <ScreenShell contentStyle={{ paddingBottom: 40 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <BackButton onPress={kembali} />
        <Text style={{ color: palette.ink, fontFamily: font.display, fontSize: 30, lineHeight: 36 }}>
          {tr("Ubah profil", "Edit profile")}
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
              onPress={pilih}
              disabled={mengunggah}
              accessibilityLabel={tr("Pilih foto profil", "Choose profile photo")}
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
          {tr(
            "Ketuk kamera untuk memilih foto",
            "Tap the camera to choose a photo",
          )}
        </Text>
      </View>

      <View style={{ gap: 16, marginTop: 24 }}>
        <InkInput
          label={tr("Nama pengguna", "Username")}
          value={nama}
          onChangeText={setNama}
          autoCapitalize="words"
          autoComplete="name"
          maxLength={40}
        />

        <View style={{ gap: 6 }}>
          <InkInput label="Email" value={user?.email ?? ""} editable={false} />
          <Text style={{ color: palette.mute, fontFamily: font.body, fontSize: 13 }}>
            {tr(
              "Untuk mengganti email, buka Pengaturan, lalu Ubah email.",
              "To change your email, open Settings, then Change email.",
            )}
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
        <InkButton
          label={tr("Simpan", "Save")}
          onPress={simpan}
          loading={menyimpan}
          disabled={mengunggah}
        />
        <InkButton label={tr("Batal", "Cancel")} variant="secondary" onPress={kembali} />
      </View>

      <Modal
        visible={Boolean(pilihan)}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => (mengunggah ? undefined : setPilihan(null))}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "rgba(0, 0, 0, 0.7)",
            alignItems: "center",
            justifyContent: "center",
            padding: 24,
          }}
        >
          <View
            style={{
              width: "100%",
              maxWidth: 360,
              borderRadius: 20,
              borderWidth: 2,
              borderColor: palette.ink,
              backgroundColor: palette.paper,
              padding: 18,
              gap: 14,
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
              <Text
                style={{
                  flex: 1,
                  color: palette.ink,
                  fontFamily: font.display,
                  fontSize: 22,
                  lineHeight: 28,
                }}
              >
                {tr("Atur foto profil", "Set profile photo")}
              </Text>
              <InkPressable
                onPress={() => setPilihan(null)}
                disabled={mengunggah}
                accessibilityLabel={tr("Tutup", "Close")}
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 18,
                  borderWidth: 2,
                  borderColor: palette.ink,
                  backgroundColor: palette.white,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Icon name="x" size={18} />
              </InkPressable>
            </View>

            <View style={{ alignItems: "center", gap: 10 }}>
              <View
                style={{
                  width: ukuranPratinjau,
                  height: ukuranPratinjau,
                  borderRadius: 16,
                  borderWidth: 2,
                  borderColor: palette.ink,
                  backgroundColor: palette.white,
                  overflow: "hidden",
                }}
              >
                {pilihan ? (
                  <Image
                    source={{ uri: pilihan.uri }}
                    style={{ width: "100%", height: "100%" }}
                    resizeMode="cover"
                  />
                ) : null}
              </View>
              <Text
                style={{
                  color: palette.mute,
                  fontFamily: font.body,
                  fontSize: 13,
                  textAlign: "center",
                }}
              >
                {tr(
                  "Fotonya dipotong persegi dari bagian tengah.",
                  "The photo is cropped to a square from the center.",
                )}
              </Text>
            </View>

            <View style={{ gap: 10, marginTop: 2 }}>
              <InkButton
                label={tr("Pakai foto", "Use photo")}
                icon="check"
                onPress={pakaiFoto}
                loading={mengunggah}
                height={48}
              />
              <InkButton
                label={tr("Pilih ulang", "Choose another")}
                variant="secondary"
                onPress={() => {
                  if (mengunggah) return;
                  setPilihan(null);
                  pilih();
                }}
                disabled={mengunggah}
                height={48}
              />
            </View>
          </View>
        </View>
      </Modal>
    </ScreenShell>
  );
}
