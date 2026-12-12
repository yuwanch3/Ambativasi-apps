import { useFocusEffect } from "expo-router";
import React, { useCallback, useState } from "react";
import { ActivityIndicator, Image, ScrollView, Text, View } from "react-native";

import { Icon, InkPressable, InkShadow, ScreenShell } from "../../components/ink";
import { getLeaderboard, type LeaderboardEntry } from "../../src/services/progressApi";
import { useInk } from "../../src/theme";
import { fotoProfil } from "../../src/utils/foto";
import { levelInfo } from "../../src/utils/learning";

const URUTAN_PODIUM = [2, 1, 3] as const;
const TINGGI_BLOK: Record<number, number> = { 1: 104, 2: 72, 3: 52 };
const UKURAN_AVATAR: Record<number, number> = { 1: 52, 2: 48, 3: 44 };

function Avatar({
  entry,
  size,
  background,
}: {
  entry: LeaderboardEntry;
  size: number;
  background: string;
}) {
  const { palette, font } = useInk();
  const foto = fotoProfil(entry.profile_image);
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        borderWidth: 2,
        borderColor: palette.ink,
        backgroundColor: background,
        overflow: "hidden",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {foto ? (
        <Image source={{ uri: foto }} style={{ width: "100%", height: "100%" }} resizeMode="cover" />
      ) : (
        <Text
          style={{
            color: palette.ink,
            fontFamily: font.bodyBold,
            fontSize: Math.round(size * 0.4),
          }}
        >
          {(entry.username || "?").charAt(0).toUpperCase()}
        </Text>
      )}
    </View>
  );
}

function Podium({ ranking }: { ranking: Record<number, LeaderboardEntry> }) {
  const { palette, font } = useInk();

  return (
    <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 8 }}>
      {URUTAN_PODIUM.map((rank) => {
        const entry = ranking[rank];
        if (!entry) return <View key={rank} style={{ flex: 1 }} />;
        const isJuara = rank === 1;
        const bg = rank === 1 ? palette.mark : rank === 3 ? palette.vermilion : palette.white;
        return (
          <View key={rank} style={{ flex: 1, alignItems: "center", gap: 4 }}>
            <Avatar entry={entry} size={UKURAN_AVATAR[rank]} background={palette.white} />
            <Text
              numberOfLines={1}
              style={{
                color: palette.ink,
                fontFamily: font.bodyBold,
                fontSize: 15,
                marginTop: 2,
              }}
            >
              {entry.username}
            </Text>
            <Text style={{ color: palette.mute, fontFamily: font.body, fontSize: 12 }}>
              {entry.total_xp.toLocaleString("id-ID")} XP
            </Text>
            <View
              style={{
                width: "100%",
                height: TINGGI_BLOK[rank],
                marginTop: 4,
                borderWidth: 2,
                borderColor: palette.ink,
                borderTopLeftRadius: 12,
                borderTopRightRadius: 12,
                backgroundColor: bg,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text
                style={{
                  color: palette.ink,
                  fontFamily: font.display,
                  fontSize: isJuara ? 40 : 32,
                  lineHeight: isJuara ? 46 : 38,
                }}
              >
                {rank}
              </Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

function BarisPeringkat({ entry }: { entry: LeaderboardEntry }) {
  const { palette, font } = useInk();
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        minHeight: 68,
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderRadius: 16,
        borderWidth: 2,
        borderColor: palette.ink,
        backgroundColor: palette.white,
      }}
    >
      <Text
        style={{
          width: 28,
          color: palette.ink,
          fontFamily: font.display,
          fontSize: 18,
          textAlign: "center",
        }}
      >
        {entry.rank}
      </Text>
      <Avatar entry={entry} size={44} background={palette.white} />
      <Text
        numberOfLines={1}
        style={{ flex: 1, color: palette.ink, fontFamily: font.bodyBold, fontSize: 17 }}
      >
        {entry.username}
      </Text>
      <View style={{ flexDirection: "row", alignItems: "baseline", gap: 4 }}>
        <Text style={{ color: palette.ink, fontFamily: font.bodyBold, fontSize: 16 }}>
          {entry.total_xp.toLocaleString("id-ID")}
        </Text>
        <Text style={{ color: palette.mute, fontFamily: font.body, fontSize: 12 }}>XP</Text>
      </View>
    </View>
  );
}

function KartuKamu({ entry }: { entry: LeaderboardEntry }) {
  const { palette, font, radius } = useInk();
  const level = levelInfo(entry.total_xp, entry.level);
  return (
    <InkShadow offset={3} radius={radius.lg}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
          paddingHorizontal: 14,
          paddingVertical: 12,
          borderRadius: radius.lg,
          borderWidth: 2,
          borderColor: palette.ink,
          backgroundColor: palette.mark,
        }}
      >
        <Text
          style={{
            width: 32,
            color: palette.ink,
            fontFamily: font.display,
            fontSize: 20,
            textAlign: "center",
          }}
        >
          {entry.rank}
        </Text>
        <Avatar entry={entry} size={44} background={palette.white} />
        <View style={{ flex: 1 }}>
          <Text style={{ color: palette.ink, fontFamily: font.bodyBold, fontSize: 16 }}>Kamu</Text>
          <Text numberOfLines={1} style={{ color: palette.ink, fontFamily: font.body, fontSize: 12 }}>
            Lv. {level.level} · {level.sisaXp} XP lagi ke Lv. {level.level + 1}
          </Text>
        </View>
        <Text style={{ color: palette.ink, fontFamily: font.display, fontSize: 18 }}>
          {entry.total_xp.toLocaleString("id-ID")}
        </Text>
      </View>
    </InkShadow>
  );
}

export default function PeringkatScreen() {
  const { palette, font } = useInk();
  const [data, setData] = useState<LeaderboardEntry[]>([]);
  const [saya, setSaya] = useState<LeaderboardEntry | null>(null);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState<string | null>(null);

  const muat = useCallback(async () => {
    setGalat(null);
    try {
      const hasil = await getLeaderboard(100);
      setData(hasil.leaderboard ?? []);
      setSaya(hasil.me);
    } catch (error) {
      setGalat(error instanceof Error ? error.message : "Peringkat gagal dimuat.");
    } finally {
      setMemuat(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      muat();
    }, [muat]),
  );

  const podium: Record<number, LeaderboardEntry> = {};
  data.forEach((entry) => {
    if (entry.rank <= 3) podium[entry.rank] = entry;
  });
  const lainnya = data.filter((entry) => entry.rank > 3);

  return (
    <ScreenShell scroll={false} tabbed contentStyle={{ paddingHorizontal: 0, paddingTop: 0 }}>
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 20, gap: 16 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ paddingHorizontal: 20 }}>
          <Text style={{ color: palette.ink, fontFamily: font.display, fontSize: 34, lineHeight: 40 }}>
            Peringkat
          </Text>
          <Text style={{ color: palette.mute, fontFamily: font.body, fontSize: 15, marginTop: 2 }}>
            Diurutkan dari total XP
          </Text>
        </View>

        {memuat ? (
          <View style={{ paddingVertical: 60, alignItems: "center" }}>
            <ActivityIndicator color={palette.vermilion} />
          </View>
        ) : galat ? (
          <View style={{ alignItems: "center", gap: 12, paddingVertical: 40 }}>
            <Icon name="alert-circle" size={36} color={palette.vermilion} />
            <Text
              style={{
                color: palette.mute,
                fontFamily: font.body,
                fontSize: 14,
                textAlign: "center",
              }}
            >
              {galat}
            </Text>
            <InkPressable
              onPress={muat}
              accessibilityLabel="Coba lagi memuat peringkat"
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
                Coba lagi
              </Text>
            </InkPressable>
          </View>
        ) : data.length === 0 ? (
          <Text
            style={{
              color: palette.mute,
              fontFamily: font.body,
              fontSize: 14,
              textAlign: "center",
              paddingVertical: 40,
            }}
          >
            Belum ada peringkat. Selesaikan satu sesi Latih untuk masuk daftar.
          </Text>
        ) : (
          <>
            <View style={{ paddingHorizontal: 4, paddingTop: 8 }}>
              <Podium ranking={podium} />
            </View>
            <View style={{ gap: 10 }}>
              {lainnya.map((entry) => (
                <BarisPeringkat key={`${entry.rank}-${entry.username}`} entry={entry} />
              ))}
            </View>
          </>
        )}
      </ScrollView>

      {saya ? (
        <View style={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 10 }}>
          <KartuKamu entry={saya} />
        </View>
      ) : null}
    </ScreenShell>
  );
}
