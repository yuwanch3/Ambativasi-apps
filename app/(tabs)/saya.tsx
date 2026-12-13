import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useState } from "react";
import { Text, View } from "react-native";

import {
  Chip,
  Icon,
  InkButton,
  InkCard,
  InkDialog,
  ProgressBar,
  ScreenShell,
  UserAvatar,
} from "../../components/ink";
import type { IconName } from "../../components/ink";
import { useLanguage } from "../../context/LanguageContext";
import { useProgres, useSession } from "../../src/hooks/useSession";
import { getLeaderboard, type LeaderboardEntry } from "../../src/services/progressApi";
import { clearSessionUser } from "../../src/services/sessionStore";
import { useInk } from "../../src/theme";
import { fotoProfil } from "../../src/utils/foto";
import { levelInfo } from "../../src/utils/learning";
import { keLogin } from "../../src/utils/navigasi";

export default function SayaScreen() {
  const { palette, font } = useInk();
  const { language, tr } = useLanguage();
  const router = useRouter();
  const { user } = useSession();
  const { data: progres } = useProgres();
  const [saya, setSaya] = useState<LeaderboardEntry | null>(null);
  const [dialogKeluar, setDialogKeluar] = useState(false);
  const angka = language === "en" ? "en-GB" : "id-ID";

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
        {tr("Saya", "Me")}
      </Text>

      <InkCard shadow contentStyle={{ padding: 16, gap: 14 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
          <UserAvatar photo={fotoProfil(user?.profile_image)} size={72} />
          <View style={{ flex: 1, gap: 3 }}>
            <Text numberOfLines={1} style={{ color: palette.ink, fontFamily: font.display, fontSize: 26 }}>
              {user?.username || tr("Pengguna", "User")}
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
            {tr(
              `${level.sisaXp} XP lagi ke Lv. ${level.level + 1}`,
              `${level.sisaXp} XP to Lv. ${level.level + 1}`,
            )}
          </Text>
        </View>

        <InkButton
          label={tr("Ubah profil", "Edit profile")}
          variant="secondary"
          icon="edit-2"
          height={48}
          onPress={() => router.push("/saya/profil")}
        />
      </InkCard>

      <View style={{ flexDirection: "row", gap: 8, marginTop: 16 }}>
        <StatKecil nilai={`${progres?.streak ?? 0}`} label={tr("hari streak", "day streak")} />
        <StatKecil nilai={totalXp.toLocaleString(angka)} label={tr("total XP", "total XP")} />
        <StatKecil nilai={saya ? `#${saya.rank}` : "—"} label={tr("peringkat", "rank")} />
      </View>

      <View style={{ gap: 10, marginTop: 20 }}>
        <MenuKartu
          label={tr("Statistik belajar", "Learning statistics")}
          icon="bar-chart-2"
          warna="mark"
          onPress={() => router.push("/statistik")}
        />
        <MenuKartu
          label={tr("Pengaturan", "Settings")}
          icon="sliders"
          warna="putih"
          onPress={() => router.push("/saya/pengaturan")}
        />
        <MenuKartu
          label={tr("Bagikan progres", "Share progress")}
          icon="share"
          warna="vermilion"
          onPress={() => router.push("/saya/bagikan")}
        />
        <MenuKartu
          label={tr("Pusat bantuan", "Help center")}
          icon="help-circle"
          warna="putih"
          onPress={() => router.push("/saya/bantuan")}
        />
      </View>

      <View style={{ marginTop: 20 }}>
        <InkButton
          label={tr("Keluar", "Log out")}
          variant="secondary"
          icon="log-out"
          onPress={() => setDialogKeluar(true)}
        />
      </View>

      <InkDialog
        visible={dialogKeluar}
        title={tr("Keluar dari akun?", "Log out of your account?")}
        message={tr(
          "Progresmu aman di server. Kamu bisa masuk lagi kapan saja.",
          "Your progress is safe on the server. You can sign in again anytime.",
        )}
        confirmLabel={tr("Keluar", "Log out")}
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
