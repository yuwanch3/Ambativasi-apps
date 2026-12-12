import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useState } from "react";
import { Text, View } from "react-native";

import {
  Icon,
  InkButton,
  InkCard,
  InkPressable,
  Mascot,
  ProgressBar,
  RingProgress,
  ScreenShell,
  SectionLabel,
  Stamp,
  StreakPill,
  WeekStrip,
} from "../../components/ink";
import { useProgres, useSession } from "../../src/hooks/useSession";
import { getAktivitas, type AktivitasResponse } from "../../src/services/progressApi";
import { useInk } from "../../src/theme";
import { langkahBerikutnya, ringkasMapel, seriPendek, TARGET_AKTIVITAS } from "../../src/utils/learning";

const HARI = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

function hariDariTanggal(tanggal: string): string {
  const date = new Date(`${tanggal}T00:00:00`);
  return HARI[date.getDay()] ?? "";
}

function KalimatStreak({ sisa }: { sisa: number }) {
  const { palette, font } = useInk();
  const dasar = { color: palette.ink, fontFamily: font.display, fontSize: 22, lineHeight: 28 };
  const stabilo = { backgroundColor: palette.mark, fontFamily: font.display };

  if (sisa <= 0) {
    return (
      <Text style={dasar}>
        <Text style={stabilo}>Streak aman</Text> untuk hari ini.
      </Text>
    );
  }
  if (sisa === 1) {
    return (
      <Text style={dasar}>
        Satu lagi, dan <Text style={stabilo}>streak aman</Text>.
      </Text>
    );
  }
  return (
    <Text style={dasar}>
      {sisa} aktivitas lagi, dan <Text style={stabilo}>streak aman</Text>.
    </Text>
  );
}

function sapaan(): string {
  const jam = new Date().getHours();
  if (jam < 11) return "Selamat pagi";
  if (jam < 15) return "Selamat siang";
  if (jam < 19) return "Selamat sore";
  return "Selamat malam";
}

export default function BerandaScreen() {
  const { palette, font } = useInk();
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

  return (
    <ScreenShell tabbed>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingTop: 8, paddingBottom: 16 }}>
        <Mascot size={48} />
        <View style={{ flex: 1 }}>
          <Text style={{ color: palette.mute, fontFamily: font.body, fontSize: 16 }}>
            {sapaan()}
          </Text>
          <Text
            numberOfLines={1}
            style={{ color: palette.ink, fontFamily: font.display, fontSize: 24, lineHeight: 30 }}
          >
            Halo, {user?.username || "kawan"}
          </Text>
        </View>
        <StreakPill streak={progres?.streak ?? 0} />
      </View>

      <InkCard shadow radius={20} contentStyle={{ padding: 16, gap: 14 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
          <RingProgress size={88} strokeWidth={10} value={jumlahHariIni} max={target}>
            <View style={{ alignItems: "center" }}>
              <Text style={{ color: palette.ink, fontFamily: font.display, fontSize: 22 }}>
                {jumlahHariIni}/{target}
              </Text>
              <Text style={{ color: palette.mute, fontFamily: font.body, fontSize: 11 }}>aktivitas</Text>
            </View>
          </RingProgress>
          <View style={{ flex: 1, gap: 6 }}>
            <Text style={{ color: palette.mute, fontFamily: font.bodyBold, fontSize: 12, letterSpacing: 1.1 }}>
              TARGET HARIAN
            </Text>
            <KalimatStreak sisa={sisa} />
          </View>
        </View>
        <InkButton
          label={`Lanjut: ${seriPendek(langkah.mapel, langkah.seri)}`}
          iconRight="arrow-right"
          height={48}
          onPress={() => router.push(langkah.route)}
        />
      </InkCard>

      <View style={{ marginTop: 20 }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <SectionLabel>Minggu ini</SectionLabel>
          <Text style={{ color: palette.mute, fontFamily: font.body, fontSize: 12, marginBottom: 8 }}>
            {progres?.streak ?? 0} hari beruntun
          </Text>
        </View>
        <WeekStrip labels={days.map((day) => hariDariTanggal(day.date))} days={days} />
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
          <Text style={{ color: palette.ink, fontFamily: font.display, fontSize: 22 }}>Pelajaranmu</Text>
          <InkPressable
            onPress={() => router.navigate("/belajar")}
            accessibilityLabel="Semua pelajaran"
            style={{ flexDirection: "row", alignItems: "center", gap: 4, minHeight: 44 }}
          >
            <Text style={{ color: palette.ink, fontFamily: font.bodyBold, fontSize: 14 }}>Semua</Text>
            <Icon name="chevron-right" size={16} />
          </InkPressable>
        </View>

        <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 12 }}>
          {mapel.map((item) => (
            <InkCard
              key={item.mapel.id}
              onPress={() => router.push(`/belajar/${item.mapel.id}`)}
              accessibilityLabel={`Buka ${item.mapel.namaId}`}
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
                  {item.mapel.namaId}
                </Text>
                <Text style={{ color: palette.mute, fontFamily: font.body, fontSize: 12, marginTop: 2 }}>
                  Seri {item.seriAktif.nomor} dari {item.mapel.seri.length}
                </Text>
              </View>
              <ProgressBar value={item.persen} />
            </InkCard>
          ))}
        </View>
      </View>
    </ScreenShell>
  );
}
