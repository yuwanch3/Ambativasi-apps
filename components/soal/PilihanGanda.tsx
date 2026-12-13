import React from "react";
import { Text, View } from "react-native";

import { OptionRow, type OptionState } from "../ink";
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

/** Pilihan tunggal dan pilihan ganda (jawaban lebih dari satu). */
export function PilihanGanda({ soal, jawaban, onChange, diperiksa }: Props) {
  const { palette, font } = useInk();
  const { tr } = useLanguage();
  const multi = soal.tipe_soal === "multiple_choice";
  const kunci = correctKeys(soal);
  const terpilih = Array.isArray(jawaban) ? jawaban : jawaban ? [jawaban] : [];

  const pilih = (huruf: string) => {
    if (diperiksa) return;
    if (multi) {
      onChange(
        terpilih.includes(huruf) ? terpilih.filter((item) => item !== huruf) : [...terpilih, huruf],
      );
    } else {
      onChange(huruf);
    }
  };

  return (
    <View style={{ gap: 10 }}>
      {multi ? (
        <Text style={{ color: palette.mute, fontFamily: font.body, fontSize: 13 }}>
          {tr("Pilih semua jawaban yang benar.", "Choose all correct answers.")}
        </Text>
      ) : null}
      {soal.pilihan
        ? HURUF.filter((huruf) => soal.pilihan?.[huruf] !== undefined).map((huruf) => {
            const dipilih = terpilih.includes(huruf);
            const benar = kunci.includes(huruf);
            const state: OptionState = !diperiksa
              ? dipilih
                ? "selected"
                : "idle"
              : benar
                ? "correct"
                : dipilih
                  ? "wrong"
                  : "idle";
            return (
              <OptionRow
                key={huruf}
                letter={huruf}
                text={soal.pilihan?.[huruf] ?? ""}
                state={state}
                onPress={() => pilih(huruf)}
                disabled={diperiksa}
              />
            );
          })
        : null}
    </View>
  );
}
