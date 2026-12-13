import { useRouter } from "expo-router";
import React from "react";
import { Text, View } from "react-native";

import {
  Icon,
  InkCard,
  InkPressable,
  InkShadow,
  ProgressBar,
  ScreenShell,
  SectionLabel,
  Stamp,
} from "../../components/ink";
import { useLanguage } from "../../context/LanguageContext";
import { useProgres } from "../../src/hooks/useSession";
import { useInk } from "../../src/theme";
import { ringkasMapel } from "../../src/utils/learning";
import { labelSeri, namaMapel } from "../../src/utils/teks";

export default function BelajarScreen() {
  const { palette, font, radius } = useInk();
  const { language, tr } = useLanguage();
  const router = useRouter();
  const { data: progres } = useProgres();
  const mapel = ringkasMapel(progres);

  return (
    <ScreenShell
      header={{
        title: tr("Belajar", "Learn"),
        subtitle: tr("Pilih mapel, lalu lanjutkan jalurmu.", "Pick a subject, then continue your path."),
      }}
      tabbed
    >
      <View style={{ gap: 12 }}>
        {mapel.map((item) => {
          const nama = namaMapel(item.mapel, language);
          return (
            <InkCard
              key={item.mapel.id}
              onPress={() => router.push(`/belajar/${item.mapel.id}`)}
              accessibilityLabel={tr(`Buka ${nama}`, `Open ${nama}`)}
              radius={20}
              contentStyle={{ padding: 16, gap: 12 }}
            >
              <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
                <Stamp kind={item.mapel.stamp} size={64} shadow />
                <View style={{ flex: 1, gap: 4 }}>
                  <Text
                    numberOfLines={1}
                    style={{ color: palette.ink, fontFamily: font.display, fontSize: 19 }}
                  >
                    {nama}
                  </Text>
                  <Text style={{ color: palette.mute, fontFamily: font.body, fontSize: 13 }}>
                    {tr(
                      `${labelSeri(item.seriAktif.nomor, language)} · ${item.persen}% selesai`,
                      `${labelSeri(item.seriAktif.nomor, language)} · ${item.persen}% complete`,
                    )}
                  </Text>
                </View>
                <Icon name="chevron-right" size={20} color={palette.mute} />
              </View>
              <ProgressBar value={item.persen} />
            </InkCard>
          );
        })}
      </View>

      <View style={{ marginTop: 28 }}>
        <SectionLabel>{tr("Latihan bicara", "Speaking practice")}</SectionLabel>
        <InkShadow offset={3} radius={20}>
          <InkPressable
            onPress={() => router.push("/tilawah")}
            accessibilityLabel={tr("Buka Tilawah", "Open Tilawah")}
            pressedStyle={{ transform: [{ translateX: 3 }, { translateY: 3 }] }}
            style={{
              borderRadius: radius.xl,
              borderWidth: 2,
              borderColor: palette.ink,
              backgroundColor: palette.mark,
              padding: 16,
              minHeight: 84,
              flexDirection: "row",
              alignItems: "center",
              gap: 14,
            }}
          >
            <View
              style={{
                width: 48,
                height: 48,
                borderRadius: 24,
                backgroundColor: palette.vermilion,
                borderWidth: 2,
                borderColor: palette.ink,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Icon name="mic" size={22} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: palette.ink, fontFamily: font.display, fontSize: 18 }}>Tilawah</Text>
              <Text style={{ color: palette.ink, fontFamily: font.body, fontSize: 13, marginTop: 2 }}>
                {tr(
                  "Latih bacaan Al-Fatihah dengan suara.",
                  "Practice reciting Al-Fatihah with your voice.",
                )}
              </Text>
            </View>
            <Icon name="chevron-right" size={20} color={palette.ink} />
          </InkPressable>
        </InkShadow>
      </View>
    </ScreenShell>
  );
}
