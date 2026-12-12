import { useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Text, View } from "react-native";

import {
  Icon,
  InkButton,
  InkCard,
  InkPressable,
  Mascot,
  RingProgress,
  ScreenShell,
} from "../../../../components/ink";
import { getSeri } from "../../../../src/data/katalog";
import { useProgres } from "../../../../src/hooks/useSession";
import { catatSesi, type CatatSesiResponse } from "../../../../src/services/progressApi";
import { useInk } from "../../../../src/theme";
import {
  checkAnswer,
  loadQuizResult,
  clearQuizResult,
  type QuizResult,
} from "../../../../src/utils/quiz";
import { jumlahLangkah, routeSoal, seriProgres, UJI_BUKA_SKOR } from "../../../../src/utils/learning";

export default function HasilScreen() {
  const { palette, font, radius } = useInk();
  const router = useRouter();
  const { data: progres, refresh } = useProgres();
  const [hasil, setHasil] = useState<QuizResult | null>(null);
  const [tersimpan, setTersimpan] = useState<CatatSesiResponse | null>(null);
  const [galat, setGalat] = useState<string | null>(null);
  const [memuat, setMemuat] = useState(true);
  const dikirim = useRef(false);

  useEffect(() => {
    let aktif = true;
    const jalankan = async () => {
      const data = await loadQuizResult();
      if (!aktif) return;
      setHasil(data);
      setMemuat(false);

      if (!data || dikirim.current) return;
      dikirim.current = true;
      try {
        const balasan = await catatSesi({
          mapel: data.meta.mapel,
          seri: data.meta.seri,
          mode: data.meta.mode,
          benar: data.benar,
          total: data.total,
          subtopik: data.meta.subtopik ?? null,
          client_id: data.clientId,
        });
        if (!aktif) return;
        setTersimpan(balasan);
        refresh();
      } catch (error) {
        if (!aktif) return;
        setGalat(error instanceof Error ? error.message : "Hasil belum tersimpan di server.");
      }
    };
    jalankan();
    return () => {
      aktif = false;
    };
  }, [refresh]);

  if (memuat) {
    return (
      <ScreenShell contentStyle={{ alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator color={palette.vermilion} />
      </ScreenShell>
    );
  }

  if (!hasil) {
    return (
      <ScreenShell header={{ title: "Hasil tidak ditemukan", onBack: () => router.replace("/belajar") }}>
        <Text style={{ color: palette.mute, fontFamily: font.body, fontSize: 15, lineHeight: 22 }}>
          Mulai sesi Latih atau Uji dari jalur pelajaran untuk melihat hasil di sini.
        </Text>
      </ScreenShell>
    );
  }

  const { meta, soal, jawaban, benar, total, skor } = hasil;
  const nomorSeri = getSeri(meta.mapel, meta.seri)?.nomor ?? 0;
  const langkah = jumlahLangkah(seriProgres(progres, meta.mapel, meta.seri));
  const ujiTerbuka = tersimpan?.uji_terbuka ?? (skor >= UJI_BUKA_SKOR && meta.mode === "latih");
  const angka = [
    { nilai: `+${tersimpan?.xp_gained ?? 0}`, label: "XP baru" },
    { nilai: `${tersimpan?.streak ?? 0}`, label: "hari streak" },
    { nilai: `${langkah}/3`, label: "langkah seri" },
  ];

  const keHasil = (nomor: number) =>
    router.push(`/belajar/${meta.mapel}/${meta.seri}/bahas?i=${nomor}`);

  const selesai = async () => {
    await clearQuizResult();
    // Kembali ke daftar seri mapel dengan memangkas riwayat, bukan menumpuk
    // layar baru di atas soal dan hasil.
    router.dismissTo(`/belajar/${meta.mapel}`);
  };

  return (
    <ScreenShell contentStyle={{ paddingBottom: 40 }}>
      <View style={{ alignItems: "center", gap: 12, paddingTop: 12 }}>
        <RingProgress size={172} strokeWidth={14} value={skor} max={100}>
          <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
            <Mascot size={132} />
          </View>
        </RingProgress>
        <Text
          style={{
            color: palette.mute,
            fontFamily: font.bodyBold,
            fontSize: 12,
            letterSpacing: 1.4,
            marginTop: 4,
          }}
        >
          {(meta.mode === "uji" ? "UJI SELESAI" : "LATIHAN SELESAI") +
            (nomorSeri ? ` · SERI ${nomorSeri}` : "")}
        </Text>
        <Text
          style={{
            color: palette.ink,
            fontFamily: font.display,
            fontSize: 30,
            lineHeight: 36,
            textAlign: "center",
          }}
        >
          {benar} dari {total} <Text style={{ backgroundColor: palette.mark }}>benar</Text>
        </Text>
      </View>

      <View style={{ flexDirection: "row", gap: 8, marginTop: 20 }}>
        {angka.map((item, index) => (
          <InkCard
            key={item.label}
            style={{ flex: 1 }}
            contentStyle={{
              padding: 12,
              gap: 2,
              alignItems: "center",
              backgroundColor: index === 0 ? palette.mark : palette.white,
            }}
          >
            <Text style={{ color: palette.ink, fontFamily: font.display, fontSize: 24 }}>
              {item.nilai}
            </Text>
            <Text style={{ color: palette.ink, fontFamily: font.body, fontSize: 12 }}>
              {item.label}
            </Text>
          </InkCard>
        ))}
      </View>

      {galat ? (
        <View
          style={{
            marginTop: 14,
            borderWidth: 2,
            borderColor: palette.ink,
            borderRadius: radius.md,
            backgroundColor: palette.vermilionTint,
            padding: 12,
            gap: 4,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <Icon name="alert-circle" size={16} color={palette.vermilion} />
            <Text style={{ color: palette.ink, fontFamily: font.bodyBold, fontSize: 13 }}>
              Hasil belum tersimpan
            </Text>
          </View>
          <Text style={{ color: palette.ink, fontFamily: font.body, fontSize: 13, lineHeight: 19 }}>
            {galat}
          </Text>
        </View>
      ) : (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginTop: 14 }}>
          {tersimpan ? (
            <>
              <Icon name="check-circle" size={16} color={palette.blue} />
              <Text style={{ color: palette.mute, fontFamily: font.body, fontSize: 13 }}>
                Progres, XP, dan streak sudah tersimpan.
              </Text>
            </>
          ) : (
            <>
              <ActivityIndicator size="small" color={palette.mute} />
              <Text style={{ color: palette.mute, fontFamily: font.body, fontSize: 13 }}>
                Menyimpan hasil…
              </Text>
            </>
          )}
        </View>
      )}

      <View style={{ marginTop: 22 }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 10,
          }}
        >
          <Text style={{ color: palette.ink, fontFamily: font.bodyBold, fontSize: 15 }}>
            Jawabanmu
          </Text>
          <Text style={{ color: palette.mute, fontFamily: font.body, fontSize: 13 }}>
            Ketuk untuk membahas
          </Text>
        </View>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {soal.map((item, index) => {
            const cocok = checkAnswer(item, jawaban[index]);
            return (
              <InkPressable
                key={index}
                onPress={() => keHasil(index)}
                accessibilityLabel={`Soal ${index + 1}: ${cocok ? "benar" : "salah"}, ketuk untuk membahas`}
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
                <Icon
                  name={cocok ? "check" : "x"}
                  size={20}
                  color={cocok ? palette.white : palette.ink}
                />
              </InkPressable>
            );
          })}
        </View>
      </View>

      <View style={{ gap: 10, marginTop: 24 }}>
        {meta.mode === "latih" && ujiTerbuka ? (
          <InkButton
            label="Lanjut ke Uji"
            iconRight="arrow-right"
            onPress={() => router.replace(routeSoal(meta.mapel, meta.seri, "uji"))}
          />
        ) : (
          <InkButton label="Selesai" icon="check" onPress={selesai} />
        )}
        <InkButton
          label="Bahas semua jawaban"
          variant="secondary"
          icon="list"
          onPress={() => keHasil(0)}
        />
      </View>
    </ScreenShell>
  );
}
