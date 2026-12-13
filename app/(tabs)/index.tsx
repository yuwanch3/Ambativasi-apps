import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useState } from "react";
import { Text, View } from "react-native";

import {
  Icon,
  InkButton,
  InkCard,
  InkPressable,
  ProgressBar,
  RingProgress,
  ScreenShell,
  SectionLabel,
  Stamp,
  StreakPill,
  UserAvatar,
  WeekStrip,
} from "../../components/ink";
import { useLanguage } from "../../context/LanguageContext";
import { useProgres, useSession } from "../../src/hooks/useSession";
import { getAktivitas, type AktivitasResponse } from "../../src/services/progressApi";
import { useInk } from "../../src/theme";
import { langkahBerikutnya, ringkasMapel, TARGET_AKTIVITAS } from "../../src/utils/learning";
import { fotoProfil } from "../../src/utils/foto";
import {
  dariKata,
  hariSingkat,
  labelSeri,
  namaMapel,
  seriPendek,
} from "../../src/utils/teks";
import type { Language } from "../../context/LanguageContext";

function hariDariTanggal(tanggal: string, language: Language): string {
  const date = new Date(`${tanggal}T00:00:00`);
  return hariSingkat(date.getDay(), language);
}

function KalimatStreak({ sisa }: { sisa: number }) {
  const { palette, font } = useInk();
  const { tr } = useLanguage();
  const dasar = { color: palette.ink, fontFamily: font.display, fontSize: 22, lineHeight: 28 };
  const stabilo = { backgroundColor: palette.mark, fontFamily: font.display };

  if (sisa <= 0) {
    return (
      <Text style={dasar}>
        <Text style={stabilo}>{tr("Streak aman", "Streak safe")}</Text>
        {tr(" untuk hari ini.", " for today.")}
      </Text>
    );
  }
  if (sisa === 1) {
    return (
      <Text style={dasar}>
        <Text style={stabilo}>{tr("Satu lagi", "One more")}</Text>
        {tr(", dan streak aman.", ", and your streak is safe.")}
      </Text>
    );
  }
  return (
    <Text style={dasar}>
      {tr(`${sisa} aktivitas lagi`, `${sisa} more activities`)}
      {", "}
      <Text style={stabilo}>{tr("streak aman", "streak safe")}</Text>
      {"."}
    </Text>
  );
}

function sapaan(language: Language): string {
  const jam = new Date().getHours();
  if (language === "en") {
    if (jam < 11) return "Good morning";
    if (jam < 15) return "Good afternoon";
    if (jam < 19) return "Good evening";
    return "Good night";
  }
  if (jam < 11) return "Selamat pagi";
  if (jam < 15) return "Selamat siang";
  if (jam < 19) return "Selamat sore";
  return "Selamat malam";
}

export default function BerandaScreen() {
  const { palette, font } = useInk();
  const { language, tr } = useLanguage();
  const router = useRouter();
  const { user } = useSession();
  const { data: progres } = useProgres();
  const [aktivitas, setAktivitas] = useState<AktivitasResponse | null>(null);

  const muatAktivitas = useCallback(async () => {
    try {
      setAktivitas(await getAktivitas(7));
    } catch {
      // Beranda tetap berguna tanpa grafik mingguan.
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      muatAktivitas();
    }, [muatAktivitas]),
  );

  const jumlahHariIni = progres?.aktivitas_hari_ini ?? 0;
  const target = progres?.target ?? TARGET_AKTIVITAS;
  const sisa = Math.max(0, target - jumlahHariIni);
  const langkah = langkahBerikutnya(progres);
  const mapel = ringkasMapel(progres);

  const hari = aktivitas?.aktivitas ?? [];
  const days = hari.map((item) => ({ date: item.tanggal, active: item.jumlah >= target }));

  const judulLangkah = seriPendek(langkah.mapel, langkah.seri, language);

  return (
    <ScreenShell tabbed>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingTop: 8, paddingBottom: 16 }}>
        <UserAvatar photo={fotoProfil(user?.profile_image)} size={48} />
        <View style={{ flex: 1 }}>
          <Text style={{ color: palette.mute, fontFamily: font.body, fontSize: 16 }}>
            {sapaan(language)}
          </Text>
          <Text
            numberOfLines={1}
            style={{ color: palette.ink, fontFamily: font.display, fontSize: 24, lineHeight: 30 }}
          >
            {tr(`Halo, ${user?.username || "kawan"}`, `Hi, ${user?.username || "friend"}`)}
          </Text>
        </View>
        <StreakPill streak={progres?.streak ?? 0} />
      </View>

      <InkCard shadow radius={20} contentStyle={{ padding: 16, gap: 14 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
          <RingProgress size={88} strokeWidth={10} value={jumlahHariIni} max={target}>
            <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
              <Text style={{ color: palette.ink, fontFamily: font.display, fontSize: 22 }}>
                {jumlahHariIni}/{target}
              </Text>
              <Text style={{ color: palette.mute, fontFamily: font.body, fontSize: 11 }}>
                {tr("aktivitas", "activity")}
              </Text>
            </View>
          </RingProgress>
          <View style={{ flex: 1, gap: 6 }}>
            <Text style={{ color: palette.mute, fontFamily: font.bodyBold, fontSize: 12, letterSpacing: 1.1 }}>
              {tr("TARGET HARIAN", "DAILY TARGET")}
            </Text>
            <KalimatStreak sisa={sisa} />
          </View>
        </View>
        <InkButton
          label={tr(`Lanjut: ${judulLangkah}`, `Continue: ${judulLangkah}`)}
          iconRight="arrow-right"
          height={48}
          onPress={() => router.push(langkah.route)}
        />
      </InkCard>

      <View style={{ marginTop: 20 }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <SectionLabel>{tr("Minggu ini", "This week")}</SectionLabel>
          <Text style={{ color: palette.mute, fontFamily: font.body, fontSize: 12, marginBottom: 8 }}>
            {tr(
              `${progres?.streak ?? 0} hari beruntun`,
              `${progres?.streak ?? 0}-day streak`,
            )}
          </Text>
        </View>
        <WeekStrip labels={days.map((day) => hariDariTanggal(day.date, language))} days={days} />
      </View>

      <View style={{ marginTop: 24 }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 10,
          }}
        >
          <Text style={{ color: palette.ink, fontFamily: font.display, fontSize: 22 }}>
            {tr("Pelajaranmu", "Your lessons")}
          </Text>
          <InkPressable
            onPress={() => router.navigate("/belajar")}
            accessibilityLabel={tr("Semua pelajaran", "All lessons")}
            style={{ flexDirection: "row", alignItems: "center", gap: 4, minHeight: 44 }}
          >
            <Text style={{ color: palette.ink, fontFamily: font.bodyBold, fontSize: 14 }}>
              {tr("Semua", "All")}
            </Text>
            <Icon name="chevron-right" size={16} />
          </InkPressable>
        </View>

        <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 12 }}>
          {mapel.map((item) => {
            const nama = namaMapel(item.mapel, language);
            return (
              <InkCard
                key={item.mapel.id}
                onPress={() => router.push(`/belajar/${item.mapel.id}`)}
                accessibilityLabel={tr(`Buka ${nama}`, `Open ${nama}`)}
                radius={16}
                style={{ width: "48%" }}
                contentStyle={{ padding: 14, gap: 10 }}
              >
                <Stamp kind={item.mapel.stamp} size={44} />
                <View>
                  <Text
                    numberOfLines={1}
                    style={{ color: palette.ink, fontFamily: font.bodyBold, fontSize: 15 }}
                  >
                    {nama}
                  </Text>
                  <Text style={{ color: palette.mute, fontFamily: font.body, fontSize: 12, marginTop: 2 }}>
                    {`${labelSeri(item.seriAktif.nomor, language)} ${dariKata(language)} ${item.mapel.seri.length}`}
                  </Text>
                </View>
                <ProgressBar value={item.persen} />
              </InkCard>
            );
          })}
        </View>
      </View>
    </ScreenShell>
  );
}
