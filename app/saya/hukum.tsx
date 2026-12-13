import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import { Text, View } from "react-native";

import { InkButton, InkPressable, InkShadow, ScreenShell } from "../../components/ink";
import { useLanguage } from "../../context/LanguageContext";
import { PRIVASI, SYARAT } from "../../src/data/legal";
import { PRIVASI_EN, SYARAT_EN } from "../../src/data/legalEn";
import { useInk } from "../../src/theme";

type Tab = "privasi" | "syarat";

export default function DokumenHukumScreen() {
  const { palette, font, radius } = useInk();
  const { language, tr } = useLanguage();
  const router = useRouter();
  const params = useLocalSearchParams<{ tab?: string }>();
  const [tab, setTab] = useState<Tab>(params.tab === "syarat" ? "syarat" : "privasi");

  const kembali = () => (router.canGoBack() ? router.back() : router.replace("/saya/pengaturan"));
  const bagian =
    language === "en"
      ? tab === "privasi"
        ? PRIVASI_EN
        : SYARAT_EN
      : tab === "privasi"
        ? PRIVASI
        : SYARAT;

  return (
    <ScreenShell
      header={{ title: tr("Dokumen hukum", "Legal documents"), onBack: kembali }}
      contentStyle={{ paddingBottom: 40 }}
    >
      <View style={{ flexDirection: "row", gap: 8 }}>
        {(
          [
            { label: tr("Kebijakan privasi", "Privacy policy"), value: "privasi" },
            { label: tr("Syarat dan ketentuan", "Terms and conditions"), value: "syarat" },
          ] as { label: string; value: Tab }[]
        ).map((item) => {
          const aktif = tab === item.value;
          return (
            <InkShadow key={item.value} offset={3} radius={radius.lg} visible={aktif} style={{ flex: 1 }}>
              <InkPressable
                onPress={() => setTab(item.value)}
                accessibilityRole="button"
                accessibilityLabel={item.label}
                accessibilityState={{ selected: aktif }}
                style={{
                  minHeight: 48,
                  alignItems: "center",
                  justifyContent: "center",
                  paddingHorizontal: 10,
                  borderRadius: radius.lg,
                  borderWidth: 2,
                  borderColor: palette.ink,
                  backgroundColor: aktif ? palette.mark : palette.white,
                }}
              >
                <Text
                  numberOfLines={1}
                  style={{ color: palette.ink, fontFamily: font.bodyBold, fontSize: 14 }}
                >
                  {item.label}
                </Text>
              </InkPressable>
            </InkShadow>
          );
        })}
      </View>

      <View
        style={{
          marginTop: 16,
          padding: 20,
          borderWidth: 2,
          borderColor: palette.ink,
          borderRadius: radius.xl,
          backgroundColor: palette.white,
          gap: 20,
        }}
      >
        <Text style={{ color: palette.mute, fontFamily: font.body, fontSize: 13 }}>
          {tr("Terakhir diperbarui", "Last updated")}: [TANGGAL]
        </Text>

        {bagian.map((item) => (
          <View key={item.title} style={{ gap: 8 }}>
            <Text
              style={{
                color: palette.ink,
                fontFamily: font.display,
                fontSize: 20,
                lineHeight: 26,
              }}
            >
              {item.title}
            </Text>
            <Text
              style={{
                color: palette.ink,
                fontFamily: font.body,
                fontSize: 15,
                lineHeight: 23,
              }}
            >
              {item.body}
            </Text>
          </View>
        ))}
      </View>

      <View style={{ marginTop: 20 }}>
        <InkButton label={tr("Kembali ke Pengaturan", "Back to Settings")} variant="secondary" onPress={kembali} />
      </View>
    </ScreenShell>
  );
}
