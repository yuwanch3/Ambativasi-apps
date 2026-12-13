import type { Href } from "expo-router";
import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Text, View } from "react-native";

import {
  Icon,
  InkCard,
  InkPressable,
  InkShadow,
  ProgressBar,
  ScreenShell,
  Stamp,
} from "../../components/ink";
import { useLanguage } from "../../context/LanguageContext";
import { KATALOG, type MapelId } from "../../src/data/katalog";
import { getStatistik, type StatistikResponse, type StatistikSaran } from "../../src/services/progressApi";
import { useInk } from "../../src/theme";
import { namaMapel, pendekMapel } from "../../src/utils/teks";

const SOAL_MATERI = 10;
const SOAL_UJIAN = 50;

function warnaSaran(kode: string, mark: string, vermilionTint: string, white: string): string {
  if (kode === "titik_lemah") return vermilionTint;
  if (kode === "hampir_terbuka") return mark;
  return white;
}

export default function StatistikScreen() {
  const { palette, font, radius } = useInk();
  const { language, tr } = useLanguage();
  const router = useRouter();
  const [mapelId, setMapelId] = useState<MapelId>("petrofisika");
  const [data, setData] = useState<StatistikResponse | null>(null);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState<string | null>(null);
  const angka = language === "en" ? "en-GB" : "id-ID";

  const mapel = KATALOG.find((item) => item.id === mapelId) ?? KATALOG[0];

  const muat = useCallback(
    async (id: MapelId) => {
      setMemuat(true);
      setGalat(null);
      try {
        setData(await getStatistik(id, language));
      } catch (error) {
        setData(null);
        setGalat(
          error instanceof Error
            ? error.message
            : language === "en"
              ? "Statistics could not be loaded."
              : "Statistik gagal dimuat.",
        );
      } finally {
        setMemuat(false);
      }
    },
    [language],
  );

  useEffect(() => {
    muat(mapelId);
  }, [mapelId, muat]);

  const buka = (saran: StatistikSaran) => {
    if (saran.aksi?.rute) router.push(saran.aksi.rute as Href);
  };

  return (
    <ScreenShell
      header={{
        title: tr("Statistik progress", "Progress statistics"),
        onBack: () => (router.canGoBack() ? router.back() : router.replace("/saya")),
      }}
      contentStyle={{ paddingBottom: 48 }}
    >
      <View style={{ flexDirection: "row", gap: 8 }}>
        {KATALOG.map((item) => {
          const aktif = item.id === mapelId;
          return (
            <InkShadow
              key={item.id}
              offset={3}
              radius={radius.lg}
              visible={aktif}
              style={{ flex: 1 }}
            >
              <InkPressable
                onPress={() => setMapelId(item.id)}
                accessibilityState={{ selected: aktif }}
                accessibilityLabel={tr(`Statistik ${item.namaId}`, `${item.namaEn} statistics`)}
                style={{
                  alignItems: "center",
                  gap: 5,
                  paddingVertical: 8,
                  borderRadius: radius.lg,
                  borderWidth: 2,
                  borderColor: palette.ink,
                  backgroundColor: aktif ? palette.mark : palette.white,
                }}
              >
                <Stamp kind={item.stamp} size={40} />
                <Text
                  numberOfLines={1}
                  style={{ color: palette.ink, fontFamily: font.bodyBold, fontSize: 13 }}
                >
                  {pendekMapel(item, language)}
                </Text>
              </InkPressable>
            </InkShadow>
          );
        })}
      </View>

      <View style={{ flexDirection: "row", alignItems: "center", gap: 12, marginTop: 22 }}>
        <Stamp kind={mapel.stamp} size={44} shadow />
        <Text
          numberOfLines={1}
          style={{ flex: 1, color: palette.ink, fontFamily: font.display, fontSize: 26 }}
        >
          {namaMapel(mapel, language)}
        </Text>
      </View>

      {memuat ? (
        <View style={{ paddingVertical: 48, alignItems: "center" }}>
          <ActivityIndicator color={palette.vermilion} />
        </View>
      ) : galat ? (
        <View style={{ alignItems: "center", gap: 12, paddingVertical: 36 }}>
          <Icon name="alert-circle" size={36} color={palette.vermilion} />
          <Text
            style={{ color: palette.mute, fontFamily: font.body, fontSize: 14, textAlign: "center" }}
          >
            {galat}
          </Text>
          <InkPressable
            onPress={() => muat(mapelId)}
            accessibilityLabel={tr("Coba lagi memuat statistik", "Retry loading statistics")}
            style={{
              minHeight: 44,
              paddingHorizontal: 18,
              borderRadius: 999,
              borderWidth: 2,
              borderColor: palette.ink,
              backgroundColor: palette.white,
              justifyContent: "center",
            }}
          >
            <Text style={{ color: palette.ink, fontFamily: font.bodyBold, fontSize: 14 }}>
              {tr("Coba lagi", "Try again")}
            </Text>
          </InkPressable>
        </View>
      ) : (
        <View style={{ gap: 12, marginTop: 16 }}>
          <KartuNilai
            judul={tr("Materi", "Practice")}
            catatan={tr(`${SOAL_MATERI} soal per sesi`, `${SOAL_MATERI} questions per session`)}
            nilai={data?.materi ?? { terbaik: 0, rata2: 0, kali: 0 }}
            angka={angka}
          />
          <KartuNilai
            judul={tr("Ujian", "Exam")}
            catatan={tr(`${SOAL_UJIAN} soal per sesi`, `${SOAL_UJIAN} questions per session`)}
            nilai={data?.ujian ?? { terbaik: 0, rata2: 0, kali: 0 }}
            angka={angka}
          />

          {data?.saran?.length ? (
            <View style={{ marginTop: 10 }}>
              <Text
                style={{
                  color: palette.ink,
                  fontFamily: font.display,
                  fontSize: 22,
                  marginBottom: 12,
                }}
              >
                {tr("Saran untuk kamu", "Suggestions for you")}
              </Text>
              <View style={{ gap: 12 }}>
                {data.saran.slice(0, 3).map((saran) => (
                  <View
                    key={`${saran.kode}-${saran.judul}`}
                    style={{
                      borderWidth: 2,
                      borderColor: palette.ink,
                      borderRadius: radius.lg,
                      backgroundColor: warnaSaran(
                        saran.kode,
                        palette.mark,
                        palette.vermilionTint,
                        palette.white,
                      ),
                      padding: 14,
                      gap: 10,
                    }}
                  >
                    <Text
                      style={{
                        color: palette.ink,
                        fontFamily: font.bodyBold,
                        fontSize: 12,
                        letterSpacing: 1.2,
                        textTransform: "uppercase",
                      }}
                    >
                      {saran.judul}
                    </Text>
                    <Text
                      style={{
                        color: palette.ink,
                        fontFamily: font.body,
                        fontSize: 15,
                        lineHeight: 22,
                      }}
                    >
                      {saran.teks}
                    </Text>
                    {saran.aksi?.label ? (
                      <InkPressable
                        onPress={() => buka(saran)}
                        accessibilityLabel={saran.aksi.label}
                        style={{
                          alignSelf: "flex-start",
                          minHeight: 44,
                          paddingHorizontal: 16,
                          borderRadius: 999,
                          borderWidth: 2,
                          borderColor: palette.ink,
                          backgroundColor: palette.white,
                          justifyContent: "center",
                        }}
                        pressedStyle={{ transform: [{ translateX: 2 }, { translateY: 2 }] }}
                      >
                        <Text style={{ color: palette.ink, fontFamily: font.bodyBold, fontSize: 14 }}>
                          {saran.aksi.label}
                        </Text>
                      </InkPressable>
                    ) : null}
                  </View>
                ))}
              </View>
            </View>
          ) : null}
        </View>
      )}
    </ScreenShell>
  );
}

function KartuNilai({
  judul,
  catatan,
  nilai,
  angka,
}: {
  judul: string;
  catatan: string;
  nilai: { terbaik: number; rata2: number; kali: number };
  angka: string;
}) {
  const { palette, font } = useInk();
  const { tr } = useLanguage();
  return (
    <InkCard contentStyle={{ padding: 16, gap: 12 }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <Text style={{ color: palette.ink, fontFamily: font.bodyBold, fontSize: 18 }}>{judul}</Text>
        <Text style={{ color: palette.mute, fontFamily: font.body, fontSize: 13 }}>{catatan}</Text>
      </View>
      <View style={{ flexDirection: "row" }}>
        <Kolom nilai={nilai.terbaik.toLocaleString(angka)} label={tr("Terbaik", "Best")} />
        <Kolom nilai={nilai.rata2.toLocaleString(angka)} label={tr("Rata-rata", "Average")} />
        <Kolom nilai={nilai.kali.toLocaleString(angka)} label={tr("Kali dikerjakan", "Times taken")} />
      </View>
      <ProgressBar value={nilai.rata2} />
    </InkCard>
  );
}

function Kolom({ nilai, label }: { nilai: string; label: string }) {
  const { palette, font } = useInk();
  return (
    <View style={{ flex: 1, alignItems: "center", gap: 2 }}>
      <Text style={{ color: palette.ink, fontFamily: font.display, fontSize: 26 }}>{nilai}</Text>
      <Text style={{ color: palette.mute, fontFamily: font.body, fontSize: 13 }}>{label}</Text>
    </View>
  );
}
