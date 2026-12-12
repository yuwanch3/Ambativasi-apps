import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import React from "react";
import { Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useLanguage } from "../../context/LanguageContext";
import { useInk } from "../../src/theme/useInk";
import { Icon, IconName } from "./Icon";
import { InkPressable } from "./InkPressable";

const META: Record<string, { id: string; en: string; icon: IconName }> = {
  index: { id: "Beranda", en: "Home", icon: "home" },
  belajar: { id: "Belajar", en: "Learn", icon: "book-open" },
  chat: { id: "Tanya", en: "Ask", icon: "message-square" },
  leaderboard: { id: "Peringkat", en: "Rank", icon: "bar-chart-2" },
  saya: { id: "Saya", en: "Me", icon: "user" },
};

export function InkTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const { palette, font } = useInk();
  const { language } = useLanguage();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={{
        flexDirection: "row",
        backgroundColor: palette.paper,
        borderTopWidth: 2,
        borderTopColor: palette.ink,
        paddingTop: 8,
        paddingBottom: Math.max(insets.bottom, 8),
        paddingHorizontal: 6,
        minHeight: 80,
      }}
    >
      {state.routes.map((route, index) => {
        const meta = META[route.name];
        if (!meta) return null;
        const focused = state.index === index;
        const label = language === "id" ? meta.id : meta.en;

        const onPress = () => {
          const event = navigation.emit({
            type: "tabPress",
            target: route.key,
            canPreventDefault: true,
          });
          if (!focused && !event.defaultPrevented) {
            navigation.navigate(route.name, route.params);
          }
        };

        return (
          <InkPressable
            key={route.key}
            onPress={onPress}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={label}
            style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 4 }}
          >
            <View
              style={{
                width: 56,
                height: 32,
                borderRadius: 16,
                borderWidth: focused ? 2 : 0,
                borderColor: palette.ink,
                backgroundColor: focused ? palette.mark : "transparent",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Icon name={meta.icon} size={20} color={focused ? palette.ink : palette.mute} />
            </View>
            <Text
              numberOfLines={1}
              style={{
                color: focused ? palette.ink : palette.mute,
                fontFamily: focused ? font.bodyBold : font.body,
                fontSize: 12,
              }}
            >
              {label}
            </Text>
          </InkPressable>
        );
      })}
    </View>
  );
}
