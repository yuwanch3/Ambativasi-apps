import { useFocusEffect, useRouter } from "expo-router";
import * as Sharing from "expo-sharing";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Text, View } from "react-native";
import { captureRef } from "react-native-view-shot";

import {
  Icon,
  InkButton,
  InkInput,
  InkShadow,
  ScreenShell,
  Stamp,
  UserAvatar,
} from "../../components/ink";
import { useLanguage } from "../../context/LanguageContext";
import { KATALOG } from "../../src/data/katalog";
import { useProgres, useSession } from "../../src/hooks/useSession";
import { getLeaderboard } from "../../src/services/progressApi";
import { useInk } from "../../src/theme";
import { fotoProfil } from "../../src/utils/foto";
import { levelInfo, seriProgres } from "../../src/utils/learning";
import { namaMapel } from "../../src/utils/teks";

const PESAN_AWAL_ID = "Ini progres belajarku minggu ini.";
const PESAN_AWAL_EN = "Here is my learning progress this week.";

export default function BagikanProgresScreen() {
  const { palette, font, radius } = useInk();
  const { language, tr } = useLanguage();
  const router = useRouter();
  const { user } = useSession();
  const { data: progres } = useProgres();
  const [pesan, setPesan] = useState(() => tr(PESAN_AWAL_ID, PESAN_AWAL_EN));
  const [xp, setXp] = useState(0);
  const [level, setLevel] = useState(1);
  const [membagikan, setMembagikan] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);
  const kartu = useRef<View | null>(null);
  const angka = language === "en" ? "en-GB" : "id-ID";

  // Ikuti bahasa bila pesan masih bawaan (belum diubah pengguna).
  useEffect(() => {
    const bawaan = language === "en" ? PESAN_AWAL_EN : PESAN_AWAL_ID;
    setPesan((sebelum) =>
      sebelum === PESAN_AWAL_ID || sebelum === PESAN_AWAL_EN ? bawaan : sebelum,
    );
  }, [language]);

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
          dialogTitle: tr("Bagikan progres", "Share progress"),
        });
      } else {
        setGalat(
          tr(
            "Fitur berbagi tidak tersedia di perangkat ini.",
            "Sharing is not available on this device.",
          ),
        );
      }
    } catch {
      setGalat(
        tr("Kartu gagal dibagikan. Coba lagi.", "Could not share the card. Try again."),
      );
    } finally {
      setMembagikan(false);
    }
  };

  return (
    <ScreenShell
      header={{
        title: tr("Bagikan progres", "Share progress"),
        subtitle: tr("Pamerkan pencapaianmu", "Show off your achievement"),
        onBack: kembali,
      }}
      contentStyle={{ paddingBottom: 48 }}
    >
      <InkInput
        label={tr("Pesan di kartu", "Message on the card")}
        value={pesan}
        onChangeText={setPesan}
        placeholder={tr("Tulis pesan singkat", "Write a short message")}
      />

      <Text style={{ color: palette.ink, fontFamily: font.bodyBold, fontSize: 15, marginTop: 20 }}>
        {tr("Pratinjau kartu", "Card preview")}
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
              <UserAvatar photo={fotoProfil(user?.profile_image)} size={52} />
              <View style={{ flex: 1 }}>
                <Text
                  numberOfLines={1}
                  style={{ color: palette.ink, fontFamily: font.display, fontSize: 24 }}
                >
                  {user?.username || "Ambativasi"}
                </Text>
                <Text style={{ color: palette.mute, fontFamily: font.body, fontSize: 14 }}>
                  {tr("Belajar makin asik", "Learning made fun")}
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
              <Tile
                nilai={`${progres?.streak ?? 0}`}
                label={tr("hari streak", "day streak")}
                bg={palette.mark}
              />
              <Tile
                nilai={xp.toLocaleString(angka)}
                label={tr("total XP", "total XP")}
                bg={palette.white}
              />
              <Tile nilai={`Lv. ${level}`} label={tr("level", "level")} bg={palette.white} />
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
                {tr("SKOR TERBAIK PER MAPEL", "BEST SCORE PER SUBJECT")}
              </Text>
              {skorMapel.map(({ mapel, terbaik }) => (
                <View key={mapel.id} style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                  <Stamp kind={mapel.stamp} size={40} />
                  <Text
                    numberOfLines={1}
                    style={{ flex: 1, color: palette.ink, fontFamily: font.bodyBold, fontSize: 15 }}
                  >
                    {namaMapel(mapel, language)}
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
          label={tr("Bagikan ke WhatsApp", "Share to WhatsApp")}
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
          {tr(
            "Lembar berbagi Android akan terbuka. Pilih WhatsApp untuk mengirim gambarnya.",
            "The Android share sheet will open. Choose WhatsApp to send the image.",
          )}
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
