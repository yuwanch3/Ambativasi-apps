import React from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  ScrollView,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  View,
  ViewStyle,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";

import { useInk } from "../../src/theme/useInk";
import { useLanguage } from "../../context/LanguageContext";
import { DotGrid } from "./DotGrid";
import { Icon } from "./Icon";
import { InkPressable } from "./InkPressable";
import { InkShadow } from "./InkShadow";

type HeaderProps = {
  title?: string;
  subtitle?: string;
  onBack?: () => void;
  right?: React.ReactNode;
  backLabel?: string;
};

type Props = {
  children: React.ReactNode;
  header?: HeaderProps;
  scroll?: boolean;
  tabbed?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
  style?: StyleProp<ViewStyle>;
  edges?: ("top" | "bottom" | "left" | "right")[];
  /** Matikan dorongan keyboard untuk layar yang mengatur sendiri (mis. kamera/mic). */
  avoidKeyboard?: boolean;
};

/**
 * Kerangka semua layar baru: kertas bertitik + header Tinta + padding 20.
 * Amanan bawah selalu aktif (teks/versi tidak tertutup navigasi HP), dan isi
 * didorong di atas keyboard. Di layar bertab, tab bar yang mengurus inset bawah.
 */
export function ScreenShell({
  children,
  header,
  scroll = true,
  tabbed = false,
  contentStyle,
  style,
  edges,
  avoidKeyboard = true,
}: Props) {
  const { palette, isDark } = useInk();
  const safeEdges = edges ?? (tabbed ? ["top"] : ["top", "bottom"]);
  const refGulir = React.useRef<ScrollView>(null);

  // Saat keyboard muncul, gulir kolom aktif ke atas keyboard.
  // KeyboardAvoidingView hanya menyusutkan tinggi; tanpa ini input yang
  // berada di bawah layar tetap tersembunyi di balik keyboard.
  React.useEffect(() => {
    if (!scroll) return;
    const langganan = Keyboard.addListener("keyboardDidShow", () => {
      const kolom = TextInput.State.currentlyFocusedInput();
      if (!kolom) return;
      setTimeout(() => {
        refGulir.current?.scrollResponderScrollNativeHandleToKeyboard(kolom, 28, true);
      }, 140);
    });
    return () => langganan.remove();
  }, [scroll]);

  const content = (
    <>
      {header ? <ScreenHeader {...header} /> : null}
      {children}
    </>
  );

  const isi = scroll ? (
    <ScrollView
      ref={refGulir}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={[
        styles.content,
        { paddingBottom: tabbed ? 120 : 40 },
        contentStyle,
      ]}
    >
      {content}
    </ScrollView>
  ) : (
    <View style={[styles.content, styles.flex, contentStyle]}>{content}</View>
  );

  return (
    <SafeAreaView
      edges={safeEdges as ("top" | "bottom" | "left" | "right")[]}
      style={[styles.safe, { backgroundColor: palette.paper }, style]}
    >
      <StatusBar style={isDark ? "light" : "dark"} />
      <DotGrid />
      {avoidKeyboard ? (
        <KeyboardAvoidingView behavior="padding" style={styles.flex}>
          {isi}
        </KeyboardAvoidingView>
      ) : (
        isi
      )}
    </SafeAreaView>
  );
}

export function ScreenHeader({ title, subtitle, onBack, right, backLabel }: HeaderProps) {
  const { palette, font } = useInk();
  return (
    <View style={styles.header}>
      {onBack ? <BackButton onPress={onBack} label={backLabel} /> : null}
      <View style={{ flex: 1 }}>
        {title ? (
          <Text style={{ color: palette.ink, fontFamily: font.display, fontSize: 26, lineHeight: 32 }}>
            {title}
          </Text>
        ) : null}
        {subtitle ? (
          <Text style={{ color: palette.mute, fontFamily: font.body, fontSize: 14, marginTop: 2 }}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {right}
    </View>
  );
}

export function BackButton({
  onPress,
  label,
  size = 44,
}: {
  onPress: () => void;
  label?: string;
  size?: number;
}) {
  const { palette, radius, font } = useInk();
  const { tr } = useLanguage();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
      <InkShadow offset={2} radius={radius.pill} style={{ alignSelf: "flex-start" }}>
        <InkPressable
          onPress={onPress}
          accessibilityLabel={label ?? tr("Kembali", "Back")}
          style={{
            width: size,
            height: size,
            borderRadius: radius.pill,
            borderWidth: 2,
            borderColor: palette.ink,
            backgroundColor: palette.white,
            alignItems: "center",
            justifyContent: "center",
          }}
          pressedStyle={{ transform: [{ translateX: 2 }, { translateY: 2 }] }}
        >
          <Icon name="chevron-left" size={22} />
        </InkPressable>
      </InkShadow>
      {label ? (
        <Text style={{ color: palette.ink, fontFamily: font.bodyBold, fontSize: 15 }}>
          {label}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 8 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingTop: 8,
    paddingBottom: 16,
  },
});
