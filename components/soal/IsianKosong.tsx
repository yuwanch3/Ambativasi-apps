import React from "react";
import { View } from "react-native";

import { InkInput } from "../ink";
import { useLanguage } from "../../context/LanguageContext";
import type { SoalAI } from "../../src/service/geminiService";
import type { QuizAnswer } from "../../src/utils/quiz";

type Props = {
  soal: SoalAI;
  jawaban: QuizAnswer | undefined;
  onChange: (jawaban: QuizAnswer) => void;
  diperiksa: boolean;
  benar: boolean;
};

/** Isian kosong: jawaban diketik, dinilai toleran harakat dan huruf besar/kecil. */
export function IsianKosong({ jawaban, onChange, diperiksa, benar }: Props) {
  const { tr } = useLanguage();
  const nilai = typeof jawaban === "string" ? jawaban : "";

  return (
    <View>
      <InkInput
        label={tr("Jawabanmu", "Your answer")}
        value={nilai}
        onChangeText={(teks) => onChange(teks)}
        placeholder={tr("Tulis jawaban di sini", "Type your answer here")}
        editable={!diperiksa}
        autoCapitalize="none"
        error={
          diperiksa && !benar
            ? tr("Jawaban belum tepat. Lihat kunci di bawah.", "Not correct yet. See the key below.")
            : undefined
        }
      />
    </View>
  );
}
