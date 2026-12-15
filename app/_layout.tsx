import { Stack, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import "react-native-reanimated";
import { SafeAreaProvider } from "react-native-safe-area-context";

// --- FONT & SPLASH (tahan splash sampai font siap) ---
import { Amiri_400Regular } from "@expo-google-fonts/amiri/400Regular";
import { BricolageGrotesque_800ExtraBold } from "@expo-google-fonts/bricolage-grotesque/800ExtraBold";
import { Figtree_400Regular } from "@expo-google-fonts/figtree/400Regular";
import { Figtree_500Medium } from "@expo-google-fonts/figtree/500Medium";
import { Figtree_600SemiBold } from "@expo-google-fonts/figtree/600SemiBold";
import { Figtree_700Bold } from "@expo-google-fonts/figtree/700Bold";
import { ZenMaruGothic_700Bold } from "@expo-google-fonts/zen-maru-gothic/700Bold";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";

import { setUnauthorizedHandler } from "../src/services/apiClient";
import { clearSessionUser, getSessionUser } from "../src/services/sessionStore";
import { migrateLegacyToken } from "../src/services/tokenStorage";
import { useSession } from "../src/hooks/useSession";
import { keLogin } from "../src/utils/navigasi";
import {
  pasangHandlerNotifikasi,
  sinkronkanPengingatTersimpan,
} from "../src/utils/pengingat";
import ErrorBoundary from "../components/ErrorBoundary";

// --- IMPORT TEMA GLOBAL & CONTEXT ---
import {
  ThemeProvider as CustomThemeProvider,
  useTheme,
} from "../context/ThemeContext";

// IMPORT CONTEXT BAHASA GLOBAL
import { LanguageProvider, useLanguage } from "../context/LanguageContext";

// IMPORT CONTEXT CHAT AI
import { ChatProvider } from "../context/ChatContext";

// --- TAMBAHAN KODE TOAST DIMULAI DI SINI ---
import Toast, { BaseToast, ErrorToast } from "react-native-toast-message";

// --- IMPORT UNTUK NAVIGASI BAR & SYSTEM UI ANDROID ---
import * as NavigationBar from "expo-navigation-bar";
import * as SystemUI from "expo-system-ui";
import React, { useEffect, useRef, useState } from "react";
import { Platform, View } from "react-native";

SplashScreen.preventAutoHideAsync().catch(() => {
  // splash sudah tersembunyi (mis. fast refresh)
});

const toastConfig = {
  success: (props: any) => (
    <BaseToast
      {...props}
      style={{
        borderLeftColor: "#22c55e",
        borderRadius: 15,
        height: "auto",
        minHeight: 55,
        width: "85%",
        marginTop: 10,
        paddingVertical: 10,
      }}
      contentContainerStyle={{ paddingHorizontal: 15 }}
      text1Style={{ fontSize: 14, fontWeight: "bold" }}
      text2Style={{ fontSize: 12, color: "#666" }}
      text2NumberOfLines={0}
    />
  ),
  error: (props: any) => (
    <ErrorToast
      {...props}
      style={{
        borderLeftColor: "#ef4444",
        borderRadius: 15,
        height: "auto",
        minHeight: 55,
        width: "85%",
        marginTop: 10,
        paddingVertical: 10,
      }}
      contentContainerStyle={{ paddingHorizontal: 15 }}
      text1Style={{ fontSize: 14, fontWeight: "bold" }}
      text2Style={{ fontSize: 12, color: "#666" }}
      text2NumberOfLines={0}
    />
  ),
};

function RootLayoutNav() {
  const { colors } = useTheme();
  const router = useRouter();
  const segments = useSegments();
  const { user, loading: sesiMemuat } = useSession();
  const { language } = useLanguage();
  const loggingOut = useRef(false);
  const diAuth = segments[0] === "auth";

  // Notifikasi: pasang handler agar tetap tampil saat app terbuka, lalu
  // pastikan jadwal pengingat tersimpan masih ada (tanpa dialog izin).
  useEffect(() => {
    pasangHandlerNotifikasi();
    void sinkronkanPengingatTersimpan(language);
  }, [language]);

  // 401 dari apiClient: bersihkan sesi lalu kembali ke layar Masuk.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      if (loggingOut.current) return;
      loggingOut.current = true;
      clearSessionUser().finally(() => {
        keLogin(router);
        loggingOut.current = false;
      });
    });
    return () => setUnauthorizedHandler(null);
  }, [router]);

  useEffect(() => {
    if (Platform.OS === "android") {
      SystemUI.setBackgroundColorAsync(colors.background);
      NavigationBar.setBackgroundColorAsync(colors.background);
      NavigationBar.setButtonStyleAsync(colors.isDark ? "light" : "dark");

      // TOMBOL NAVIGASI ANDROID SELALU TAMPIL & KONTEN DI-INSET OTOMATIS
      NavigationBar.setBehaviorAsync("inset-touch");
      NavigationBar.setVisibilityAsync("visible");
    }
  }, [colors.isDark, colors.background]);

  // Tanpa sesi, arahkan ke layar Masuk. Stack tetap terpasang agar router
  // tidak dipanggil sebelum root layout siap; isinya disembunyikan sebentar
  // supaya Beranda tidak sempat berkedip.
  const menungguRedirect = !sesiMemuat && !user && !diAuth;
  useEffect(() => {
    if (menungguRedirect) {
      keLogin(router);
    }
  }, [menungguRedirect, router]);

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.background,
        opacity: menungguRedirect ? 0 : 1,
      }}
    >
      <Stack
        initialRouteName="(tabs)"
        screenOptions={{ headerShown: false }}
      >
        {/* Halaman Auth */}
        <Stack.Screen name="auth/login" options={{ headerShown: false }} />
        <Stack.Screen name="auth/register" options={{ headerShown: false }} />
        <Stack.Screen
          name="auth/forgot-password"
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="auth/reset-password"
          options={{ headerShown: false }}
        />

        {/* Core Tabs */}
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />

        <Stack.Screen name="statistik/index" options={{ headerShown: false }} />

        {/* Halaman Tilawah */}
        <Stack.Screen name="tilawah/index" options={{ headerShown: false }} />
      </Stack>

      <StatusBar style={colors.isDark ? "light" : "dark"} />

      <Toast config={toastConfig} />
    </View>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    BricolageGrotesque_800ExtraBold,
    Figtree_400Regular,
    Figtree_500Medium,
    Figtree_600SemiBold,
    Figtree_700Bold,
    Amiri_400Regular,
    ZenMaruGothic_700Bold,
    AmiriQuran: require("../assets/fonts/AmiriQuran.ttf"),
  });

  // Migrasi token lama dari AsyncStorage ke SecureStore saat aplikasi dibuka.
  useEffect(() => {
    migrateLegacyToken();
  }, []);

  // Sesi dibaca sekali di awal supaya splash baru ditutup setelah status login
  // diketahui. Dengan begitu tidak ada kedipan Beranda sebelum diarahkan ke
  // layar Masuk.
  const [sesiSiap, setSesiSiap] = useState(false);
  useEffect(() => {
    let aktif = true;
    getSessionUser().finally(() => {
      if (aktif) setSesiSiap(true);
    });
    return () => {
      aktif = false;
    };
  }, []);

  useEffect(() => {
    if ((fontsLoaded || fontError) && sesiSiap) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [fontsLoaded, fontError, sesiSiap]);

  if ((!fontsLoaded && !fontError) || !sesiSiap) return null;

  return (
    <ErrorBoundary>
      <SafeAreaProvider>
        <CustomThemeProvider>
          <LanguageProvider>
            <ChatProvider>
              <RootLayoutNav />
            </ChatProvider>
          </LanguageProvider>
        </CustomThemeProvider>
      </SafeAreaProvider>
    </ErrorBoundary>
  );
}
