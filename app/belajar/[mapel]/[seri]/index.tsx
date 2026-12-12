import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import { Text, View } from "react-native";
import Toast from "react-native-toast-message";
import { WebView } from "react-native-webview";
import YoutubePlayer from "react-native-youtube-iframe";

import {
  BackButton,
  Chip,
  Icon,
  InkButton,
  InkCard,
  InkPressable,
  InkShadow,
  ScreenShell,
  SectionLabel,
} from "../../../../components/ink";
import { getMapel, getSeri } from "../../../../src/data/katalog";
import { getRingkasanMateri } from "../../../../src/data/ringkasanMateri";
import { useProgres } from "../../../../src/hooks/useSession";
import { tandaiBaca } from "../../../../src/services/progressApi";
import { useInk } from "../../../../src/theme";
import { seriProgres } from "../../../../src/utils/learning";

type Tab = "ringkasan" | "pdf" | "video";

const TAB_LABEL: Record<Tab, string> = {
  ringkasan: "Ringkasan",
  pdf: "PDF",
  video: "Video",
};

function pecahParagraf(teks: string, perParagraf = 3): string[] {
  if (!teks) return [];
  const kalimat = teks.match(/[^.!?]+[.!?]+/g) ?? [teks];
  const hasil: string[] = [];
  for (let i = 0; i < kalimat.length; i += perParagraf) {
    hasil.push(kalimat.slice(i, i + perParagraf).join(" ").trim());
  }
  return hasil;
}

export default function BacaScreen() {
  const { palette, font, radius } = useInk();
  const router = useRouter();
  const params = useLocalSearchParams<{ mapel?: string; seri?: string; bagian?: string }>();
  const mapel = getMapel(typeof params.mapel === "string" ? params.mapel : undefined);
  const seri = getSeri(
    typeof params.mapel === "string" ? params.mapel : undefined,
    typeof params.seri === "string" ? params.seri : undefined,
  );
  const { data: progres, refresh } = useProgres();
  const [tab, setTab] = useState<Tab>("ringkasan");
  const [menyimpan, setMenyimpan] = useState(false);

  const ringkasan = useMemo(
    () => pecahParagraf(seri ? getRingkasanMateri(seri.sumberData) : ""),
    [seri],
  );

  if (!mapel || !seri) {
    return (
      <ScreenShell header={{ title: "Materi tidak ditemukan", onBack: () => router.back() }}>
        <Text style={{ color: palette.mute, fontFamily: font.body, fontSize: 15 }}>
          Kembali dan pilih seri dari jalur pelajaran.
        </Text>
      </ScreenShell>
    );
  }

  const progresSeri = seriProgres(progres, mapel.id, seri.id);
  const bagianParam = typeof params.bagian === "string" ? params.bagian : undefined;
  const pertama =
    (bagianParam ? seri.bagian.find((item) => item.id === bagianParam) : undefined) ??
    seri.bagian[0];
  const kembali = () => (router.canGoBack() ? router.back() : router.replace(`/belajar/${mapel.id}`));

  const tandai = async () => {
    setMenyimpan(true);
    try {
      const hasil = await tandaiBaca(mapel.id, seri.id);
      Toast.show({ type: "success", text1: hasil.message || "Baca ditandai selesai." });
      refresh();
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Gagal menandai",
        text2: error instanceof Error ? error.message : "Coba lagi sebentar.",
      });
    } finally {
      setMenyimpan(false);
    }
  };

  return (
    <ScreenShell contentStyle={{ paddingBottom: 48 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 14 }}>
        <BackButton onPress={kembali} />
        <View style={{ flex: 1 }}>
          <Text style={{ color: palette.mute, fontFamily: font.body, fontSize: 12 }}>
            {mapel.namaId} · Seri {seri.nomor}
          </Text>
          <Text
            numberOfLines={1}
            style={{ color: palette.ink, fontFamily: font.display, fontSize: 20, lineHeight: 26 }}
          >
            {seri.judulId}
          </Text>
        </View>
        {progresSeri.baca ? <Icon name="check-circle" size={22} color={palette.blue} /> : null}
      </View>

      <View
        style={{
          flexDirection: "row",
          gap: 8,
          backgroundColor: palette.white,
          borderWidth: 2,
          borderColor: palette.ink,
          borderRadius: radius.lg,
          padding: 6,
        }}
      >
        {(Object.keys(TAB_LABEL) as Tab[]).map((item) => {
          const aktif = tab === item;
          return (
            <InkShadow
              key={item}
              offset={2}
              radius={radius.md}
              visible={aktif}
              style={{ flex: 1 }}
            >
              <InkPressable
                onPress={() => setTab(item)}
                accessibilityState={{ selected: aktif }}
                accessibilityLabel={TAB_LABEL[item]}
                style={{
                  minHeight: 44,
                  borderRadius: radius.md,
                  backgroundColor: aktif ? palette.mark : palette.white,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text
                  style={{
                    color: palette.ink,
                    fontFamily: aktif ? font.bodyBold : font.body,
                    fontSize: 14,
                  }}
                >
                  {TAB_LABEL[item]}
                </Text>
              </InkPressable>
            </InkShadow>
          );
        })}
      </View>

      {bagianParam && pertama ? (
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            marginTop: 16,
            padding: 12,
            borderWidth: 2,
            borderColor: palette.ink,
            borderRadius: radius.md,
            backgroundColor: palette.mark,
          }}
        >
          <Icon name="corner-down-right" size={16} />
          <Text
            style={{ flex: 1, color: palette.ink, fontFamily: font.bodyBold, fontSize: 13 }}
          >
            Membuka bagian: {pertama.judulId}
          </Text>
        </View>
      ) : null}

      <View style={{ marginTop: 16 }}>
        {tab === "ringkasan" ? (
          <InkCard contentStyle={{ padding: 16, gap: 12 }}>
            <Text style={{ color: palette.ink, fontFamily: font.display, fontSize: 18 }}>
              Ringkasan materi
            </Text>
            {ringkasan.length ? (
              ringkasan.map((paragraf, index) => (
                <Text
                  key={index}
                  style={{
                    color: palette.ink,
                    fontFamily: font.body,
                    fontSize: 15,
                    lineHeight: 23,
                  }}
                >
                  {paragraf}
                </Text>
              ))
            ) : (
              <Text style={{ color: palette.mute, fontFamily: font.body, fontSize: 15, lineHeight: 22 }}>
                Ringkasan teks untuk seri ini belum tersedia. Buka tab PDF atau Video untuk mempelajari
                materinya.
              </Text>
            )}
            {seri.bagian.length ? (
              <View style={{ marginTop: 4 }}>
                <SectionLabel>Istilah kunci</SectionLabel>
                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                  {seri.bagian.map((bagian) => (
                    <Chip
                      key={bagian.id}
                      label={bagian.judulId}
                      selected={bagian.id === pertama?.id}
                    />
                  ))}
                </View>
              </View>
            ) : null}
          </InkCard>
        ) : tab === "pdf" ? (
          <View
            style={{
              height: 460,
              borderWidth: 2,
              borderColor: palette.ink,
              borderRadius: radius.lg,
              overflow: "hidden",
              backgroundColor: palette.white,
            }}
          >
            <WebView
              originWhitelist={["*"]}
              source={{
                uri: `https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(seri.pdfUrl)}`,
              }}
              style={{ flex: 1 }}
              javaScriptEnabled
              domStorageEnabled
              startInLoadingState
            />
          </View>
        ) : (
          <View
            style={{
              borderWidth: 2,
              borderColor: palette.ink,
              borderRadius: radius.lg,
              overflow: "hidden",
              backgroundColor: palette.white,
            }}
          >
            <YoutubePlayer height={200} play={false} videoId={seri.videoId} />
          </View>
        )}
      </View>

      <View style={{ gap: 10, marginTop: 20 }}>
        <InkButton
          label={progresSeri.baca ? "Baca sudah selesai" : "Tandai selesai"}
          icon={progresSeri.baca ? "check" : "check-circle"}
          variant={progresSeri.baca ? "secondary" : "primary"}
          loading={menyimpan}
          onPress={tandai}
        />
        <InkButton
          label="Tanya Amba tentang bagian ini"
          variant="ghost"
          icon="message-square"
          onPress={() =>
            router.navigate({
              pathname: "/chat",
              params: {
                mapel: mapel.id,
                seri: seri.id,
                bagian: pertama?.id ?? "",
                topic: seri.judulId,
                fokus_id: pertama
                  ? `${mapel.id}.${seri.id}.${pertama.id}`
                  : `${mapel.id}.${seri.id}`,
              },
            })
          }
        />
      </View>
    </ScreenShell>
  );
}
