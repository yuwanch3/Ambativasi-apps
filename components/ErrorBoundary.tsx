import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { getActiveLanguage } from "../context/LanguageContext";
import { getActiveColors } from "../context/ThemeContext";

type Props = { children: React.ReactNode };
type State = { error: Error | null };

/**
 * Jaring terakhir agar kegagalan render tidak berakhir sebagai layar putih
 * tanpa pesan. Pesan ditampilkan apa adanya supaya bisa dilaporkan saat uji
 * perangkat, dan tombol "Coba lagi" memasang ulang pohon tampilan.
 */
export default class ErrorBoundary extends React.Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("Render error:", error.message, info.componentStack);
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;

    const colors = getActiveColors();
    const en = getActiveLanguage() === "en";

    return (
      <View style={[styles.wrap, { backgroundColor: colors.background }]}>
        <Text style={[styles.judul, { color: colors.text }]}>
          {en ? "Something went wrong" : "Terjadi kesalahan"}
        </Text>
        <Text style={[styles.ket, { color: colors.subtext }]}>
          {en
            ? "The app stopped showing this screen. Try again; if it keeps failing, report the message below."
            : "Aplikasi berhenti menampilkan layar ini. Coba lagi; bila tetap gagal, laporkan pesan berikut."}
        </Text>
        <ScrollView
          style={[styles.pesanBox, { backgroundColor: colors.card, borderColor: colors.border }]}
          contentContainerStyle={styles.pesanIsi}
        >
          <Text selectable style={[styles.pesan, { color: colors.text }]}>
            {error.message || String(error)}
          </Text>
        </ScrollView>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={en ? "Try again" : "Coba lagi"}
          onPress={() => this.setState({ error: null })}
          style={styles.tombol}
        >
          <Text style={styles.tombolTeks}>{en ? "Try again" : "Coba lagi"}</Text>
        </Pressable>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    paddingHorizontal: 24,
    paddingVertical: 48,
    justifyContent: "center",
  },
  judul: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 8,
  },
  ket: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  pesanBox: {
    maxHeight: 180,
    borderRadius: 12,
    borderWidth: 1,
  },
  pesanIsi: { padding: 12 },
  pesan: {
    fontSize: 12,
    fontFamily: "monospace",
  },
  tombol: {
    marginTop: 20,
    alignSelf: "flex-start",
    backgroundColor: "#C2452D",
    borderRadius: 999,
    paddingHorizontal: 22,
    paddingVertical: 12,
  },
  tombolTeks: { color: "#FFF9EF", fontSize: 15, fontWeight: "700" },
});
