import React from "react";
import { View } from "react-native";

import { InkInput } from "../ink";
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
  const nilai = typeof jawaban === "string" ? jawaban : "";

  return (
    <View>
      <InkInput
        label="Jawabanmu"
        value={nilai}
        onChangeText={(teks) => onChange(teks)}
        placeholder="Tulis jawaban di sini"
        editable={!diperiksa}
        autoCapitalize="none"
        error={diperiksa && !benar ? "Jawaban belum tepat. Lihat kunci di bawah." : undefined}
      />
    </View>
  );
}
