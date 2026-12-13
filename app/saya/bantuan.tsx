import { useRouter } from "expo-router";
import * as Linking from "expo-linking";
import React, { useState } from "react";
import { Text, View } from "react-native";

import {
  Icon,
  InkButton,
  InkCard,
  InkPressable,
  InkShadow,
  ScreenShell,
} from "../../components/ink";
import { useLanguage } from "../../context/LanguageContext";
import { useInk } from "../../src/theme";

const EMAIL_DUKUNGAN = "ambativasi2829@gmail.com";

const FAQ: { q: { id: string; en: string }; a: { id: string; en: string } }[] = [
  {
    q: { id: "Bagaimana cara mulai belajar?", en: "How do I start learning?" },
    a: {
      id: "Buka tab Belajar, pilih mapel, lalu pilih seri. Tiap seri berisi ringkasan materi, soal latihan, dan opsi PDF atau video untuk belajar lebih dalam.",
      en: "Open the Learn tab, pick a subject, then pick a series. Each series has a material summary, practice questions, and PDF or video options for deeper study.",
    },
  },
  {
    q: {
      id: "Bagaimana cara mengerjakan soal latihan?",
      en: "How do I work on practice questions?",
    },
    a: {
      id: "Buka tab Belajar, pilih seri, lalu tekan Latih. Soal muncul satu per satu. Skor otomatis tersimpan di akunmu dan bisa dibahas lagi di halaman hasil.",
      en: "Open the Learn tab, pick a series, then tap Practice. Questions appear one by one. Your score is saved to your account automatically and can be reviewed again on the results page.",
    },
  },
  {
    q: {
      id: "Apakah soal dibuat otomatis oleh AI?",
      en: "Are the questions generated automatically by AI?",
    },
    a: {
      id: "Ya. Sebagian soal dibuat otomatis dengan kecerdasan buatan berdasarkan materi seri yang kamu pilih, jadi soal selalu relevan dan bervariasi.",
      en: "Yes. Some questions are generated automatically with artificial intelligence based on the material of the series you pick, so questions stay relevant and varied.",
    },
  },
  {
    q: { id: "Bagaimana cara menggunakan Tilawah?", en: "How do I use Tilawah?" },
    a: {
      id: "Buka Tilawah, pilih surah dan ayat, lalu tekan tombol rekam. Aplikasi mengenali bacaanmu dan menandai ayat yang sudah benar.",
      en: "Open Tilawah, pick a surah and ayah, then tap the record button. The app recognizes your recitation and marks the ayahs you have read correctly.",
    },
  },
  {
    q: {
      id: "Bagaimana cara mengubah email atau kata sandi?",
      en: "How do I change my email or password?",
    },
    a: {
      id: "Buka Saya, lalu Pengaturan. Pilih Ubah email atau Ubah kata sandi. Untuk email, kode verifikasi dikirim ke email saat ini sebelum email baru disimpan.",
      en: "Open Me, then Settings. Choose Change email or Change password. For email, a verification code is sent to your current email before the new email is saved.",
    },
  },
  {
    q: {
      id: "Bagaimana cara mengubah tema atau bahasa?",
      en: "How do I change the theme or language?",
    },
    a: {
      id: "Buka Saya, lalu Pengaturan. Mode tampilan ada di bagian Tampilan, begitu juga pilihan bahasa aplikasi.",
      en: "Open Me, then Settings. Display mode is in the Appearance section, along with the app language choice.",
    },
  },
  {
    q: { id: "Data apa saja yang disimpan aplikasi?", en: "What data does the app store?" },
    a: {
      id: "Aplikasi menyimpan nama pengguna, email, skor latihan, dan progres belajar. Data ini hanya dipakai untuk sinkronisasi akun. Lihat Kebijakan privasi untuk detail.",
      en: "The app stores your username, email, practice scores, and learning progress. This data is only used for account sync. See the Privacy policy for details.",
    },
  },
];

export default function PusatBantuanScreen() {
  const { palette, font } = useInk();
  const { language, tr } = useLanguage();
  const router = useRouter();
  const [terbuka, setTerbuka] = useState(0);

  const kembali = () => (router.canGoBack() ? router.back() : router.replace("/saya/pengaturan"));

  const kirimEmail = () =>
    Linking.openURL(
      `mailto:${EMAIL_DUKUNGAN}?subject=${encodeURIComponent(
        tr("Pertanyaan Ambativasi", "Ambativasi question"),
      )}`,
    );

  return (
    <ScreenShell
      header={{
        title: tr("Pusat bantuan", "Help center"),
        subtitle: tr(
          "Jawaban untuk pertanyaan yang sering muncul",
          "Answers to frequently asked questions",
        ),
        onBack: kembali,
      }}
      contentStyle={{ paddingBottom: 40 }}
    >
      <View style={{ gap: 12 }}>
        {FAQ.map((item, index) => {
          const aktif = terbuka === index;
          const pertanyaan = language === "en" ? item.q.en : item.q.id;
          const jawaban = language === "en" ? item.a.en : item.a.id;
          return (
            <InkShadow key={item.q.id} offset={3} radius={16} visible={aktif}>
              <View
                style={{
                  borderWidth: 2,
                  borderColor: palette.ink,
                  borderRadius: 16,
                  backgroundColor: aktif ? palette.mark : palette.white,
                  overflow: "hidden",
                }}
              >
                <InkPressable
                  onPress={() => setTerbuka(aktif ? -1 : index)}
                  accessibilityRole="button"
                  accessibilityLabel={pertanyaan}
                  accessibilityState={{ expanded: aktif }}
                  style={{
                    minHeight: 56,
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 12,
                    paddingHorizontal: 16,
                    paddingVertical: 12,
                  }}
                >
                  <Text
                    style={{
                      flex: 1,
                      color: palette.ink,
                      fontFamily: font.bodyBold,
                      fontSize: 17,
                      lineHeight: 23,
                    }}
                  >
                    {pertanyaan}
                  </Text>
                  <Icon name={aktif ? "chevron-up" : "chevron-down"} size={20} />
                </InkPressable>

                {aktif ? (
                  <View
                    style={{
                      backgroundColor: palette.white,
                      borderTopWidth: 2,
                      borderColor: palette.ink,
                      paddingHorizontal: 16,
                      paddingVertical: 14,
                    }}
                  >
                    <Text
                      style={{
                        color: palette.ink,
                        fontFamily: font.body,
                        fontSize: 15,
                        lineHeight: 23,
                      }}
                    >
                      {jawaban}
                    </Text>
                  </View>
                ) : null}
              </View>
            </InkShadow>
          );
        })}
      </View>

      <InkCard contentStyle={{ marginTop: 20, padding: 16, gap: 10 }}>
        <Text style={{ color: palette.ink, fontFamily: font.display, fontSize: 24 }}>
          {tr("Belum terjawab?", "Still unanswered?")}
        </Text>
        <Text style={{ color: palette.ink, fontFamily: font.body, fontSize: 15, lineHeight: 23 }}>
          {tr("Kirim pertanyaan atau laporan lewat email ke ", "Send a question or report by email to ")}
          <Text style={{ fontFamily: font.bodyBold }}>{EMAIL_DUKUNGAN}</Text>
          {tr(". Tim kami akan membalas secepatnya.", ". Our team will reply as soon as possible.")}
        </Text>
        <InkButton
          label={tr("Kirim email", "Send email")}
          icon="mail"
          onPress={kirimEmail}
          height={52}
        />
      </InkCard>
    </ScreenShell>
  );
}
