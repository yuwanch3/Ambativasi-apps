import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";
import { useColorScheme } from "react-native";

export type ThemeMode = "terang" | "gelap" | "sistem";

export interface ThemeColors {
  background: string;
  card: string;
  text: string;
  subtext: string;
  border: string;
  divider: string;
  inputBg: string;
  modalOverlay: string;
  statusBarStyle: "dark-content" | "light-content";
  isDark: boolean;
}

export const lightColors: ThemeColors = {
  background: "#F8FAFC",
  card: "#FFFFFF",
  text: "#1E293B",
  subtext: "#64748B",
  border: "#E2E8F0",
  divider: "#F1F5F9",
  inputBg: "#F8FAFC",
  modalOverlay: "rgba(15, 23, 42, 0.5)",
  statusBarStyle: "dark-content",
  isDark: false,
};

// MODE GELAP: charcoal hangat yang lebih redup, bukan hitam pekat.
export const darkColors: ThemeColors = {
  background: "#151419",
  card: "#201F26",
  text: "#E6E0D4",
  subtext: "#A29DA6",
  border: "#3A3843",
  divider: "#3A3843",
  inputBg: "#201F26",
  modalOverlay: "rgba(0, 0, 0, 0.78)",
  statusBarStyle: "light-content",
  isDark: true,
};

interface ThemeContextType {
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
  colors: ThemeColors;
}

const ThemeContext = createContext<ThemeContextType>({
  themeMode: "terang",
  setThemeMode: () => {},
  colors: lightColors,
});

/** Warna aktif di luar React (mis. ErrorBoundary), diperbarui oleh provider. */
let activeColors: ThemeColors = lightColors;
export function getActiveColors(): ThemeColors {
  return activeColors;
}

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const systemScheme = useColorScheme();
  const [themeMode, setThemeModeState] = useState<ThemeMode>("terang");

  useEffect(() => {
    loadTheme();
  }, []);

  const loadTheme = async () => {
    try {
      const savedTheme = await AsyncStorage.getItem("setting_theme");
      if (savedTheme) {
        setThemeModeState(savedTheme as ThemeMode);
      }
    } catch (e) {
      console.log("Gagal memuat tema", e);
    }
  };

  const setThemeMode = async (mode: ThemeMode) => {
    setThemeModeState(mode);
    await AsyncStorage.setItem("setting_theme", mode);
  };

  // Tentukan warna aktif berdasarkan mode
  let colors = lightColors;
  if (themeMode === "gelap") {
    colors = darkColors;
  } else if (themeMode === "sistem") {
    colors = systemScheme === "dark" ? darkColors : lightColors;
  }
  activeColors = colors;

  return (
    <ThemeContext.Provider value={{ themeMode, setThemeMode, colors }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);