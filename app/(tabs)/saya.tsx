import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useState } from "react";
import { Image, Text, View } from "react-native";

import {
  Chip,
  Icon,
  InkButton,
  InkCard,
  InkDialog,
  ProgressBar,
  ScreenShell,
} from "../../components/ink";
import type { IconName } from "../../components/ink";
import { useProgres, useSession } from "../../src/hooks/useSession";
import { getLeaderboard, type LeaderboardEntry } from "../../src/services/progressApi";
import { clearSessionUser } from "../../src/services/sessionStore";
import { useInk } from "../../src/theme";
import { fotoProfil } from "../../src/utils/foto";
import { levelInfo } from "../../src/utils/learning";
import { keLogin } from "../../src/utils/navigasi";

export default function SayaScreen() {
  const { palette, font } = useInk();
  const router = useRouter();
  const { user } = useSession();
  const { data: progres } = useProgres();
  const [saya, setSaya] = useState<LeaderboardEntry | null>(null);
  const [dialogKeluar, setDialogKeluar] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let aktif = true;
      getLeaderboard(100)
        .then((data) => {
          if (aktif) setSaya(data.me);
        })
        .catch(() => {
          // kartu tetap tampil dengan angka 0
        });
      return () => {
        aktif = false;
      };
    }, []),
  );

  const totalXp = saya?.total_xp ?? 0;
  const level = levelInfo(totalXp, saya?.level);
  const foto = fotoProfil(user?.profile_image);

  const keluar = async () => {
    setDialogKeluar(false);
    await clearSessionUser();
    keLogin(router);
  };

  return (
    <ScreenShell tabbed>
      <Text
        style={{
          color: palette.ink,
          fontFamily: font.display,
          fontSize: 34,
          lineHeight: 40,
          paddingTop: 8,
          paddingBottom: 16,
        }}
      >
        Saya
      </Text>

      <InkCard shadow contentStyle={{ padding: 16, gap: 14 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
          <View
            style={{
              width: 72,
              height: 72,
              borderRadius: 36,
              borderWidth: 2,
              borderColor: palette.ink,
              backgroundColor: palette.paper,
              overflow: "hidden",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {foto ? (
              <Image source={{ uri: foto }} style={{ width: "100%", height: "100%" }} resizeMode="cover" />
            ) : (
              <Icon name="user" size={30} color={palette.mute} />
            )}
          </View>
          <View style={{ flex: 1, gap: 3 }}>
            <Text numberOfLines={1} style={{ color: palette.ink, fontFamily: font.display, fontSize: 26 }}>
              {user?.username || "Pengguna"}
            </Text>
            <Text numberOfLines={1} style={{ color: palette.mute, fontFamily: font.body, fontSize: 15 }}>
              {user?.email || "—"}
            </Text>
            <View style={{ flexDirection: "row", marginTop: 3 }}>
              <Chip label={`Lv. ${level.level}`} selected />
            </View>
          </View>
        </View>

        <View style={{ gap: 6 }}>
          <ProgressBar value={level.persen} />
          <Text style={{ color: palette.mute, fontFamily: font.body, fontSize: 14 }}>
            {level.sisaXp} XP lagi ke Lv. {level.level + 1}
          </Text>
        </View>

        <InkButton
          label="Ubah profil"
          variant="secondary"
          icon="edit-2"
          height={48}
          onPress={() => router.push("/saya/profil")}
        />
      </InkCard>

      <View style={{ flexDirection: "row", gap: 8, marginTop: 16 }}>
        <StatKecil nilai={`${progres?.streak ?? 0}`} label="hari streak" />
        <StatKecil nilai={totalXp.toLocaleString("id-ID")} label="total XP" />
        <StatKecil nilai={saya ? `#${saya.rank}` : "—"} label="peringkat" />
      </View>

      <View style={{ gap: 10, marginTop: 20 }}>
        <MenuKartu
          label="Statistik belajar"
          icon="bar-chart-2"
          warna="mark"
          onPress={() => router.push("/statistik")}
        />
        <MenuKartu
          label="Pengaturan"
          icon="sliders"
          warna="putih"
          onPress={() => router.push("/saya/pengaturan")}
        />
        <MenuKartu
          label="Bagikan progres"
          icon="share"
          warna="vermilion"
          onPress={() => router.push("/saya/bagikan")}
        />
        <MenuKartu
          label="Pusat bantuan"
          icon="help-circle"
          warna="putih"
          onPress={() => router.push("/saya/bantuan")}
        />
      </View>

      <View style={{ marginTop: 20 }}>
        <InkButton
          label="Keluar"
          variant="secondary"
          icon="log-out"
          onPress={() => setDialogKeluar(true)}
        />
      </View>

      <InkDialog
        visible={dialogKeluar}
        title="Keluar dari akun?"
        message="Progresmu aman di server. Kamu bisa masuk lagi kapan saja."
        confirmLabel="Keluar"
        onConfirm={keluar}
        onCancel={() => setDialogKeluar(false)}
      />
    </ScreenShell>
  );
}

function StatKecil({ nilai, label }: { nilai: string; label: string }) {
  const { palette, font } = useInk();
  return (
    <InkCard style={{ flex: 1 }} contentStyle={{ padding: 10, alignItems: "center", gap: 2 }}>
      <Text
        numberOfLines={1}
        style={{ color: palette.ink, fontFamily: font.display, fontSize: 22 }}
      >
        {nilai}
      </Text>
      <Text style={{ color: palette.mute, fontFamily: font.body, fontSize: 13 }}>{label}</Text>
    </InkCard>
  );
}

function MenuKartu({
  label,
  icon,
  warna,
  onPress,
}: {
  label: string;
  icon: IconName;
  warna: "mark" | "vermilion" | "putih";
  onPress: () => void;
}) {
  const { palette, font, radius } = useInk();
  const bg =
    warna === "mark" ? palette.mark : warna === "vermilion" ? palette.vermilion : palette.white;

  return (
    <InkCard
      onPress={onPress}
      radius={radius.lg}
      contentStyle={{ padding: 10, paddingRight: 14 }}
      accessibilityLabel={label}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <View
          style={{
            width: 48,
            height: 48,
            borderRadius: radius.md,
            borderWidth: 2,
            borderColor: palette.ink,
            backgroundColor: bg,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Icon name={icon} size={22} />
        </View>
        <Text style={{ flex: 1, color: palette.ink, fontFamily: font.bodyBold, fontSize: 17 }}>
          {label}
        </Text>
        <View style={{ width: 44, height: 44, alignItems: "center", justifyContent: "center" }}>
          <Icon name="chevron-right" size={20} color={palette.mute} />
        </View>
      </View>
    </InkCard>
  );
}
