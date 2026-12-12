import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import { Text, View } from "react-native";

import { InkButton, InkPressable, InkShadow, ScreenShell } from "../../components/ink";
import { PRIVASI, SYARAT } from "../../src/data/legal";
import { useInk } from "../../src/theme";

type Tab = "privasi" | "syarat";

export default function DokumenHukumScreen() {
  const { palette, font, radius } = useInk();
  const router = useRouter();
  const params = useLocalSearchParams<{ tab?: string }>();
  const [tab, setTab] = useState<Tab>(params.tab === "syarat" ? "syarat" : "privasi");

  const kembali = () => (router.canGoBack() ? router.back() : router.replace("/saya/pengaturan"));
  const bagian = tab === "privasi" ? PRIVASI : SYARAT;

  return (
    <ScreenShell
      header={{ title: "Dokumen hukum", onBack: kembali }}
      contentStyle={{ paddingBottom: 40 }}
    >
      <View style={{ flexDirection: "row", gap: 8 }}>
        {(
          [
            { label: "Kebijakan privasi", value: "privasi" },
            { label: "Syarat dan ketentuan", value: "syarat" },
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
          Terakhir diperbarui: [TANGGAL]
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
        <InkButton label="Kembali ke Pengaturan" variant="secondary" onPress={kembali} />
      </View>
    </ScreenShell>
  );
}
