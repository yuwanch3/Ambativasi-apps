import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useState } from "react";
import { Text, View } from "react-native";

import {
  Icon,
  InkButton,
  InkCard,
  InkInput,
  InkPressable,
  InkShadow,
  InkToggle,
  ScreenShell,
} from "../../components/ink";
import { useLanguage } from "../../context/LanguageContext";
import { useInk } from "../../src/theme";
import {
  formatJam,
  muatPengingat,
  NAMA_HARI,
  siapkanNotifikasi,
  simpanDaftar,
  simpanMaster,
  syncNotifikasi,
  type HariPengingat,
} from "../../src/utils/pengingat";

export default function PengingatScreen() {
  const { palette, font, radius } = useInk();
  const router = useRouter();
  const { language } = useLanguage();
  const [aktif, setAktif] = useState(true);
  const [daftar, setDaftar] = useState<HariPengingat[]>([]);
  const [editHari, setEditHari] = useState<number | null>(null);
  const [jam, setJam] = useState("19");
  const [menit, setMenit] = useState("00");
  const [galat, setGalat] = useState<string | null>(null);

  const muat = useCallback(async () => {
    const hasil = await muatPengingat();
    setAktif(hasil.aktif);
    setDaftar(hasil.daftar);
  }, []);

  useFocusEffect(
    useCallback(() => {
      muat();
    }, [muat]),
  );

  const simpan = async (baru: HariPengingat[], masterAktif = aktif) => {
    setDaftar(baru);
    await simpanDaftar(baru);
    await syncNotifikasi(baru, masterAktif, language);
  };

  const ubahMaster = async (nilai: boolean) => {
    setAktif(nilai);
    if (!nilai) setEditHari(null);
    if (nilai) await siapkanNotifikasi();
    await simpanMaster(nilai);
    await syncNotifikasi(daftar, nilai, language);
  };

  const ubahHari = async (hari: number, nilai: boolean) => {
    if (!aktif) return;
    if (!nilai && editHari === hari) setEditHari(null);
    await simpan(daftar.map((item) => (item.hari === hari ? { ...item, aktif: nilai } : item)));
  };

  const mulaiEdit = (item: HariPengingat) => {
    if (!aktif) return;
    if (!item.aktif) {
      void simpan(
        daftar.map((entry) => (entry.hari === item.hari ? { ...entry, aktif: true } : entry)),
      );
    }
    setEditHari(item.hari);
    setJam(String(item.hour).padStart(2, "0"));
    setMenit(String(item.minute).padStart(2, "0"));
    setGalat(null);
  };

  const simpanJam = async () => {
    if (editHari === null) return;
    const h = Number(jam);
    const m = Number(menit);
    if (!/^\d{1,2}$/.test(jam.trim()) || h < 0 || h > 23) {
      setGalat("Jam harus 00-23.");
      return;
    }
    if (!/^\d{1,2}$/.test(menit.trim()) || m < 0 || m > 59) {
      setGalat("Menit harus 00-59.");
      return;
    }
    await simpan(
      daftar.map((item) =>
        item.hari === editHari ? { ...item, hour: h, minute: m, aktif: true } : item,
      ),
    );
    setEditHari(null);
    setGalat(null);
  };

  const selesai = () =>
    router.canGoBack() ? router.back() : router.replace("/saya/pengaturan");

  return (
    <ScreenShell
      header={{ title: "Pengingat belajar", onBack: selesai }}
      contentStyle={{ paddingBottom: 48 }}
    >
      <InkShadow offset={3} radius={radius.lg}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
            padding: 16,
            borderRadius: radius.lg,
            borderWidth: 2,
            borderColor: palette.ink,
            backgroundColor: palette.mark,
          }}
        >
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={{ color: palette.ink, fontFamily: font.bodyBold, fontSize: 18 }}>
              Aktifkan pengingat
            </Text>
            <Text style={{ color: palette.ink, fontFamily: font.body, fontSize: 13 }}>
              Notifikasi agar streak tidak putus
            </Text>
          </View>
          <InkToggle
            value={aktif}
            onValueChange={ubahMaster}
            label="Aktifkan pengingat"
          />
        </View>
      </InkShadow>

      <View style={{ opacity: aktif ? 1 : 0.55, marginTop: 16 }}>
        <InkCard contentStyle={{ padding: 0 }}>
          {daftar.map((item, index) => (
            <View key={item.hari}>
              {index > 0 ? (
                <View
                  style={{
                    marginHorizontal: 16,
                    borderTopWidth: 2,
                    borderStyle: "dashed",
                    borderColor: palette.sand,
                  }}
                />
              ) : null}
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 12,
                  minHeight: 64,
                  paddingHorizontal: 16,
                  paddingVertical: 10,
                }}
              >
                <InkToggle
                  value={item.aktif}
                  onValueChange={(nilai) => ubahHari(item.hari, nilai)}
                  disabled={!aktif}
                  label={`Pengingat ${NAMA_HARI[item.hari]}`}
                />

                <Text
                  style={{
                    flex: 1,
                    color: item.aktif ? palette.ink : palette.mute,
                    fontFamily: font.bodyBold,
                    fontSize: 17,
                  }}
                >
                  {NAMA_HARI[item.hari]}
                </Text>

                <InkPressable
                  onPress={() => (editHari === item.hari ? setEditHari(null) : mulaiEdit(item))}
                  disabled={!aktif}
                  accessibilityLabel={`Atur jam ${NAMA_HARI[item.hari]}`}
                  style={{
                    minWidth: 84,
                    height: 44,
                    alignItems: "center",
                    justifyContent: "center",
                    paddingHorizontal: 12,
                    borderRadius: radius.md,
                    borderWidth: 2,
                    borderStyle: item.aktif ? "solid" : "dashed",
                    borderColor: item.aktif ? palette.ink : palette.mute,
                    backgroundColor: palette.white,
                  }}
                >
                  <Text
                    style={{
                      color: item.aktif ? palette.ink : palette.mute,
                      fontFamily: font.bodyBold,
                      fontSize: 16,
                    }}
                  >
                    {item.aktif ? formatJam(item.hour, item.minute) : "--.--"}
                  </Text>
                </InkPressable>
              </View>

              {editHari === item.hari ? (
                <View style={{ gap: 10, paddingHorizontal: 16, paddingBottom: 16 }}>
                  <View style={{ flexDirection: "row", gap: 10 }}>
                    <InkInput
                      label="Jam"
                      value={jam}
                      onChangeText={setJam}
                      keyboardType="number-pad"
                      maxLength={2}
                      style={{ flex: 1 }}
                    />
                    <InkInput
                      label="Menit"
                      value={menit}
                      onChangeText={setMenit}
                      keyboardType="number-pad"
                      maxLength={2}
                      style={{ flex: 1 }}
                    />
                  </View>
                  {galat ? (
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                      <Icon name="x-circle" size={16} color={palette.vermilion} />
                      <Text style={{ color: palette.ink, fontFamily: font.body, fontSize: 13 }}>
                        {galat}
                      </Text>
                    </View>
                  ) : null}
                  <InkButton label="Simpan jam" small onPress={simpanJam} />
                </View>
              ) : null}
            </View>
          ))}
        </InkCard>
      </View>

      <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginTop: 16 }}>
        <Icon name="clock" size={18} color={palette.mute} />
        <Text style={{ flex: 1, color: palette.mute, fontFamily: font.body, fontSize: 13 }}>
          Jam memakai format 24 jam, misalnya 19.00.
        </Text>
      </View>

      <View style={{ marginTop: 24 }}>
        <InkButton label="Selesai" onPress={selesai} />
      </View>
    </ScreenShell>
  );
}
