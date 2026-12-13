import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import { Text, View } from "react-native";

import {
  BackButton,
  Icon,
  InkButton,
  InkCard,
  ProgressBar,
  ScreenShell,
  Stamp,
} from "../../../components/ink";
import { useLanguage } from "../../../context/LanguageContext";
import { getMapel, type Seri } from "../../../src/data/katalog";
import { useProgres } from "../../../src/hooks/useSession";
import { useInk } from "../../../src/theme";
import {
  ringkasMapel,
  routeBaca,
  routeSoal,
  routeUji,
  seriProgres,
  seriTuntas,
  UJI_BUKA_SKOR,
} from "../../../src/utils/learning";
import { judulSeri, labelSeri, namaMapel, subSeri } from "../../../src/utils/teks";

export default function JalurScreen() {
  const { palette, font } = useInk();
  const { language, tr } = useLanguage();
  const router = useRouter();
  const params = useLocalSearchParams<{ mapel?: string }>();
  const mapel = getMapel(typeof params.mapel === "string" ? params.mapel : undefined);
  const { data: progres } = useProgres();

  if (!mapel) {
    return (
      <ScreenShell
        header={{ title: tr("Mapel tidak ditemukan", "Subject not found"), onBack: () => router.back() }}
      >
        <Text style={{ color: palette.mute, fontFamily: font.body, fontSize: 15 }}>
          {tr(
            "Kembali dan pilih pelajaran dari tab Belajar.",
            "Go back and pick a subject from the Learn tab.",
          )}
        </Text>
      </ScreenShell>
    );
  }

  const ringkas = ringkasMapel(progres).find((item) => item.mapel.id === mapel.id);
  const aktifId = mapel.seri.find((seri) => !seriTuntas(seriProgres(progres, mapel.id, seri.id)))?.id;
  const kembali = () => (router.canGoBack() ? router.back() : router.replace("/belajar"));

  return (
    <ScreenShell contentStyle={{ paddingBottom: 48 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <BackButton onPress={kembali} />
        <Text style={{ color: palette.ink, fontFamily: font.bodyBold, fontSize: 16 }}>
          {tr("Pelajaran", "Subject")}
        </Text>
      </View>

      <View style={{ flexDirection: "row", alignItems: "center", gap: 14, marginTop: 18 }}>
        <Stamp kind={mapel.stamp} size={64} shadow />
        <View style={{ flex: 1 }}>
          <Text
            numberOfLines={2}
            style={{ color: palette.ink, fontFamily: font.display, fontSize: 30, lineHeight: 35 }}
          >
            {namaMapel(mapel, language)}
          </Text>
          <Text style={{ color: palette.mute, fontFamily: font.body, fontSize: 14, marginTop: 2 }}>
            {tr(
              `${mapel.seri.length} seri · ${ringkas?.seriSelesai ?? 0} selesai`,
              `${mapel.seri.length} series · ${ringkas?.seriSelesai ?? 0} completed`,
            )}
          </Text>
        </View>
      </View>

      <ProgressBar value={ringkas?.persen ?? 0} style={{ marginTop: 16 }} />

      <View style={{ marginTop: 22 }}>
        {mapel.seri.map((seri, index) => {
          const p = seriProgres(progres, mapel.id, seri.id);
          const status = seriTuntas(p) ? "selesai" : seri.id === aktifId ? "aktif" : "terkunci";
          return (
            <JalurSeri
              key={seri.id}
              mapelId={mapel.id}
              seri={seri}
              status={status}
              baca={p.baca}
              latih={p.latih}
              uji={p.uji}
              ujiTerbuka={p.ujiTerbuka}
              terakhir={index === mapel.seri.length - 1}
            />
          );
        })}
      </View>
    </ScreenShell>
  );
}

function JalurSeri({
  mapelId,
  seri,
  status,
  baca,
  latih,
  uji,
  ujiTerbuka,
  terakhir,
}: {
  mapelId: string;
  seri: Seri;
  status: "selesai" | "aktif" | "terkunci";
  baca: boolean;
  latih: number | null;
  uji: number | null;
  ujiTerbuka: boolean;
  terakhir: boolean;
}) {
  const { palette, font } = useInk();
  const { language, tr } = useLanguage();
  const router = useRouter();

  const selesai = status === "selesai";
  const aktif = status === "aktif";
  const nodeBg = selesai ? palette.ink : aktif ? palette.vermilion : palette.paper;
  const nodeFg = selesai ? palette.paper : palette.ink;
  const judul = `${labelSeri(seri.nomor, language)} · ${judulSeri(seri, language)}`;

  return (
    <View style={{ flexDirection: "row", gap: 12 }}>
      <View style={{ width: 32, alignItems: "center" }}>
        <View
          style={{
            width: 32,
            height: 32,
            borderRadius: 16,
            borderWidth: 2,
            borderStyle: status === "terkunci" ? "dashed" : "solid",
            borderColor: palette.ink,
            backgroundColor: nodeBg,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {selesai ? (
            <Icon name="check" size={16} color={nodeFg} />
          ) : (
            <Text
              style={{
                color: status === "terkunci" ? palette.mute : nodeFg,
                fontFamily: font.bodyBold,
                fontSize: 13,
              }}
            >
              {seri.nomor}
            </Text>
          )}
        </View>
        {terakhir ? null : (
          <View
            style={{
              flex: 1,
              width: 0,
              marginVertical: 6,
              borderLeftWidth: 2,
              borderStyle: "dashed",
              borderColor: palette.ink,
            }}
          />
        )}
      </View>

      <View style={{ flex: 1, paddingBottom: 16 }}>
        {selesai ? (
          <InkCard contentStyle={{ padding: 14, gap: 3 }}>
            <Text style={{ color: palette.ink, fontFamily: font.bodyBold, fontSize: 17 }}>
              {judul}
            </Text>
            <Text style={{ color: palette.mute, fontFamily: font.body, fontSize: 13 }}>
              {tr(
                `Selesai · skor terbaik ${uji ?? latih ?? 0}`,
                `Completed · best score ${uji ?? latih ?? 0}`,
              )}
            </Text>
          </InkCard>
        ) : aktif ? (
          <InkCard shadow radius={16} contentStyle={{ padding: 16, gap: 8 }}>
            <Text
              style={{ color: palette.ink, fontFamily: font.display, fontSize: 20, lineHeight: 26 }}
            >
              {judul}
            </Text>
            <Text style={{ color: palette.mute, fontFamily: font.body, fontSize: 14 }}>
              {subSeri(seri, language)}
            </Text>

            <View style={{ flexDirection: "row", gap: 8, marginTop: 2 }}>
              <InkButton
                small
                height={48}
                style={{ flex: 1 }}
                variant="mark"
                label={tr("Baca", "Read")}
                icon={baca ? "check" : "book-open"}
                onPress={() => router.push(routeBaca(mapelId, seri.id))}
              />
              <InkButton
                small
                height={48}
                style={{ flex: 1 }}
                variant="primary"
                label={tr("Latih", "Practice")}
                icon="play"
                onPress={() => router.push(routeSoal(mapelId, seri.id, "latih"))}
              />
              {ujiTerbuka ? (
                <InkButton
                  small
                  height={48}
                  style={{ flex: 1 }}
                  variant="secondary"
                  label={tr("Uji", "Exam")}
                  icon="check-circle"
                  onPress={() => router.push(routeUji(mapelId, seri.id))}
                />
              ) : (
                <InkButton
                  small
                  height={48}
                  style={{ flex: 1 }}
                  variant="locked"
                  label={tr("Uji", "Exam")}
                />
              )}
            </View>

            {ujiTerbuka ? null : (
              <Text
                style={{
                  color: palette.mute,
                  fontFamily: font.body,
                  fontSize: 13,
                  lineHeight: 19,
                }}
              >
                {tr(
                  `Selesaikan Latih dengan skor ${UJI_BUKA_SKOR}+ untuk membuka Uji.`,
                  `Finish Practice with a score of ${UJI_BUKA_SKOR}+ to unlock the Exam.`,
                )}
              </Text>
            )}
          </InkCard>
        ) : (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 12,
              padding: 16,
              borderRadius: 16,
              borderWidth: 2,
              borderStyle: "dashed",
              borderColor: palette.ink,
            }}
          >
            <View style={{ flex: 1 }}>
              <Text
                style={{ color: palette.mute, fontFamily: font.bodyBold, fontSize: 17 }}
              >
                {judul}
              </Text>
              <Text style={{ color: palette.mute, fontFamily: font.body, fontSize: 13, marginTop: 2 }}>
                {tr(
                  `Selesaikan Seri ${seri.nomor - 1} untuk membuka`,
                  `Complete Series ${seri.nomor - 1} to unlock`,
                )}
              </Text>
            </View>
            <Icon name="lock" size={20} color={palette.mute} />
          </View>
        )}
      </View>
    </View>
  );
}
