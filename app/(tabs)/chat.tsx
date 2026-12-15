import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import type { Href } from "expo-router";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  ScrollView,
  Share,
  Text,
  TextInput,
  View,
} from "react-native";
import Toast from "react-native-toast-message";

import {
  Icon,
  InkDialog,
  InkPressable,
  InkShadow,
  Mascot,
  ScreenShell,
  type IconName,
} from "../../components/ink";
import { useChat } from "../../context/ChatContext";
import { useLanguage } from "../../context/LanguageContext";
import type { ChatContextInput, ChatMessage } from "../../src/service/chatService";
import type { ChatSumber } from "../../src/services/progressApi";
import { useInk } from "../../src/theme";

/** Tombol ikon kecil di bawah gelembung chat (salin, bagikan, hapus). */
function TombolAksi({
  ikon,
  label,
  onPress,
  umpanBalik = "centang",
}: {
  ikon: IconName;
  label: string;
  onPress: () => void;
  /** "centang": ikon berubah jadi ceklis sesaat; "pulsa": hanya animasi tekan. */
  umpanBalik?: "centang" | "pulsa";
}) {
  const { palette } = useInk();
  const skala = useRef(new Animated.Value(1)).current;
  const [berhasil, setBerhasil] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const tekan = () => {
    void Haptics.selectionAsync().catch(() => {});
    Animated.sequence([
      Animated.timing(skala, { toValue: 0.82, duration: 70, useNativeDriver: true }),
      Animated.spring(skala, { toValue: 1.12, friction: 3, tension: 180, useNativeDriver: true }),
      Animated.spring(skala, { toValue: 1, friction: 4, tension: 160, useNativeDriver: true }),
    ]).start();

    onPress();

    if (umpanBalik === "centang") {
      if (timer.current) clearTimeout(timer.current);
      setBerhasil(true);
      timer.current = setTimeout(() => setBerhasil(false), 1400);
    }
  };

  return (
    <Animated.View style={{ transform: [{ scale: skala }] }}>
      <InkPressable
        onPress={tekan}
        accessibilityLabel={label}
        accessibilityRole="button"
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        style={{
          width: 28,
          height: 28,
          minHeight: 28,
          borderRadius: 999,
          borderWidth: 1.5,
          borderColor: palette.ink,
          backgroundColor: berhasil ? palette.mark : palette.white,
          alignItems: "center",
          justifyContent: "center",
        }}
        pressedStyle={{ opacity: 0.8 }}
      >
        <Icon name={berhasil ? "check" : ikon} size={13} />
      </InkPressable>
    </Animated.View>
  );
}

/**
 * Deretan aksi di bawah gelembung: maksimal tiga ikon
 * (salin, bagikan, hapus bila pesan tersimpan).
 */
function BarisAksi({
  teks,
  onHapus,
  rata,
}: {
  teks: string;
  onHapus?: () => void;
  rata: "kiri" | "kanan";
}) {
  const { tr } = useLanguage();

  const salin = async () => {
    try {
      await Clipboard.setStringAsync(teks);
      Toast.show({ type: "success", text1: tr("Teks disalin", "Text copied") });
    } catch {
      Toast.show({ type: "error", text1: tr("Gagal menyalin teks", "Could not copy text") });
    }
  };

  const bagikan = async () => {
    try {
      await Share.share({ message: teks });
    } catch {
      // pengguna menutup dialog bagikan: abaikan
    }
  };

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: rata === "kanan" ? "flex-end" : "flex-start",
        gap: 6,
        paddingTop: 2,
      }}
    >
      <TombolAksi ikon="copy" label={tr("Salin teks", "Copy text")} onPress={salin} />
      <TombolAksi ikon="share-2" label={tr("Bagikan teks", "Share text")} onPress={bagikan} />
      {onHapus ? (
        <TombolAksi
          ikon="trash-2"
          label={tr("Hapus pesan", "Delete message")}
          onPress={onHapus}
          umpanBalik="pulsa"
        />
      ) : null}
    </View>
  );
}

function GelembungPengguna({ teks, onHapus }: { teks: string; onHapus?: () => void }) {
  const { palette, font } = useInk();
  const { tr } = useLanguage();
  return (
    <View style={{ alignSelf: "flex-end", alignItems: "flex-end", maxWidth: "86%", gap: 6 }}>
      <View
        style={{
          backgroundColor: palette.mark,
          borderWidth: 2,
          borderColor: palette.ink,
          borderRadius: 16,
          borderBottomRightRadius: 4,
          paddingHorizontal: 14,
          paddingVertical: 12,
        }}
      >
        <Text
          selectable
          selectionColor={palette.ink}
          accessibilityHint={tr(
            "Tekan lama untuk memilih dan menyalin teks",
            "Long press to select and copy the text",
          )}
          style={{ color: palette.ink, fontFamily: font.body, fontSize: 15, lineHeight: 22 }}
        >
          {teks}
        </Text>
      </View>
      <BarisAksi teks={teks} onHapus={onHapus} rata="kanan" />
    </View>
  );
}

function GelembungAmba({ teks, onHapus }: { teks: string; onHapus?: () => void }) {
  const { palette, font } = useInk();
  const { tr } = useLanguage();
  return (
    <View style={{ alignSelf: "flex-start", alignItems: "flex-start", maxWidth: "88%", gap: 6 }}>
      <InkShadow offset={3} radius={16}>
        <View
          style={{
            backgroundColor: palette.white,
            borderWidth: 2,
            borderColor: palette.ink,
            borderRadius: 16,
            borderBottomLeftRadius: 4,
            paddingHorizontal: 14,
            paddingVertical: 12,
          }}
        >
          <Text
            selectable
            selectionColor={palette.vermilion}
            accessibilityHint={tr(
              "Tekan lama untuk memilih dan menyalin teks",
              "Long press to select and copy the text",
            )}
            style={{ color: palette.ink, fontFamily: font.body, fontSize: 15, lineHeight: 23 }}
          >
            {teks}
          </Text>
        </View>
      </InkShadow>
      <BarisAksi teks={teks} onHapus={onHapus} rata="kiri" />
    </View>
  );
}

function TombolSumber({ sumber }: { sumber: ChatSumber }) {
  const { palette, font } = useInk();
  const { tr } = useLanguage();
  const router = useRouter();
  return (
    <InkPressable
      onPress={() => router.push(`/belajar/${sumber.mapel}/${sumber.seri}/${sumber.bagian}` as Href)}
      accessibilityLabel={tr(`Buka ${sumber.judul}`, `Open ${sumber.judul}`)}
      style={{
        alignSelf: "flex-start",
        minHeight: 44,
        maxWidth: "100%",
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        paddingHorizontal: 14,
        borderRadius: 999,
        borderWidth: 2,
        borderColor: palette.ink,
        backgroundColor: palette.white,
      }}
      pressedStyle={{ transform: [{ translateX: 2 }, { translateY: 2 }] }}
    >
      <Icon name="book-open" size={16} />
      <Text
        numberOfLines={1}
        style={{ color: palette.ink, fontFamily: font.bodyBold, fontSize: 13, flexShrink: 1 }}
      >
        {tr("Buka", "Open")}: {sumber.judul}
      </Text>
    </InkPressable>
  );
}

function SumberJawaban({ sumber }: { sumber?: ChatSumber[] }) {
  const { palette, font } = useInk();
  const { tr } = useLanguage();
  const [terbuka, setTerbuka] = useState(false);
  if (!sumber || sumber.length === 0) return null;

  const terlihat = terbuka ? sumber : sumber.slice(0, 3);
  const sisa = sumber.length - terlihat.length;

  return (
    <View style={{ alignSelf: "flex-start", gap: 8, marginTop: 10, maxWidth: "92%" }}>
      {terlihat.map((item) => (
        <TombolSumber key={item.id} sumber={item} />
      ))}
      {sisa > 0 ? (
        <InkPressable
          onPress={() => setTerbuka(true)}
          accessibilityLabel={tr(`Tampilkan ${sisa} sumber lain`, `Show ${sisa} more sources`)}
          style={{
            alignSelf: "flex-start",
            minHeight: 44,
            paddingHorizontal: 14,
            borderRadius: 999,
            borderWidth: 2,
            borderStyle: "dashed",
            borderColor: palette.ink,
            justifyContent: "center",
          }}
        >
          <Text style={{ color: palette.mute, fontFamily: font.bodyBold, fontSize: 13 }}>
            {tr(`Lainnya (${sisa})`, `More (${sisa})`)}
          </Text>
        </InkPressable>
      ) : null}
    </View>
  );
}

export default function TanyaScreen() {
  const { palette, font, radius } = useInk();
  const { language, tr } = useLanguage();
  const params = useLocalSearchParams<{
    mapel?: string;
    seri?: string;
    fokus_id?: string;
    topic?: string;
  }>();
  const { messages, isTyping, sendMessage, deleteMessage } = useChat();
  const [teks, setTeks] = useState("");
  const [hapus, setHapus] = useState<ChatMessage | null>(null);
  const daftar = useRef<ScrollView | null>(null);

  const konteks = useMemo<ChatContextInput | undefined>(() => {
    const data: ChatContextInput = {};
    if (typeof params.mapel === "string" && params.mapel) data.mapel = params.mapel;
    if (typeof params.seri === "string" && params.seri) data.seri = params.seri;
    if (typeof params.fokus_id === "string" && params.fokus_id) data.fokus_id = params.fokus_id;
    if (typeof params.topic === "string" && params.topic) data.topic = params.topic;
    if (language === "en") data.bahasa = "en";
    return Object.keys(data).length ? data : undefined;
  }, [params.mapel, params.seri, params.fokus_id, params.topic, language]);

  const topik = typeof params.topic === "string" ? params.topic : "";
  const saran = topik
    ? [
        tr(`Contoh soal ${topik}`, `Sample ${topik} questions`),
        tr(`Rangkum ${topik}`, `Summarize ${topik}`),
        tr("Jelaskan istilah kunci", "Explain key terms"),
      ]
    : language === "en"
      ? ["What is wettability?", "Daily study tips", "Explain porosity"]
      : ["Apa itu wettability?", "Tips belajar tiap hari", "Jelaskan porositas"];

  const kirim = useCallback(
    async (isi: string) => {
      const bersih = isi.trim();
      if (!bersih || isTyping) return;
      setTeks("");
      await sendMessage(bersih, konteks);
    },
    [isTyping, konteks, sendMessage],
  );

  useEffect(() => {
    const timer = setTimeout(() => daftar.current?.scrollToEnd({ animated: true }), 80);
    return () => clearTimeout(timer);
  }, [messages.length, isTyping]);

  const kosong = messages.length === 0;

  return (
    <ScreenShell scroll={false} tabbed contentStyle={{ paddingHorizontal: 0, paddingTop: 0 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
          paddingHorizontal: 20,
          paddingVertical: 14,
          backgroundColor: palette.white,
          borderBottomWidth: 2,
          borderColor: palette.ink,
        }}
      >
        <Mascot size={48} />
        <View style={{ flex: 1 }}>
          <Text style={{ color: palette.ink, fontFamily: font.display, fontSize: 24, lineHeight: 28 }}>
            {tr("Tanya Amba", "Ask Amba")}
          </Text>
          <Text
            numberOfLines={1}
            style={{ color: palette.mute, fontFamily: font.body, fontSize: 13, marginTop: 1 }}
          >
            {tr("Dijawab dari materi yang kamu pelajari", "Answered from the material you study")}
          </Text>
        </View>
      </View>

      <ScrollView
        ref={daftar}
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 18, paddingBottom: 18, gap: 14 }}
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={() => daftar.current?.scrollToEnd({ animated: false })}
      >
        {kosong ? (
          <View style={{ gap: 10 }}>
            <GelembungAmba
              teks={tr(
                "Halo! Aku Amba. Tanyakan apa saja tentang materi yang sedang kamu pelajari, nanti aku jawab dari materinya langsung.",
                "Hi! I'm Amba. Ask anything about the material you're studying and I'll answer straight from it.",
              )}
            />
            {topik ? (
              <Text style={{ color: palette.mute, fontFamily: font.body, fontSize: 13 }}>
                {tr("Konteks", "Context")}: {topik}
              </Text>
            ) : null}
          </View>
        ) : (
          messages.map((pesan: ChatMessage, index) => (
            <View key={`${pesan.timestamp}-${index}`} style={{ gap: 0 }}>
              {pesan.role === "user" ? (
                <GelembungPengguna teks={pesan.content} onHapus={() => setHapus(pesan)} />
              ) : (
                <>
                  <GelembungAmba teks={pesan.content} onHapus={() => setHapus(pesan)} />
                  <SumberJawaban sumber={pesan.sumber} />
                </>
              )}
            </View>
          ))
        )}

        {isTyping ? (
          <InkShadow offset={3} radius={16} style={{ alignSelf: "flex-start" }}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 8,
                backgroundColor: palette.white,
                borderWidth: 2,
                borderColor: palette.ink,
                borderRadius: 16,
                borderBottomLeftRadius: 4,
                paddingHorizontal: 14,
                paddingVertical: 12,
              }}
            >
              <ActivityIndicator size="small" color={palette.vermilion} />
              <Text style={{ color: palette.mute, fontFamily: font.body, fontSize: 14 }}>
                {tr("Amba sedang menulis...", "Amba is typing...")}
              </Text>
            </View>
          </InkShadow>
        ) : null}
      </ScrollView>

      <View style={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 10, gap: 10 }}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ gap: 8, paddingRight: 8 }}
        >
          {saran.map((item) => (
            <InkPressable
              key={item}
              onPress={() => kirim(item)}
              disabled={isTyping}
              accessibilityLabel={tr(`Kirim saran: ${item}`, `Send suggestion: ${item}`)}
              style={{
                minHeight: 44,
                paddingHorizontal: 16,
                borderRadius: 999,
                borderWidth: 2,
                borderColor: palette.ink,
                backgroundColor: palette.white,
                justifyContent: "center",
              }}
              pressedStyle={{ transform: [{ translateX: 2 }, { translateY: 2 }] }}
            >
              <Text style={{ color: palette.ink, fontFamily: font.bodyBold, fontSize: 14 }}>
                {item}
              </Text>
            </InkPressable>
          ))}
        </ScrollView>

        <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 10 }}>
          <View
            style={{
              flex: 1,
              minHeight: 52,
              justifyContent: "center",
              borderRadius: radius.lg,
              borderWidth: 2,
              borderColor: palette.ink,
              backgroundColor: palette.white,
              paddingHorizontal: 14,
            }}
          >
            <TextInput
              value={teks}
              onChangeText={setTeks}
              placeholder={tr("Tulis pertanyaanmu", "Type your question")}
              placeholderTextColor={palette.mute}
              onSubmitEditing={() => kirim(teks)}
              returnKeyType="send"
              submitBehavior="submit"
              accessibilityLabel={tr("Tulis pertanyaan untuk Amba", "Write a question for Amba")}
              style={{
                color: palette.ink,
                fontFamily: font.body,
                fontSize: 15,
                paddingVertical: 12,
              }}
            />
          </View>
          <InkShadow offset={3} radius={radius.lg}>
            <InkPressable
              onPress={() => kirim(teks)}
              disabled={isTyping || teks.trim().length === 0}
              accessibilityLabel={tr("Kirim pertanyaan", "Send question")}
              style={{
                width: 52,
                height: 52,
                borderRadius: radius.lg,
                borderWidth: 2,
                borderColor: palette.ink,
                backgroundColor: palette.highlight,
                alignItems: "center",
                justifyContent: "center",
              }}
              pressedStyle={{ transform: [{ translateX: 3 }, { translateY: 3 }] }}
            >
              <Icon name="arrow-up-right" size={24} color={palette.onHighlight} />
            </InkPressable>
          </InkShadow>
        </View>
      </View>

      <InkDialog
        visible={hapus !== null}
        title={tr("Hapus pesan ini?", "Delete this message?")}
        message={tr(
          "Pesan akan dihapus dari riwayat Tanya Amba dan tidak bisa dikembalikan.",
          "The message will be removed from your Ask Amba history and can't be restored.",
        )}
        confirmLabel={tr("Hapus", "Delete")}
        cancelLabel={tr("Batal", "Cancel")}
        onCancel={() => setHapus(null)}
        onConfirm={() => {
          if (hapus) void deleteMessage(hapus.timestamp);
          setHapus(null);
        }}
      />
    </ScreenShell>
  );
}
