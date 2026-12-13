import React from "react";
import { Text, View } from "react-native";

import { Icon, InkPressable } from "../ink";
import { useLanguage } from "../../context/LanguageContext";
import type { SoalAI } from "../../src/service/geminiService";
import { useInk } from "../../src/theme";
import { correctKeys, type QuizAnswer } from "../../src/utils/quiz";

type Props = {
  soal: SoalAI;
  jawaban: QuizAnswer | undefined;
  onChange: (jawaban: QuizAnswer) => void;
  diperiksa: boolean;
};

const HURUF = ["A", "B", "C", "D"] as const;

/**
 * Susun kata. Interaksi dibuat ketuk-pilih (bukan seret) agar tetap nyaman
 * di layar kecil; jawaban yang disimpan tetap huruf pilihan seperti alur lama.
 */
export function SeretKata({ soal, jawaban, onChange, diperiksa }: Props) {
  const { palette, font, radius } = useInk();
  const { tr } = useLanguage();
  const terpilih = typeof jawaban === "string" ? jawaban : "";
  const kunci = correctKeys(soal)[0] ?? "";
  const kataTerpilih = terpilih && soal.pilihan ? soal.pilihan[terpilih as keyof typeof soal.pilihan] : "";

  return (
    <View style={{ gap: 14 }}>
      <View
        style={{
          minHeight: 72,
          borderWidth: 2,
          borderStyle: "dashed",
          borderColor: palette.ink,
          borderRadius: radius.lg,
          backgroundColor: palette.white,
          padding: 12,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {kataTerpilih ? (
          <InkPressable
            onPress={() => {
              if (!diperiksa) onChange("");
            }}
            accessibilityLabel={tr(`Batalkan ${kataTerpilih}`, `Remove ${kataTerpilih}`)}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
              paddingHorizontal: 14,
              paddingVertical: 8,
              borderRadius: radius.md,
              borderWidth: 2,
              borderColor: palette.ink,
              backgroundColor: palette.mark,
            }}
          >
            <Text style={{ color: palette.ink, fontFamily: font.bodyBold, fontSize: 15 }}>
              {kataTerpilih}
            </Text>
            {diperiksa ? null : <Icon name="x" size={16} />}
          </InkPressable>
        ) : (
          <Text style={{ color: palette.mute, fontFamily: font.body, fontSize: 14 }}>
            {tr(
              "Ketuk kata di bawah untuk mengisi kotak.",
              "Tap a word below to fill the box.",
            )}
          </Text>
        )}
      </View>

      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {soal.pilihan
          ? HURUF.filter((huruf) => soal.pilihan?.[huruf] !== undefined).map((huruf) => {
              const dipilih = terpilih === huruf;
              const benar = diperiksa && huruf === kunci;
              const salah = diperiksa && dipilih && huruf !== kunci;
              const bg = benar
                ? palette.blueTint
                : salah
                  ? palette.vermilionTint
                  : dipilih
                    ? palette.mark
                    : palette.white;
              return (
                <InkPressable
                  key={huruf}
                  onPress={() => {
                    if (diperiksa) return;
                    onChange(dipilih ? "" : huruf);
                  }}
                  disabled={diperiksa}
                  accessibilityState={{ selected: dipilih }}
                  accessibilityLabel={soal.pilihan?.[huruf]}
                  style={{
                    minHeight: 44,
                    paddingHorizontal: 14,
                    paddingVertical: 8,
                    borderRadius: radius.md,
                    borderWidth: 2,
                    borderColor: palette.ink,
                    backgroundColor: bg,
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <Text style={{ color: palette.ink, fontFamily: font.bodyBold, fontSize: 14 }}>
                    {soal.pilihan?.[huruf]}
                  </Text>
                  {benar ? (
                    <Icon name="check" size={14} color={palette.blue} />
                  ) : salah ? (
                    <Icon name="x" size={14} color={palette.vermilion} />
                  ) : null}
                </InkPressable>
              );
            })
          : null}
      </View>
    </View>
  );
}
