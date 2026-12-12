import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import { Text, View } from "react-native";

import {
  BackButton,
  Icon,
  InkButton,
  InkCard,
  ScreenShell,
  Stamp,
} from "../../../../components/ink";
import type { IconName } from "../../../../components/ink";
import { getMapel, getSeri } from "../../../../src/data/katalog";
import { useProgres } from "../../../../src/hooks/useSession";
import { useInk } from "../../../../src/theme";
import {
  routeSoal,
  seriProgres,
  UJI_BUKA_SKOR,
} from "../../../../src/utils/learning";
const JUMLAH_SOAL_UJI = 50;

export default function MulaiUjiScreen() {
  const { palette, font } = useInk();
  const router = useRouter();
  const params = useLocalSearchParams<{ mapel?: string; seri?: string }>();
  const mapel = getMapel(typeof params.mapel === "string" ? params.mapel : undefined);
  const seri = getSeri(mapel?.id, typeof params.seri === "string" ? params.seri : undefined);
  const { data: progres } = useProgres();

  if (!mapel || !seri) {
    return (
      <ScreenShell header={{ title: "Uji tidak ditemukan", onBack: () => router.back() }}>
        <Text style={{ color: palette.mute, fontFamily: font.body, fontSize: 15 }}>
          Kembali dan pilih seri dari jalur pelajaran.
        </Text>
      </ScreenShell>
    );
  }

  const p = seriProgres(progres, mapel.id, seri.id);
  const skorTerbaik = p.uji ?? null;
  const seriBerikut = mapel.seri.find((item) => item.nomor === seri.nomor + 1);
  const kembali = () => (router.canGoBack() ? router.back() : router.replace(`/belajar/${mapel.id}`));

  const aturan: { ikon: IconName; teks: string; mark?: boolean }[] = [
    {
      ikon: "check",
      teks: `${JUMLAH_SOAL_UJI} soal pilihan ganda dari seluruh seri`,
      mark: true,
    },
    {
      ikon: "zap",
      teks: "Sebagian soal dibuat otomatis oleh AI dari materi yang kamu pilih",
    },
    {
      ikon: "check-circle",
      teks: seriBerikut
        ? `Skor ${UJI_BUKA_SKOR} atau lebih membuka Seri ${seriBerikut.nomor} dan menambah XP`
        : `Skor ${UJI_BUKA_SKOR} atau lebih menambah XP`,
    },
  ];

  return (
    <ScreenShell contentStyle={{ paddingBottom: 40 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <BackButton onPress={kembali} />
        <Text style={{ color: palette.mute, fontFamily: font.bodyBold, fontSize: 16 }}>
          {mapel.namaId}
        </Text>
      </View>

      <View style={{ flexDirection: "row", alignItems: "center", gap: 14, marginTop: 20 }}>
        <Stamp kind={mapel.stamp} size={72} shadow />
        <View style={{ flex: 1, gap: 3 }}>
          <Text
            style={{
              color: palette.mute,
              fontFamily: font.bodyBold,
              fontSize: 12,
              letterSpacing: 1.4,
            }}
          >
            UJI · SERI {seri.nomor}
          </Text>
          <Text
            numberOfLines={2}
            style={{ color: palette.ink, fontFamily: font.display, fontSize: 30, lineHeight: 35 }}
          >
            {seri.judulId}
          </Text>
        </View>
      </View>

      <InkCard contentStyle={{ marginTop: 22, padding: 0 }}>
        {aturan.map((item, index) => (
          <View key={item.teks}>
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
                gap: 14,
                padding: 16,
              }}
            >
              <View
                style={{
                  minWidth: 48,
                  height: 48,
                  paddingHorizontal: item.mark ? 0 : 0,
                  alignItems: "center",
                  justifyContent: "center",
                  borderWidth: 2,
                  borderColor: palette.ink,
                  borderRadius: 12,
                  backgroundColor: item.mark ? palette.mark : palette.white,
                }}
              >
                {item.mark ? (
                  <Text
                    style={{ color: palette.ink, fontFamily: font.display, fontSize: 20 }}
                  >
                    {JUMLAH_SOAL_UJI}
                  </Text>
                ) : (
                  <Icon name={item.ikon} size={22} />
                )}
              </View>
              <Text
                style={{
                  flex: 1,
                  color: palette.ink,
                  fontFamily: font.body,
                  fontSize: 15,
                  lineHeight: 22,
                }}
              >
                {item.teks}
              </Text>
            </View>
          </View>
        ))}
      </InkCard>

      <View style={{ flexDirection: "row", gap: 10, marginTop: 16 }}>
        <KartuInfo
          label="Skor terbaik"
          nilai={skorTerbaik === null ? "Belum ada" : String(skorTerbaik)}
        />
        <KartuInfo label="Syarat buka" nilai={`Latih ${UJI_BUKA_SKOR}+`} />
      </View>

      <View style={{ gap: 10, marginTop: 28 }}>
        <InkButton
          label="Mulai uji"
          onPress={() => router.push(routeSoal(mapel.id, seri.id, "uji"))}
        />
        <InkButton
          label="Latihan dulu"
          variant="secondary"
          onPress={() => router.push(routeSoal(mapel.id, seri.id, "latih"))}
        />
      </View>
    </ScreenShell>
  );
}

function KartuInfo({ label, nilai }: { label: string; nilai: string }) {
  const { palette, font, radius } = useInk();
  return (
    <View
      style={{
        flex: 1,
        gap: 2,
        padding: 14,
        borderWidth: 2,
        borderColor: palette.ink,
        borderRadius: radius.lg,
        backgroundColor: palette.white,
      }}
    >
      <Text style={{ color: palette.mute, fontFamily: font.bodyBold, fontSize: 13 }}>{label}</Text>
      <Text style={{ color: palette.ink, fontFamily: font.display, fontSize: 22 }}>{nilai}</Text>
    </View>
  );
}
