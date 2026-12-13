import { useAudioPlayer } from "expo-audio";
import { useRouter } from "expo-router";
import {
  ExpoSpeechRecognitionModule,
  useSpeechRecognitionEvent,
} from "expo-speech-recognition";
import React, { useRef, useState } from "react";
import { ActivityIndicator, ScrollView, Text, View } from "react-native";

import {
  Icon,
  InkDialog,
  InkPressable,
  InkShadow,
  ScreenShell,
  SegmentedBar,
} from "../../components/ink";
import { SurahSheet } from "../../components/tilawah/SurahSheet";
import { useLanguage } from "../../context/LanguageContext";
import { JUZ_AMMA_PART_1, type SurahOption } from "../../src/data/tilawah/juzAmmaPart1";
import { JUZ_AMMA_PART_2 } from "../../src/data/tilawah/juzAmmaPart2";
import { catatTilawah } from "../../src/services/progressApi";
import { useInk } from "../../src/theme";
import {
  getInitialWordStatuses,
  getVerseProgress,
  mergeArabicPrefixWords,
  mergeTranscriptParts,
  type VerseProgress,
  type WordStatus,
} from "../../src/utils/tilawah";

const SURAH_OPTIONS: SurahOption[] = [...JUZ_AMMA_PART_1, ...JUZ_AMMA_PART_2];

type Dialog = { title: string; message: string; selesai?: boolean };

export default function TilawahScreen() {
  const { palette, font, radius } = useInk();
  const { tr } = useLanguage();
  const router = useRouter();

  const [surahIndex, setSurahIndex] = useState(0);
  const [ayahIndex, setAyahIndex] = useState(0);
  const [savedAyah, setSavedAyah] = useState<Record<number, number>>({});
  const [completedSurah, setCompletedSurah] = useState<number[]>([]);
  const [sheetVisible, setSheetVisible] = useState(false);
  const [isRecognizing, setIsRecognizing] = useState(false);
  const [isPreparing, setIsPreparing] = useState(false);
  const [isVerseTransitioning, setIsVerseTransitioning] = useState(false);
  const [semuaSelesai, setSemuaSelesai] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [wordStatuses, setWordStatuses] = useState<WordStatus[]>(
    SURAH_OPTIONS[0]?.verses[0]?.text
      ? getInitialWordStatuses(SURAH_OPTIONS[0].verses[0].text)
      : [],
  );
  const [dialog, setDialog] = useState<Dialog | null>(null);

  const activeSurah = SURAH_OPTIONS[surahIndex] ?? SURAH_OPTIONS[0];
  const activeVerse = activeSurah.verses[ayahIndex] ?? activeSurah.verses[0];
  const previousVerse = ayahIndex > 0 ? activeSurah.verses[ayahIndex - 1] : null;
  const nextVerse =
    ayahIndex < activeSurah.verses.length - 1 ? activeSurah.verses[ayahIndex + 1] : null;

  const buttonSoundPlayer = useAudioPlayer(require("../../assets/sounds/button.mp3"));
  const successSoundPlayer = useAudioPlayer(require("../../assets/sounds/success.mp3"));
  const errorSoundPlayer = useAudioPlayer(require("../../assets/sounds/error.mp3"));

  const stopRequestedRef = useRef(false);
  const ayahAcceptedRef = useRef(false);
  const finalizedTranscriptRef = useRef("");
  const latestTranscriptRef = useRef("");
  const autoReadingSessionRef = useRef(false);
  const isAutoAdvancingRef = useRef(false);
  const latestProgressRef = useRef<VerseProgress | null>(null);
  const sessionStatsRef = useRef<{
    correct: number;
    total: number;
    countedAyahs: Set<string>;
  }>({ correct: 0, total: 0, countedAyahs: new Set() });
  const isSubmittingRef = useRef(false);

  const playButtonSound = () => {
    buttonSoundPlayer.seekTo(0);
    buttonSoundPlayer.play();
  };
  const playSuccessSound = () => {
    successSoundPlayer.seekTo(0);
    successSoundPlayer.play();
  };
  const playErrorSound = () => {
    errorSoundPlayer.seekTo(0);
    errorSoundPlayer.play();
  };

  const addAyahWords = (ayahKey: string, statuses: WordStatus[]) => {
    if (sessionStatsRef.current.countedAyahs.has(ayahKey)) return;
    const total = statuses.length;
    const correct = statuses.filter((status) => status === "correct").length;
    sessionStatsRef.current.correct += correct;
    sessionStatsRef.current.total += total;
    sessionStatsRef.current.countedAyahs.add(ayahKey);
  };

  const resetSessionStats = () => {
    sessionStatsRef.current = { correct: 0, total: 0, countedAyahs: new Set() };
  };

  /** Satu sesi Tilawah = satu aktivitas harian + XP sesuai kata benar. */
  const submitSession = async () => {
    if (isSubmittingRef.current || sessionStatsRef.current.total === 0) return;
    isSubmittingRef.current = true;
    try {
      await catatTilawah({
        surah: activeSurah.name,
        ayat: activeVerse.ayah,
        benar: sessionStatsRef.current.correct,
        total: sessionStatsRef.current.total,
      });
      resetSessionStats();
    } catch (error) {
      console.log("Gagal mengirim sesi tilawah", error);
    } finally {
      isSubmittingRef.current = false;
    }
  };

  const resetCurrentAyah = (verseText: string) => {
    finalizedTranscriptRef.current = "";
    latestTranscriptRef.current = "";
    latestProgressRef.current = null;
    stopRequestedRef.current = false;
    ayahAcceptedRef.current = false;

    setIsVerseTransitioning(false);
    setWordStatuses(getInitialWordStatuses(verseText));
  };

  const startRecognitionForVerse = async (
    targetSurahIndex: number,
    targetAyahIndex: number,
    shouldResetAyah: boolean,
  ) => {
    const targetSurah = SURAH_OPTIONS[targetSurahIndex];
    const targetVerse = targetSurah.verses[targetAyahIndex];

    try {
      setIsPreparing(true);

      if (shouldResetAyah) {
        resetCurrentAyah(targetVerse.text);
      }

      if (!ExpoSpeechRecognitionModule.isRecognitionAvailable()) {
        throw new Error(
          tr(
            "Layanan pengenalan suara tidak tersedia di perangkat ini.",
            "Speech recognition is not available on this device.",
          ),
        );
      }

      const permission = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
      if (!permission.granted) {
        autoReadingSessionRef.current = false;
        setIsPreparing(false);
        setStatusMessage(tr("Izin mikrofon ditolak.", "Microphone permission denied."));
        setDialog({
          title: tr("Izin mikrofon", "Microphone permission"),
          message: tr(
            "Aplikasi butuh izin mikrofon untuk mendengarkan bacaanmu. Aktifkan izin di pengaturan perangkat.",
            "The app needs microphone permission to listen to your recitation. Enable the permission in your device settings.",
          ),
        });
        return;
      }

      setStatusMessage(tr(`Mendengarkan ayat ${targetVerse.ayah}...`, `Listening to ayah ${targetVerse.ayah}...`));

      ExpoSpeechRecognitionModule.start({
        lang: "ar-SA",
        interimResults: true,
        continuous: true,
        maxAlternatives: 1,
        contextualStrings: targetSurah.verses.map((verse) =>
          verse ? verse.text : "",
        ),
      });
    } catch (error) {
      autoReadingSessionRef.current = false;
      setIsPreparing(false);
      setIsRecognizing(false);
      const message =
        error instanceof Error
          ? error.message
          : tr("Pengenalan suara gagal dimulai.", "Speech recognition failed to start.");
      setStatusMessage(message);
      setDialog({ title: tr("Mikrofon gagal", "Microphone error"), message });
    }
  };

  const completeCurrentAyahAutomatically = () => {
    if (isAutoAdvancingRef.current || ayahAcceptedRef.current) return;

    isAutoAdvancingRef.current = true;
    ayahAcceptedRef.current = true;
    stopRequestedRef.current = true;

    const kataBenar = mergeArabicPrefixWords(activeVerse.text, false).map(
      () => "correct" as WordStatus,
    );

    const savedNext = ayahIndex + 1 < activeSurah.verses.length ? ayahIndex + 1 : 0;
    setSavedAyah((current) => ({ ...current, [activeSurah.number]: savedNext }));

    setWordStatuses(kataBenar);
    addAyahWords(`${activeSurah.number}-${activeVerse.ayah}`, kataBenar);
    setStatusMessage(tr(`Ayat ${activeVerse.ayah} benar.`, `Ayah ${activeVerse.ayah} is correct.`));
    setIsVerseTransitioning(true);

    // Hentikan mikrofon agar suara notifikasi tidak ikut dikenali.
    ExpoSpeechRecognitionModule.stop();
    setTimeout(() => playSuccessSound(), 150);

    const isLastAyah = ayahIndex === activeSurah.verses.length - 1;
    const isLastSurah = surahIndex === SURAH_OPTIONS.length - 1;

    if (isLastAyah && isLastSurah) {
      setTimeout(() => {
        autoReadingSessionRef.current = false;
        isAutoAdvancingRef.current = false;
        setIsRecognizing(false);
        setIsPreparing(false);
        setIsVerseTransitioning(false);
        setSemuaSelesai(true);
        setStatusMessage(
          tr("Semua surah sudah selesai dibaca.", "All surahs have been completed."),
        );
        void submitSession();
        setDialog({
          title: tr("Juz Amma selesai", "Juz Amma complete"),
          message: tr(
            "MasyaAllah, semua surah sudah kamu baca. Terus jaga tilawahmu, ya.",
            "MasyaAllah, you have read every surah. Keep up your recitation.",
          ),
          selesai: true,
        });
      }, 900);
      return;
    }

    let nextSurahIndex = surahIndex;
    let nextAyahIndex = ayahIndex + 1;

    if (isLastAyah) {
      nextSurahIndex = surahIndex + 1;
      nextAyahIndex = 0;
      setCompletedSurah((current) =>
        current.includes(surahIndex) ? current : [...current, surahIndex],
      );
    }

    const nextSurah = SURAH_OPTIONS[nextSurahIndex];
    const nextVerse = nextSurah.verses[nextAyahIndex];

    setTimeout(() => {
      setIsPreparing(true);
      setSurahIndex(nextSurahIndex);
      setAyahIndex(nextAyahIndex);
      setSavedAyah((current) => ({ ...current, [nextSurah.number]: nextAyahIndex }));
      resetCurrentAyah(nextVerse.text);
      setStatusMessage(
        tr(`${nextSurah.name}, ayat ${nextVerse.ayah}.`, `${nextSurah.name}, ayah ${nextVerse.ayah}.`),
      );
      isAutoAdvancingRef.current = false;

      if (autoReadingSessionRef.current) {
        setTimeout(() => {
          void startRecognitionForVerse(nextSurahIndex, nextAyahIndex, false);
        }, 350);
      } else {
        setIsPreparing(false);
      }
    }, 850);
  };

  useSpeechRecognitionEvent("start", () => {
    setIsPreparing(false);
    setIsRecognizing(true);
    stopRequestedRef.current = false;
    setStatusMessage(tr(`Mendengarkan ayat ${activeVerse.ayah}...`, `Listening to ayah ${activeVerse.ayah}...`));
  });

  useSpeechRecognitionEvent("result", (event: any) => {
    if (stopRequestedRef.current || ayahAcceptedRef.current) return;

    const transcript = event.results[0]?.transcript?.trim() ?? "";
    if (!transcript) return;

    const combined = mergeTranscriptParts(finalizedTranscriptRef.current, transcript);
    latestTranscriptRef.current = combined;

    const progress = getVerseProgress(combined, activeVerse.text);
    latestProgressRef.current = progress;
    setWordStatuses(progress.statuses);

    if (event.isFinal) {
      finalizedTranscriptRef.current = combined;
    }

    if (progress.isComplete) {
      if (event.isFinal) completeCurrentAyahAutomatically();
      return;
    }

    if (progress.hasWrong) {
      setStatusMessage(
        tr(
          `Ada kata yang belum pas di ayat ${activeVerse.ayah}.`,
          `There is a word that does not match in ayah ${activeVerse.ayah}.`,
        ),
      );
      return;
    }

    if (progress.matchedWords > 0) {
      setStatusMessage(
        tr(
          `Lanjutkan membaca ayat ${activeVerse.ayah}...`,
          `Keep reciting ayah ${activeVerse.ayah}...`,
        ),
      );
      return;
    }

    setStatusMessage(tr("Mendengarkan...", "Listening..."));
  });

  useSpeechRecognitionEvent("nomatch", () => {
    if (stopRequestedRef.current || ayahAcceptedRef.current) return;
    setStatusMessage(
      tr("Belum terdengar. Coba baca lebih jelas.", "Not heard yet. Try reciting more clearly."),
    );
  });

  useSpeechRecognitionEvent("error", (event: any) => {
    if (event.error === "aborted" || stopRequestedRef.current || ayahAcceptedRef.current) {
      return;
    }
    autoReadingSessionRef.current = false;
    isAutoAdvancingRef.current = false;
    setIsPreparing(false);
    setIsRecognizing(false);
    setStatusMessage(
      tr(`Pengenalan suara gagal: ${event.message}`, `Speech recognition failed: ${event.message}`),
    );
  });

  useSpeechRecognitionEvent("end", () => {
    setIsPreparing(false);
    setIsRecognizing(false);
    if (latestProgressRef.current?.isComplete && !ayahAcceptedRef.current) {
      completeCurrentAyahAutomatically();
    }
  });

  const stopRecognition = async () => {
    autoReadingSessionRef.current = false;
    if (!isRecognizing && !isPreparing) return;

    stopRequestedRef.current = true;

    const checkedProgress = latestTranscriptRef.current
      ? getVerseProgress(latestTranscriptRef.current, activeVerse.text)
      : latestProgressRef.current;

    ExpoSpeechRecognitionModule.stop();
    playButtonSound();

    await new Promise<void>((resolve) => {
      setTimeout(resolve, 150);
    });

    if (checkedProgress) {
      setWordStatuses(checkedProgress.statuses);
      addAyahWords(`${activeSurah.number}-${activeVerse.ayah}`, checkedProgress.statuses);
    }
    void submitSession();

    if (!checkedProgress) {
      setStatusMessage(
        tr(`Ayat ${activeVerse.ayah} belum terbaca.`, `Ayah ${activeVerse.ayah} has not been read yet.`),
      );
      playErrorSound();
      setDialog({
        title: tr("Belum terbaca", "Not read yet"),
        message: tr(
          `Ayat ${activeVerse.ayah} belum terbaca. Coba rekam lagi dan baca dengan jelas.`,
          `Ayah ${activeVerse.ayah} has not been read yet. Record again and recite clearly.`,
        ),
      });
      return;
    }

    const semuaKataBenar =
      checkedProgress.statuses.length > 0 &&
      checkedProgress.statuses.every((status) => status === "correct");

    if (checkedProgress.isComplete || semuaKataBenar) {
      ayahAcceptedRef.current = true;
      setWordStatuses(
        mergeArabicPrefixWords(activeVerse.text, false).map(() => "correct"),
      );
      setStatusMessage(
        tr(`Ayat ${activeVerse.ayah} sudah benar.`, `Ayah ${activeVerse.ayah} is correct.`),
      );
      playSuccessSound();
      return;
    }

    if (checkedProgress.hasWrong) {
      setStatusMessage(
        tr(
          `Ada kata yang belum pas di ayat ${activeVerse.ayah}.`,
          `There is a word that does not match in ayah ${activeVerse.ayah}.`,
        ),
      );
      playErrorSound();
      setDialog({
        title: tr("Perlu diulang", "Try again"),
        message: tr(
          "Ada kata yang belum pas. Ulangi pelan-pelan, lalu tekan mikrofon lagi.",
          "A word does not match yet. Repeat it slowly, then tap the microphone again.",
        ),
      });
      return;
    }

    setStatusMessage(
      tr(`Ayat ${activeVerse.ayah} belum selesai.`, `Ayah ${activeVerse.ayah} is not finished.`),
    );
    playErrorSound();
    setDialog({
      title: tr("Belum selesai", "Not finished"),
      message: tr(
        `Ayat ${activeVerse.ayah} belum selesai dibaca. Coba lanjutkan sampai akhir ayat.`,
        `Ayah ${activeVerse.ayah} has not been fully read. Continue until the end of the ayah.`,
      ),
    });
  };

  const handleRecordButtonPress = () => {
    if (isRecognizing || isPreparing) {
      autoReadingSessionRef.current = false;
      isAutoAdvancingRef.current = false;
      void stopRecognition();
      return;
    }

    playButtonSound();
    autoReadingSessionRef.current = true;
    setSemuaSelesai(false);
    void startRecognitionForVerse(surahIndex, ayahIndex, true);
  };

  const selectSurah = (index: number) => {
    if (isRecognizing || isPreparing || isVerseTransitioning) return;

    playButtonSound();
    const selected = SURAH_OPTIONS[index];
    const savedIndex =
      index === surahIndex ? ayahIndex : savedAyah[selected.number] ?? 0;
    const verse = selected.verses[savedIndex] ?? selected.verses[0];

    setSurahIndex(index);
    setAyahIndex(savedIndex);
    resetCurrentAyah(verse.text);
    setSemuaSelesai(false);
    setSheetVisible(false);
    setStatusMessage(
      savedIndex > 0
        ? tr(
            `${selected.name}, lanjut ayat ${verse.ayah}.`,
            `${selected.name}, resuming at ayah ${verse.ayah}.`,
          )
        : tr(`${selected.name}, ayat ${verse.ayah}.`, `${selected.name}, ayah ${verse.ayah}.`),
    );
  };

  const lewatiAyah = () => {
    if (isRecognizing || isPreparing || isVerseTransitioning) return;

    playButtonSound();
    if (ayahIndex + 1 < activeSurah.verses.length) {
      const nextIndex = ayahIndex + 1;
      const verse = activeSurah.verses[nextIndex];
      setAyahIndex(nextIndex);
      setSavedAyah((current) => ({ ...current, [activeSurah.number]: nextIndex }));
      resetCurrentAyah(verse.text);
      setStatusMessage(
        tr(`${activeSurah.name}, ayat ${verse.ayah}.`, `${activeSurah.name}, ayah ${verse.ayah}.`),
      );
      return;
    }

    if (surahIndex + 1 < SURAH_OPTIONS.length) {
      const nextSurah = SURAH_OPTIONS[surahIndex + 1];
      setSurahIndex(surahIndex + 1);
      setAyahIndex(0);
      resetCurrentAyah(nextSurah.verses[0].text);
      setStatusMessage(
        tr(
          `${nextSurah.name}, ayat ${nextSurah.verses[0].ayah}.`,
          `${nextSurah.name}, ayah ${nextSurah.verses[0].ayah}.`,
        ),
      );
      return;
    }

    setDialog({
      title: tr("Surah terakhir", "Last surah"),
      message: tr(
        "Ini ayat terakhir Juz Amma. Pilih surah lain untuk mengulang.",
        "This is the last ayah of Juz Amma. Pick another surah to repeat.",
      ),
    });
  };

  const kembali = () =>
    router.canGoBack() ? router.back() : router.replace("/(tabs)/belajar");

  const kataAktif = mergeArabicPrefixWords(activeVerse.text, false);
  const wrongIndex = wordStatuses.findIndex((status) => status === "wrong");

  let hint =
    statusMessage ||
    tr(
      "Tekan mikrofon lalu baca ayat ini dengan jelas.",
      "Tap the microphone, then recite this ayah clearly.",
    );
  if (wrongIndex >= 0) {
    hint = tr(
      `Kata ke-${wrongIndex + 1} belum pas. Ulangi pelan-pelan.`,
      `Word ${wrongIndex + 1} does not match yet. Repeat it slowly.`,
    );
  } else if (semuaSelesai) {
    hint = tr(
      "Semua surah sudah selesai dibaca. Pilih surah untuk mengulang.",
      "All surahs have been completed. Pick a surah to repeat.",
    );
  }

  const labelMikrofon = isVerseTransitioning
    ? tr("Ayat benar", "Ayah correct")
    : isPreparing
      ? tr("Menyiapkan mikrofon...", "Preparing microphone...")
      : isRecognizing
        ? tr("Mendengarkan...", "Listening...")
        : semuaSelesai
          ? tr("Selesai", "Done")
          : tr("Ketuk untuk membaca", "Tap to recite");

  return (
    <ScreenShell
      scroll={false}
      edges={["top", "bottom"]}
      contentStyle={{ paddingBottom: 0 }}
    >
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: 16 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <InkShadow offset={2} radius={radius.pill}>
            <InkPressable
              onPress={kembali}
              accessibilityLabel={tr("Tutup Tilawah", "Close Tilawah")}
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
          </InkShadow>

          <View style={{ flex: 1 }}>
            <Text
              numberOfLines={1}
              style={{
                color: palette.ink,
                fontFamily: font.display,
                fontSize: 30,
                lineHeight: 35,
              }}
            >
              {activeSurah.name}
            </Text>
            <Text
              style={{
                color: palette.mute,
                fontFamily: font.body,
                fontSize: 14,
                marginTop: 1,
              }}
            >
              {tr(
                `Juz Amma · ayat ${activeVerse.ayah} dari ${activeSurah.verses.length}`,
                `Juz Amma · ayah ${activeVerse.ayah} of ${activeSurah.verses.length}`,
              )}
            </Text>
          </View>

          <InkShadow offset={2} radius={radius.lg}>
            <InkPressable
              onPress={() => {
                playButtonSound();
                setSheetVisible(true);
              }}
              disabled={isRecognizing || isPreparing || isVerseTransitioning}
              accessibilityLabel={tr("Pilih surah", "Choose surah")}
              pressedStyle={{ transform: [{ translateX: 2 }, { translateY: 2 }] }}
              style={{
                minHeight: 48,
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                paddingHorizontal: 14,
                borderWidth: 2,
                borderColor: palette.ink,
                borderRadius: radius.lg,
                backgroundColor: palette.white,
              }}
            >
              <Text style={{ color: palette.ink, fontFamily: font.bodyBold, fontSize: 16 }}>
                {tr("Surah", "Surah")}
              </Text>
              <Icon name="chevron-down" size={18} />
            </InkPressable>
          </InkShadow>
        </View>

        <SegmentedBar
          total={activeSurah.verses.length}
          current={ayahIndex}
          height={18}
          style={{ marginTop: 18 }}
        />

        {previousVerse ? (
          <Text
            style={{
              marginTop: 24,
              marginBottom: 14,
              color: palette.mute,
              fontFamily: "AmiriQuran",
              fontSize: 22,
              lineHeight: 42,
              textAlign: "center",
              writingDirection: "rtl",
            }}
          >
            {previousVerse.text}
          </Text>
        ) : (
          <View style={{ height: 20 }} />
        )}

        <InkShadow offset={4} radius={radius.xl}>
          <View
            style={{
              borderWidth: 2,
              borderColor: palette.ink,
              borderRadius: radius.xl,
              backgroundColor: palette.white,
              padding: 16,
              gap: 16,
            }}
          >
            <View
              style={{
                flexDirection: "row-reverse",
                flexWrap: "wrap",
                justifyContent: "center",
                alignItems: "flex-start",
                columnGap: 10,
                rowGap: 16,
                paddingVertical: 4,
              }}
            >
              {kataAktif.map((kata, index) => (
                <KataArab
                  key={`${kata}-${index}`}
                  teks={kata}
                  status={wordStatuses[index] ?? "idle"}
                />
              ))}
            </View>

            <View
              style={{
                flexDirection: "row",
                alignItems: "flex-start",
                gap: 10,
                padding: 14,
                borderWidth: 2,
                borderColor: palette.ink,
                borderRadius: radius.md,
                backgroundColor: palette.mark,
              }}
            >
              <Icon name="alert-circle" size={22} />
              <Text
                style={{
                  flex: 1,
                  color: palette.ink,
                  fontFamily: font.bodyBold,
                  fontSize: 16,
                  lineHeight: 23,
                }}
              >
                {hint}
              </Text>
            </View>
          </View>
        </InkShadow>

        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "center",
            gap: 16,
            marginTop: 18,
          }}
        >
          <Legenda warna={palette.blue} label={tr("Benar", "Correct")} />
          <Legenda warna={palette.vermilion} label={tr("Perlu diulang", "Try again")} />
          <Legenda label={tr("Belum dibaca", "Not read yet")} />
        </View>

        {nextVerse ? (
          <Text
            style={{
              marginTop: 22,
              color: palette.mute,
              fontFamily: "AmiriQuran",
              fontSize: 22,
              lineHeight: 42,
              textAlign: "center",
              writingDirection: "rtl",
            }}
          >
            {nextVerse.text}
          </Text>
        ) : null}
      </ScrollView>

      <View style={{ alignItems: "center", paddingTop: 8 }}>
        <View
          style={{
            width: 104,
            height: 104,
            borderRadius: 52,
            borderWidth: 2,
            borderStyle: "dashed",
            borderColor: isRecognizing ? palette.vermilion : palette.mute,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <InkShadow offset={4} radius={40}>
            <InkPressable
              onPress={handleRecordButtonPress}
              disabled={semuaSelesai}
              accessibilityLabel={
                isRecognizing
                  ? tr("Berhenti mendengarkan", "Stop listening")
                  : tr("Mulai membaca dengan mikrofon", "Start reciting with the microphone")
              }
              pressedStyle={{ transform: [{ translateX: 4 }, { translateY: 4 }] }}
              style={{
                width: 80,
                height: 80,
                borderRadius: 40,
                borderWidth: 2,
                borderColor: palette.ink,
                backgroundColor: palette.vermilion,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {isPreparing && !isRecognizing ? (
                <ActivityIndicator color={palette.ink} />
              ) : (
                <Icon name="mic" size={34} />
              )}
            </InkPressable>
          </InkShadow>
        </View>

        <Text
          style={{
            marginTop: 12,
            color: palette.ink,
            fontFamily: font.bodyBold,
            fontSize: 17,
          }}
        >
          {labelMikrofon}
        </Text>

        <InkPressable
          onPress={lewatiAyah}
          disabled={isRecognizing || isPreparing || isVerseTransitioning}
          accessibilityLabel={tr("Lewati ayat", "Skip ayah")}
          style={{ minHeight: 44, justifyContent: "center", paddingHorizontal: 12 }}
        >
          <Text
            style={{
              color: palette.ink,
              fontFamily: font.bodyBold,
              fontSize: 15,
              textDecorationLine: "underline",
            }}
          >
            {tr("Lewati ayat", "Skip ayah")}
          </Text>
        </InkPressable>
      </View>

      <SurahSheet
        visible={sheetVisible}
        surahs={SURAH_OPTIONS}
        activeIndex={surahIndex}
        activeAyah={activeVerse.ayah}
        completed={completedSurah}
        onSelect={selectSurah}
        onClose={() => setSheetVisible(false)}
      />

      <InkDialog
        visible={dialog !== null}
        title={dialog?.title ?? ""}
        message={dialog?.message ?? ""}
        confirmLabel={dialog?.selesai ? tr("Selesai", "Done") : tr("Mengerti", "Got it")}
        cancelLabel={tr("Tutup", "Close")}
        onConfirm={() => {
          const selesai = dialog?.selesai;
          setDialog(null);
          if (selesai) kembali();
        }}
        onCancel={() => setDialog(null)}
      />
    </ScreenShell>
  );
}

function KataArab({ teks, status }: { teks: string; status: WordStatus }) {
  const { palette } = useInk();

  return (
    <View
      style={{
        alignItems: "center",
        gap: 6,
        paddingHorizontal: status === "wrong" ? 4 : 0,
        borderRadius: 6,
        backgroundColor: status === "wrong" ? palette.vermilionTint : "transparent",
      }}
    >
      <Text
        style={{
          color: status === "idle" ? palette.mute : palette.ink,
          fontFamily: "AmiriQuran",
          fontSize: 30,
          lineHeight: 52,
          writingDirection: "rtl",
        }}
      >
        {teks}
      </Text>

      {status === "idle" ? (
        <View
          style={{
            width: "100%",
            height: 4,
            borderBottomWidth: 4,
            borderStyle: "dashed",
            borderColor: palette.mute,
          }}
        />
      ) : (
        <View
          style={{
            width: "100%",
            height: 4,
            borderRadius: 2,
            backgroundColor: status === "correct" ? palette.blue : palette.vermilion,
          }}
        />
      )}
    </View>
  );
}

function Legenda({ warna, label }: { warna?: string; label: string }) {
  const { palette, font } = useInk();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
      {warna ? (
        <View
          style={{ width: 24, height: 4, borderRadius: 2, backgroundColor: warna }}
        />
      ) : (
        <View
          style={{
            width: 24,
            height: 4,
            borderBottomWidth: 4,
            borderStyle: "dashed",
            borderColor: palette.mute,
          }}
        />
      )}
      <Text style={{ color: palette.ink, fontFamily: font.body, fontSize: 14 }}>
        {label}
      </Text>
    </View>
  );
}
