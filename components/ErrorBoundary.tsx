import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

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

    return (
      <View style={styles.wrap}>
        <Text style={styles.judul}>Terjadi kesalahan</Text>
        <Text style={styles.ket}>
          Aplikasi berhenti menampilkan layar ini. Coba lagi; bila tetap gagal, laporkan pesan
          berikut.
        </Text>
        <ScrollView style={styles.pesanBox} contentContainerStyle={styles.pesanIsi}>
          <Text selectable style={styles.pesan}>
            {error.message || String(error)}
          </Text>
        </ScrollView>
        <Pressable
          accessibilityRole="button"
          onPress={() => this.setState({ error: null })}
          style={styles.tombol}
        >
          <Text style={styles.tombolTeks}>Coba lagi</Text>
        </Pressable>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    backgroundColor: "#F7F2E7",
    paddingHorizontal: 24,
    paddingVertical: 48,
    justifyContent: "center",
  },
  judul: {
    color: "#1F1B16",
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 8,
  },
  ket: {
    color: "#5A5348",
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  pesanBox: {
    maxHeight: 180,
    backgroundColor: "#FFFDF7",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E3DAC8",
  },
  pesanIsi: { padding: 12 },
  pesan: {
    color: "#A3341F",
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
