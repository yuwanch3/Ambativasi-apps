import React, { useMemo, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Pressable,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Icon, InkInput, InkPressable, InkShadow } from "../../components/ink";
import { useLanguage } from "../../context/LanguageContext";
import type { SurahOption } from "../../src/data/tilawah/juzAmmaPart1";
import { useInk } from "../../src/theme";

type Props = {
  visible: boolean;
  surahs: SurahOption[];
  activeIndex: number;
  activeAyah: number;
  completed: number[];
  onSelect: (index: number) => void;
  onClose: () => void;
};

/** Panel bawah "Pilih surah" (layar 18). */
export function SurahSheet({
  visible,
  surahs,
  activeIndex,
  activeAyah,
  completed,
  onSelect,
  onClose,
}: Props) {
  const { palette, font, radius, overlay } = useInk();
  const { tr } = useLanguage();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const [cari, setCari] = useState("");

  const daftar = useMemo(() => {
    const kata = cari.trim().toLowerCase();
    if (!kata) return surahs.map((surah, index) => ({ surah, index }));
    return surahs
      .map((surah, index) => ({ surah, index }))
      .filter(({ surah }) => surah.name.toLowerCase().includes(kata));
  }, [cari, surahs]);

  const tinggiPanel = Math.min(640, height * 0.9);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={{ flex: 1, backgroundColor: overlay, justifyContent: "flex-end" }}>
        <Pressable
          style={{ flex: 1 }}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel={tr("Tutup pilih surah", "Close surah picker")}
        />

        <KeyboardAvoidingView behavior="padding" keyboardVerticalOffset={0}>
          <View
            style={{
              height: tinggiPanel,
              maxHeight: height * 0.92,
              paddingTop: 10,
              paddingHorizontal: 20,
              paddingBottom: Math.max(16, insets.bottom),
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              borderTopWidth: 2,
              borderLeftWidth: 2,
              borderRightWidth: 2,
              borderColor: palette.ink,
              backgroundColor: palette.paper,
            }}
          >
            <View
              style={{
                alignSelf: "center",
                width: 64,
                height: 6,
                borderRadius: 3,
                backgroundColor: palette.ink,
                marginBottom: 16,
              }}
            />

            <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
              <Text
                style={{
                  flex: 1,
                  color: palette.ink,
                  fontFamily: font.display,
                  fontSize: 30,
                  lineHeight: 36,
                }}
              >
                {tr("Pilih surah", "Choose surah")}
              </Text>
              <InkPressable
                onPress={onClose}
                accessibilityLabel={tr("Tutup", "Close")}
                pressedStyle={{ transform: [{ translateX: 2 }, { translateY: 2 }] }}
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 22,
                  borderWidth: 2,
                  borderColor: palette.ink,
                  backgroundColor: palette.white,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Icon name="x" size={22} />
              </InkPressable>
            </View>

            <InkInput
              value={cari}
              onChangeText={setCari}
              placeholder={tr("Cari surah", "Search surah")}
              style={{ marginTop: 18 }}
            />

            <ScrollView
              style={{ flex: 1, marginTop: 14 }}
              contentContainerStyle={{ gap: 10, paddingBottom: 8 }}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {daftar.length === 0 ? (
                <Text
                  style={{
                    color: palette.mute,
                    fontFamily: font.body,
                    fontSize: 15,
                    textAlign: "center",
                    marginTop: 20,
                  }}
                >
                  {tr("Surah tidak ditemukan.", "No surah found.")}
                </Text>
              ) : null}

              {daftar.map(({ surah, index }) => {
                const aktif = index === activeIndex;
                const selesai = completed.includes(index);

                return (
                  <InkShadow key={surah.number} offset={3} radius={16} visible={aktif}>
                    <InkPressable
                      onPress={() => onSelect(index)}
                      accessibilityRole="button"
                      accessibilityLabel={tr(
                        `${surah.name}, ${surah.verses.length} ayat`,
                        `${surah.name}, ${surah.verses.length} ayahs`,
                      )}
                      accessibilityState={{ selected: aktif }}
                      pressedStyle={{ transform: [{ translateX: 2 }, { translateY: 2 }] }}
                      style={{
                        minHeight: 56,
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 14,
                        paddingHorizontal: 14,
                        paddingVertical: 8,
                        borderWidth: 2,
                        borderColor: palette.ink,
                        borderRadius: radius.lg,
                        backgroundColor: aktif ? palette.mark : palette.white,
                      }}
                    >
                      <View
                        style={{
                          width: 44,
                          height: 44,
                          borderRadius: 10,
                          borderWidth: 2,
                          borderColor: palette.ink,
                          backgroundColor: aktif ? palette.ink : palette.white,
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <Text
                          style={{
                            color: aktif ? palette.paper : palette.ink,
                            fontFamily: font.bodyBold,
                            fontSize: 16,
                          }}
                        >
                          {index + 1}
                        </Text>
                      </View>

                      <View style={{ flex: 1, gap: 2 }}>
                        <Text
                          numberOfLines={1}
                          style={{
                            color: palette.ink,
                            fontFamily: font.bodyBold,
                            fontSize: 18,
                          }}
                        >
                          {surah.name}
                        </Text>
                        <Text
                          numberOfLines={1}
                          style={{
                            color: palette.mute,
                            fontFamily: font.body,
                            fontSize: 14,
                          }}
                        >
                          {tr(`${surah.verses.length} ayat`, `${surah.verses.length} ayahs`)}
                          {aktif
                            ? tr(
                                ` · sedang dibaca, ayat ${activeAyah}`,
                                ` · now reading, ayah ${activeAyah}`,
                              )
                            : ""}
                        </Text>
                      </View>

                      {selesai ? (
                        <Icon name="check" size={24} color={palette.blue} />
                      ) : null}
                    </InkPressable>
                  </InkShadow>
                );
              })}
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}
