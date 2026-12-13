import { Tabs } from "expo-router";
import React from "react";

import { InkTabBar } from "../../components/ink";
import { useLanguage } from "../../context/LanguageContext";

/** Lima tab Tinta: Beranda, Belajar, Tanya, Peringkat, Saya. */
export default function TabsLayout() {
  const { tr } = useLanguage();
  return (
    <Tabs
      screenOptions={{ headerShown: false, animation: "none", tabBarHideOnKeyboard: true }}
      tabBar={(props) => <InkTabBar {...props} />}
    >
      <Tabs.Screen name="index" options={{ title: tr("Beranda", "Home") }} />
      <Tabs.Screen name="belajar" options={{ title: tr("Belajar", "Learn") }} />
      <Tabs.Screen name="chat" options={{ title: tr("Tanya", "Ask") }} />
      <Tabs.Screen name="leaderboard" options={{ title: tr("Peringkat", "Rank") }} />
      <Tabs.Screen name="saya" options={{ title: tr("Saya", "Me") }} />
    </Tabs>
  );
}
