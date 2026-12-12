import React from "react";
import {
  ScrollView,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";

import { useInk } from "../../src/theme/useInk";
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
};

/** Kerangka semua layar baru: kertas bertitik + header Tinta + padding 20. */
export function ScreenShell({
  children,
  header,
  scroll = true,
  tabbed = false,
  contentStyle,
  style,
  edges = ["top"],
}: Props) {
  const { palette, isDark } = useInk();
  const content = (
    <>
      {header ? <ScreenHeader {...header} /> : null}
      {children}
    </>
  );

  return (
    <SafeAreaView
      edges={edges}
      style={[styles.safe, { backgroundColor: palette.paper }, style]}
    >
      <StatusBar style={isDark ? "light" : "dark"} />
      <DotGrid />
      {scroll ? (
        <ScrollView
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
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
      <InkShadow offset={2} radius={radius.pill} style={{ alignSelf: "flex-start" }}>
        <InkPressable
          onPress={onPress}
          accessibilityLabel={label ?? "Kembali"}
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
