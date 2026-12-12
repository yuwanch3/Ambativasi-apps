import { Tabs } from "expo-router";
import React from "react";

import { InkTabBar } from "../../components/ink";

/** Lima tab Tinta: Beranda, Belajar, Tanya, Peringkat, Saya. */
export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{ headerShown: false, animation: "none" }}
      tabBar={(props) => <InkTabBar {...props} />}
    >
      <Tabs.Screen name="index" options={{ title: "Beranda" }} />
      <Tabs.Screen name="belajar" options={{ title: "Belajar" }} />
      <Tabs.Screen name="chat" options={{ title: "Tanya" }} />
      <Tabs.Screen name="leaderboard" options={{ title: "Peringkat" }} />
      <Tabs.Screen name="saya" options={{ title: "Saya" }} />
    </Tabs>
  );
}
