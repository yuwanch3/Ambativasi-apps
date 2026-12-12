import { useFocusEffect, useRouter } from "expo-router";
import * as Sharing from "expo-sharing";
import React, { useCallback, useRef, useState } from "react";
import { Text, View } from "react-native";
import { captureRef } from "react-native-view-shot";

import {
  Icon,
  InkButton,
  InkInput,
  InkShadow,
  Mascot,
  ScreenShell,
  Stamp,
} from "../../components/ink";
import { KATALOG } from "../../src/data/katalog";
import { useProgres, useSession } from "../../src/hooks/useSession";
import { getLeaderboard } from "../../src/services/progressApi";
import { useInk } from "../../src/theme";
import { levelInfo, seriProgres } from "../../src/utils/learning";

const PESAN_AWAL = "Ini progres belajarku minggu ini.";

export default function BagikanProgresScreen() {
  const { palette, font, radius } = useInk();
  const router = useRouter();
  const { user } = useSession();
  const { data: progres } = useProgres();
  const [pesan, setPesan] = useState(PESAN_AWAL);
  const [xp, setXp] = useState(0);
  const [level, setLevel] = useState(1);
  const [membagikan, setMembagikan] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);
  const kartu = useRef<View | null>(null);

  useFocusEffect(
    useCallback(() => {
      let aktif = true;
      getLeaderboard(100)
        .then((hasil) => {
          if (!aktif || !hasil.me) return;
          setXp(hasil.me.total_xp);
          setLevel(levelInfo(hasil.me.total_xp, hasil.me.level).level);
        })
        .catch(() => {
          // kartu tetap tampil dengan angka 0
        });
      return () => {
        aktif = false;
      };
    }, []),
  );

  const kembali = () => (router.canGoBack() ? router.back() : router.replace("/saya"));

  const skorMapel = KATALOG.map((mapel) => {
    let terbaik = 0;
    mapel.seri.forEach((seri) => {
      const p = seriProgres(progres, mapel.id, seri.id);
      terbaik = Math.max(terbaik, p.latih ?? 0, p.uji ?? 0);
    });
    return { mapel, terbaik };
  });

  const kata = pesan.trim().split(/\s+/);
  const akhir = kata.length > 1 ? kata[kata.length - 1] : "";
  const depan = kata.slice(0, -1).join(" ");

  const bagikan = async () => {
    if (!kartu.current || membagikan) return;
    setGalat(null);
    setMembagikan(true);
    try {
      const uri = await captureRef(kartu, { format: "png", quality: 1 });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, {
          mimeType: "image/png",
          dialogTitle: "Bagikan progres",
        });
      } else {
        setGalat("Fitur berbagi tidak tersedia di perangkat ini.");
      }
    } catch {
      setGalat("Kartu gagal dibagikan. Coba lagi.");
    } finally {
      setMembagikan(false);
    }
  };

  return (
    <ScreenShell
      header={{
        title: "Bagikan progres",
        subtitle: "Pamerkan pencapaianmu",
        onBack: kembali,
      }}
      contentStyle={{ paddingBottom: 48 }}
    >
      <InkInput
        label="Pesan di kartu"
        value={pesan}
        onChangeText={setPesan}
        placeholder="Tulis pesan singkat"
      />

      <Text style={{ color: palette.ink, fontFamily: font.bodyBold, fontSize: 15, marginTop: 20 }}>
        Pratinjau kartu
      </Text>

      <View style={{ marginTop: 10 }}>
        <InkShadow offset={4} radius={radius.xl}>
          <View
            ref={kartu}
            collapsable={false}
            style={{
              backgroundColor: palette.white,
              borderWidth: 2,
              borderColor: palette.ink,
              borderRadius: radius.xl,
              padding: 16,
              gap: 14,
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
              <Mascot size={52} />
              <View style={{ flex: 1 }}>
                <Text
                  numberOfLines={1}
                  style={{ color: palette.ink, fontFamily: font.display, fontSize: 24 }}
                >
                  {user?.username || "Ambativasi"}
                </Text>
                <Text style={{ color: palette.mute, fontFamily: font.body, fontSize: 14 }}>
                  Belajar makin asik
                </Text>
              </View>
            </View>

            <Text
              style={{ color: palette.ink, fontFamily: font.display, fontSize: 26, lineHeight: 32 }}
            >
              {depan ? `${depan} ` : ""}
              <Text style={{ backgroundColor: palette.mark }}>{akhir}</Text>
            </Text>

            <View style={{ flexDirection: "row", gap: 8 }}>
              <Tile nilai={`${progres?.streak ?? 0}`} label="hari streak" bg={palette.mark} />
              <Tile nilai={xp.toLocaleString("id-ID")} label="total XP" bg={palette.white} />
              <Tile nilai={`Lv. ${level}`} label="level" bg={palette.white} />
            </View>

            <View
              style={{
                borderTopWidth: 2,
                borderStyle: "dashed",
                borderColor: palette.ink,
                paddingTop: 12,
                gap: 10,
              }}
            >
              <Text
                style={{
                  color: palette.ink,
                  fontFamily: font.bodyBold,
                  fontSize: 12,
                  letterSpacing: 1.4,
                }}
              >
                SKOR TERBAIK PER MAPEL
              </Text>
              {skorMapel.map(({ mapel, terbaik }) => (
                <View key={mapel.id} style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                  <Stamp kind={mapel.stamp} size={40} />
                  <Text
                    numberOfLines={1}
                    style={{ flex: 1, color: palette.ink, fontFamily: font.bodyBold, fontSize: 15 }}
                  >
                    {mapel.namaId}
                  </Text>
                  <View
                    style={{
                      width: 78,
                      height: 12,
                      borderRadius: 999,
                      borderWidth: 2,
                      borderColor: palette.ink,
                      backgroundColor: palette.white,
                      overflow: "hidden",
                    }}
                  >
                    <View
                      style={{
                        width: `${Math.max(0, Math.min(100, terbaik))}%`,
                        height: "100%",
                        backgroundColor: palette.mark,
                      }}
                    />
                  </View>
                  <Text
                    style={{
                      width: 32,
                      textAlign: "right",
                      color: palette.ink,
                      fontFamily: font.bodyBold,
                      fontSize: 15,
                    }}
                  >
                    {terbaik}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </InkShadow>
      </View>

      {galat ? (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginTop: 12 }}>
          <Icon name="x-circle" size={16} color={palette.vermilion} />
          <Text style={{ flex: 1, color: palette.ink, fontFamily: font.body, fontSize: 13 }}>
            {galat}
          </Text>
        </View>
      ) : null}

      <View style={{ marginTop: 20 }}>
        <InkButton
          label="Bagikan ke WhatsApp"
          icon="share"
          onPress={bagikan}
          loading={membagikan}
        />
        <Text
          style={{
            color: palette.mute,
            fontFamily: font.body,
            fontSize: 13,
            textAlign: "center",
            marginTop: 10,
          }}
        >
          Lembar berbagi Android akan terbuka. Pilih WhatsApp untuk mengirim gambarnya.
        </Text>
      </View>
    </ScreenShell>
  );
}

function Tile({ nilai, label, bg }: { nilai: string; label: string; bg: string }) {
  const { palette, font, radius } = useInk();
  return (
    <View
      style={{
        flex: 1,
        alignItems: "center",
        gap: 2,
        paddingVertical: 10,
        paddingHorizontal: 6,
        borderWidth: 2,
        borderColor: palette.ink,
        borderRadius: radius.lg,
        backgroundColor: bg,
      }}
    >
      <Text numberOfLines={1} style={{ color: palette.ink, fontFamily: font.display, fontSize: 24 }}>
        {nilai}
      </Text>
      <Text style={{ color: palette.ink, fontFamily: font.body, fontSize: 12 }}>{label}</Text>
    </View>
  );
}
