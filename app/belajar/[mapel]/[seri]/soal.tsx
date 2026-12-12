import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, BackHandler, Text, View } from "react-native";

import {
  Chip,
  Icon,
  InkButton,
  InkDialog,
  InkPressable,
  Mascot,
  ScreenShell,
  SegmentedBar,
} from "../../../../components/ink";
import { IsianKosong } from "../../../../components/soal/IsianKosong";
import { PilihanGanda } from "../../../../components/soal/PilihanGanda";
import { SeretKata } from "../../../../components/soal/SeretKata";
import { getMapel, getSeri } from "../../../../src/data/katalog";
import { getRingkasanMateri } from "../../../../src/data/ringkasanMateri";
import { useProgres } from "../../../../src/hooks/useSession";
import { generateSoalDirectGemini, type SoalAI } from "../../../../src/service/geminiService";
import { useInk } from "../../../../src/theme";
import {
  checkAnswer,
  correctAnswerDisplay,
  countBenar,
  createClientId,
  isArabicText,
  isJapaneseText,
  saveQuizResult,
  typeLabel,
  type QuizAnswer,
  type QuizMode,
} from "../../../../src/utils/quiz";
import { routeSoal, seriProgres, UJI_BUKA_SKOR } from "../../../../src/utils/learning";

function adaJawaban(jawaban: QuizAnswer | undefined): boolean {
  if (jawaban === undefined) return false;
  if (Array.isArray(jawaban)) return jawaban.length > 0;
  return jawaban.trim() !== "";
}

export default function SoalScreen() {
  const { palette, font } = useInk();
  const router = useRouter();
  const params = useLocalSearchParams<{
    mapel?: string;
    seri?: string;
    mode?: string;
    subtopik?: string;
  }>();
  const mapel = getMapel(typeof params.mapel === "string" ? params.mapel : undefined);
  const seri = getSeri(
    typeof params.mapel === "string" ? params.mapel : undefined,
    typeof params.seri === "string" ? params.seri : undefined,
  );
  const mode: QuizMode = params.mode === "uji" ? "uji" : "latih";

  const { data: progres, loading: memuatProgres } = useProgres();
  const [listSoal, setListSoal] = useState<SoalAI[]>([]);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState<string | null>(null);
  const [indeks, setIndeks] = useState(0);
  const [jawaban, setJawaban] = useState<Record<number, QuizAnswer>>({});
  const [diperiksa, setDiperiksa] = useState<Record<number, boolean>>({});
  const [dialogKeluar, setDialogKeluar] = useState(false);
  const clientId = useRef(createClientId()).current;

  const muatSoal = useCallback(async () => {
    if (!seri) return;
    setMemuat(true);
    setGalat(null);
    try {
      const jumlah = mode === "uji" ? 50 : 10;
      const data = await generateSoalDirectGemini(
        seri.sumberData,
        jumlah,
        "Indonesia",
        getRingkasanMateri(seri.sumberData),
      );
      if (!data?.length) throw new Error("Server tidak mengirim soal. Coba lagi.");
      setListSoal(data);
      setIndeks(0);
      setJawaban({});
      setDiperiksa({});
    } catch (error) {
      setGalat(error instanceof Error ? error.message : "Soal gagal dibuat. Coba lagi.");
    } finally {
      setMemuat(false);
    }
  }, [seri, mode]);

  useEffect(() => {
    muatSoal();
  }, [muatSoal]);

  useEffect(() => {
    const handler = BackHandler.addEventListener("hardwareBackPress", () => {
      setDialogKeluar(true);
      return true;
    });
    return () => handler.remove();
  }, []);

  if (!mapel || !seri) {
    return (
      <ScreenShell header={{ title: "Seri tidak ditemukan", onBack: () => router.back() }}>
        <Text style={{ color: palette.mute, fontFamily: font.body, fontSize: 15 }}>
          Kembali dan pilih seri dari jalur pelajaran.
        </Text>
      </ScreenShell>
    );
  }

  const kembali = () => (router.canGoBack() ? router.back() : router.replace(`/belajar/${mapel.id}`));
  const progresSeri = seriProgres(progres, mapel.id, seri.id);
  const terkunci = mode === "uji" && !memuatProgres && progres !== null && !progresSeri.ujiTerbuka;

  if (terkunci) {
    return (
      <ScreenShell header={{ title: "Uji masih terkunci", onBack: kembali }}>
        <View style={{ alignItems: "center", gap: 16, paddingVertical: 24 }}>
          <Mascot size={80} />
          <Text
            style={{
              color: palette.ink,
              fontFamily: font.display,
              fontSize: 22,
              lineHeight: 28,
              textAlign: "center",
            }}
          >
            Capai skor Latih minimal {UJI_BUKA_SKOR}% dulu
          </Text>
          <Text
            style={{
              color: palette.mute,
              fontFamily: font.body,
              fontSize: 15,
              lineHeight: 22,
              textAlign: "center",
            }}
          >
            Uji terbuka otomatis setelah skor Latih terbaikmu pada seri ini mencapai {UJI_BUKA_SKOR}%.
          </Text>
          <InkButton
            label="Latih seri ini"
            iconRight="arrow-right"
            onPress={() => router.replace(routeSoal(mapel.id, seri.id, "latih"))}
          />
        </View>
      </ScreenShell>
    );
  }

  if (memuat) {
    return (
      <ScreenShell header={{ title: mode === "uji" ? "Uji" : "Latih", subtitle: seri.judulId, onBack: kembali }}>
        <View style={{ alignItems: "center", gap: 16, paddingVertical: 48 }}>
          <Mascot size={80} />
          <ActivityIndicator color={palette.vermilion} />
          <Text
            style={{
              color: palette.mute,
              fontFamily: font.body,
              fontSize: 15,
              textAlign: "center",
            }}
          >
            Amba sedang menyiapkan {mode === "uji" ? 50 : 10} soal dari materi ini…
          </Text>
        </View>
      </ScreenShell>
    );
  }

  if (galat || !listSoal.length) {
    return (
      <ScreenShell header={{ title: "Soal gagal dibuat", onBack: kembali }}>
        <View style={{ alignItems: "center", gap: 16, paddingVertical: 32 }}>
          <Icon name="alert-circle" size={40} color={palette.vermilion} />
          <Text
            style={{
              color: palette.ink,
              fontFamily: font.body,
              fontSize: 15,
              lineHeight: 22,
              textAlign: "center",
            }}
          >
            {galat ?? "Soal tidak tersedia."}
          </Text>
          <InkButton label="Coba lagi" icon="refresh-cw" onPress={muatSoal} />
          <InkButton label="Kembali" variant="ghost" onPress={kembali} />
        </View>
      </ScreenShell>
    );
  }

  const soal = listSoal[indeks];
  const sudahDiperiksa = Boolean(diperiksa[indeks]);
  const jawabanSekarang = jawaban[indeks];
  const benarSekarang = checkAnswer(soal, jawabanSekarang);
  const arab = isArabicText(soal.pertanyaan);
  const jepang = isJapaneseText(soal.pertanyaan);

  const ubahJawaban = (nilai: QuizAnswer) => {
    setJawaban((lama) => ({ ...lama, [indeks]: nilai }));
  };

  const periksa = () => setDiperiksa((lama) => ({ ...lama, [indeks]: true }));

  const selesai = async () => {
    const benar = countBenar(listSoal, jawaban);
    const total = listSoal.length;
    await saveQuizResult({
      clientId,
      meta: {
        mapel: mapel.id,
        seri: seri.id,
        mapelNama: mapel.namaId,
        seriJudul: seri.judulId,
        mode,
        subtopik:
          (typeof params.subtopik === "string" ? params.subtopik : undefined) ?? seri.subId,
        sumberData: seri.sumberData,
        ringkasan: getRingkasanMateri(seri.sumberData),
        fokusId: `${mapel.id}.${seri.id}.${seri.bagian[0]?.id ?? ""}`,
      },
      soal: listSoal,
      jawaban,
      benar,
      total,
      skor: total ? Math.round((benar / total) * 100) : 0,
      dibuatAt: new Date().toISOString(),
    });
    router.replace(`/belajar/${mapel.id}/${seri.id}/hasil`);
  };

  const lanjut = () => {
    if (indeks >= listSoal.length - 1) {
      selesai();
      return;
    }
    setIndeks((nilai) => nilai + 1);
  };

  const totalSegmen = Math.min(listSoal.length, 10);
  const segmenAktif = Math.min(totalSegmen - 1, Math.floor((indeks / listSoal.length) * totalSegmen));

  return (
    <ScreenShell contentStyle={{ paddingBottom: 40 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <InkPressable
          onPress={() => setDialogKeluar(true)}
          accessibilityLabel="Tutup sesi"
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
        <View style={{ flex: 1 }}>
          <SegmentedBar total={totalSegmen} current={segmenAktif} />
        </View>
        <Text style={{ color: palette.ink, fontFamily: font.bodyBold, fontSize: 14 }}>
          {indeks + 1}/{listSoal.length}
        </Text>
      </View>

      <View style={{ flexDirection: "row", alignItems: "center", marginTop: 16, marginBottom: 14 }}>
        <Chip label={`${typeLabel(soal.tipe_soal, "id")} · Seri ${seri.nomor}`} selected />
      </View>

      <Text
        style={
          arab
            ? {
                color: palette.ink,
                fontFamily: font.arab,
                fontSize: 26,
                lineHeight: 42,
                textAlign: "right",
                writingDirection: "rtl",
              }
            : jepang
              ? { color: palette.ink, fontFamily: font.jp, fontSize: 20, lineHeight: 31 }
              : { color: palette.ink, fontFamily: font.display, fontSize: 26, lineHeight: 33 }
        }
      >
        {soal.pertanyaan}
      </Text>

      <View style={{ marginTop: 22 }}>
        {soal.tipe_soal === "fill_blank" ? (
          <IsianKosong
            soal={soal}
            jawaban={jawabanSekarang}
            onChange={ubahJawaban}
            diperiksa={sudahDiperiksa}
            benar={benarSekarang}
          />
        ) : soal.tipe_soal === "drag_drop" ? (
          <SeretKata
            soal={soal}
            jawaban={jawabanSekarang}
            onChange={ubahJawaban}
            diperiksa={sudahDiperiksa}
          />
        ) : (
          <PilihanGanda
            soal={soal}
            jawaban={jawabanSekarang}
            onChange={ubahJawaban}
            diperiksa={sudahDiperiksa}
          />
        )}
      </View>

      {sudahDiperiksa ? (
        <View
          style={{
            marginTop: 16,
            borderWidth: 2,
            borderColor: palette.ink,
            borderRadius: 16,
            backgroundColor: benarSekarang ? palette.blueTint : palette.vermilionTint,
            padding: 14,
            gap: 6,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Icon
              name={benarSekarang ? "check-circle" : "x-circle"}
              size={20}
              color={benarSekarang ? palette.blue : palette.vermilion}
            />
            <Text style={{ color: palette.ink, fontFamily: font.bodyBold, fontSize: 15 }}>
              {benarSekarang ? "Benar!" : "Belum tepat"}
            </Text>
          </View>
          {benarSekarang ? null : (
            <Text style={{ color: palette.ink, fontFamily: font.body, fontSize: 14, lineHeight: 21 }}>
              Jawaban benar: {correctAnswerDisplay(soal)}
            </Text>
          )}
        </View>
      ) : null}

      <View style={{ marginTop: 18 }}>
        {sudahDiperiksa ? (
          <InkButton
            label={indeks >= listSoal.length - 1 ? "Lihat hasil" : "Lanjut"}
            iconRight="arrow-right"
            onPress={lanjut}
          />
        ) : (
          <InkButton
            label="Periksa"
            icon="check"
            disabled={!adaJawaban(jawabanSekarang)}
            onPress={periksa}
          />
        )}
      </View>

      <InkDialog
        visible={dialogKeluar}
        title="Keluar dari sesi?"
        message="Jawabanmu belum disimpan. Kamu bisa memulai sesi baru kapan saja."
        confirmLabel="Keluar"
        onConfirm={() => {
          setDialogKeluar(false);
          kembali();
        }}
        onCancel={() => setDialogKeluar(false)}
      />
    </ScreenShell>
  );
}
