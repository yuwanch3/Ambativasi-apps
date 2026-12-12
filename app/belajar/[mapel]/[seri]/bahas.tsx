import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { ScrollView, Text, View } from "react-native";

import {
  InkButton,
  InkCard,
  InkPressable,
  InkShadow,
  OptionRow,
  ScreenShell,
} from "../../../../components/ink";
import { useInk } from "../../../../src/theme";
import {
  checkAnswer,
  correctAnswerDisplay,
  correctAnswerText,
  loadQuizResult,
  type QuizResult,
} from "../../../../src/utils/quiz";

export default function BahasScreen() {
  const { palette, font, radius } = useInk();
  const router = useRouter();
  const params = useLocalSearchParams<{ i?: string }>();
  const [hasil, setHasil] = useState<QuizResult | null>(null);
  const [indeks, setIndeks] = useState(0);

  useEffect(() => {
    loadQuizResult().then((data) => {
      setHasil(data);
      const awal = Number(params.i);
      if (data && Number.isFinite(awal)) {
        setIndeks(Math.max(0, Math.min(data.soal.length - 1, awal)));
      }
    });
  }, [params.i]);

  if (!hasil) {
    return (
      <ScreenShell header={{ title: "Bahas jawaban", onBack: () => router.back() }}>
        <Text style={{ color: palette.mute, fontFamily: font.body, fontSize: 15 }}>
          Tidak ada hasil sesi untuk dibahas.
        </Text>
      </ScreenShell>
    );
  }

  const soal = hasil.soal[indeks];
  const jawaban = hasil.jawaban[indeks];
  const benar = checkAnswer(soal, jawaban);
  const kunci = correctAnswerText(soal);
  const kunciHuruf = kunci.split(",").map((v) => v.trim());
  const jawabanHuruf = Array.isArray(jawaban) ? jawaban : jawaban ? [jawaban] : [];

  return (
    <ScreenShell
      header={{
        title: "Bahas jawaban",
        subtitle: `${hasil.meta.mapelNama} · ${hasil.meta.seriJudul}`,
        onBack: () => router.back(),
      }}
      contentStyle={{ paddingBottom: 40 }}
    >
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 8, paddingVertical: 4, paddingRight: 8 }}
      >
        {hasil.soal.map((item, index) => {
          const cocok = checkAnswer(item, hasil.jawaban[index]);
          const aktif = index === indeks;
          return (
            <InkShadow key={index} offset={3} radius={radius.md} visible={aktif}>
              <InkPressable
                onPress={() => setIndeks(index)}
                accessibilityLabel={`Soal ${index + 1}`}
                accessibilityState={{ selected: aktif }}
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: radius.md,
                  borderWidth: 2,
                  borderColor: palette.ink,
                  backgroundColor: cocok ? palette.blue : palette.vermilion,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text
                  style={{
                    color: cocok ? palette.white : palette.ink,
                    fontFamily: font.bodyBold,
                    fontSize: 13,
                  }}
                >
                  {index + 1}
                </Text>
              </InkPressable>
            </InkShadow>
          );
        })}
      </ScrollView>

      <InkCard contentStyle={{ padding: 16, gap: 10 }} style={{ marginTop: 12 }}>
        <Text style={{ color: palette.mute, fontFamily: font.bodyBold, fontSize: 12, letterSpacing: 1 }}>
          SOAL {indeks + 1}
        </Text>
        <Text style={{ color: palette.ink, fontFamily: font.display, fontSize: 20, lineHeight: 27 }}>
          {soal.pertanyaan}
        </Text>
      </InkCard>

      <View style={{ gap: 10, marginTop: 14 }}>
        {soal.tipe_soal === "fill_blank" ? (
          <>
            <Text style={{ color: palette.mute, fontFamily: font.bodyBold, fontSize: 12 }}>JAWABANMU</Text>
            <OptionRow letter="A" text={String(jawaban ?? "Belum dijawab")} state={benar ? "correct" : "wrong"} />
            <Text style={{ color: palette.mute, fontFamily: font.bodyBold, fontSize: 12 }}>JAWABAN BENAR</Text>
            <OptionRow letter="B" text={kunci} state="correct" />
          </>
        ) : (
          <>
            <Text style={{ color: palette.mute, fontFamily: font.bodyBold, fontSize: 12 }}>JAWABANMU</Text>
            {jawabanHuruf.length ? (
              jawabanHuruf.map((huruf) => (
                <OptionRow
                  key={huruf}
                  letter={huruf}
                  text={soal.pilihan?.[huruf as keyof typeof soal.pilihan] ?? huruf}
                  state={benar ? "correct" : "wrong"}
                />
              ))
            ) : (
              <Text style={{ color: palette.mute, fontFamily: font.body, fontSize: 14 }}>Belum dijawab</Text>
            )}

            <Text style={{ color: palette.mute, fontFamily: font.bodyBold, fontSize: 12 }}>JAWABAN BENAR</Text>
            {kunciHuruf.map((huruf) => (
              <OptionRow
                key={huruf}
                letter={huruf}
                text={soal.pilihan?.[huruf as keyof typeof soal.pilihan] ?? huruf}
                state="correct"
              />
            ))}
          </>
        )}
      </View>

      <View
        style={{
          marginTop: 14,
          borderWidth: 2,
          borderColor: palette.ink,
          borderRadius: radius.lg,
          backgroundColor: palette.mark,
          padding: 14,
          gap: 4,
        }}
      >
        <Text style={{ color: palette.ink, fontFamily: font.bodyBold, fontSize: 13 }}>Catatan</Text>
        <Text style={{ color: palette.ink, fontFamily: font.body, fontSize: 14, lineHeight: 21 }}>
          Kunci jawaban: {correctAnswerDisplay(soal)}
        </Text>
      </View>

      <View style={{ flexDirection: "row", gap: 10, marginTop: 20 }}>
        <InkButton
          label="Sebelumnya"
          variant="secondary"
          icon="chevron-left"
          style={{ flex: 1 }}
          disabled={indeks === 0}
          onPress={() => setIndeks((nilai) => Math.max(0, nilai - 1))}
        />
        <InkButton
          label="Berikutnya"
          iconRight="chevron-right"
          style={{ flex: 1 }}
          disabled={indeks >= hasil.soal.length - 1}
          onPress={() => setIndeks((nilai) => Math.min(hasil.soal.length - 1, nilai + 1))}
        />
      </View>
    </ScreenShell>
  );
}
