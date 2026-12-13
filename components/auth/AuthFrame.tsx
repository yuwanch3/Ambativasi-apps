import React from "react";
import { ScrollView, View } from "react-native";

import { ScreenShell } from "../ink";
import { BackButton } from "../ink/ScreenShell";

type Props = {
  children: React.ReactNode;
  onBack?: () => void;
};

/**
 * Kerangka layar autentikasi: kertas bertitik, satu kolom yang bisa digulir,
 * dan tombol utama selalu di bagian bawah saat ruang cukup.
 * Dorongan keyboard ditangani ScreenShell untuk semua layar.
 */
export function AuthFrame({ children, onBack }: Props) {
  return (
    <ScreenShell scroll={false} contentStyle={{ paddingTop: 0 }} edges={["top", "bottom"]}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ flexGrow: 1, paddingTop: 8, paddingBottom: 24 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {onBack ? (
          <View style={{ marginBottom: 18 }}>
            <BackButton onPress={onBack} />
          </View>
        ) : null}
        {children}
      </ScrollView>
    </ScreenShell>
  );
}
