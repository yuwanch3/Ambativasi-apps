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
import { useInk } from "../../src/theme";

const EMAIL_DUKUNGAN = "ambativasi2829@gmail.com";

const FAQ: { q: string; a: string }[] = [
  {
    q: "Bagaimana cara mulai belajar?",
    a: "Buka tab Belajar, pilih mapel, lalu pilih seri. Tiap seri berisi ringkasan materi, soal latihan, dan opsi PDF atau video untuk belajar lebih dalam.",
  },
  {
    q: "Bagaimana cara mengerjakan soal latihan?",
    a: "Buka tab Belajar, pilih seri, lalu tekan Latih. Soal muncul satu per satu. Skor otomatis tersimpan di akunmu dan bisa dibahas lagi di halaman hasil.",
  },
  {
    q: "Apakah soal dibuat otomatis oleh AI?",
    a: "Ya. Sebagian soal dibuat otomatis dengan kecerdasan buatan berdasarkan materi seri yang kamu pilih, jadi soal selalu relevan dan bervariasi.",
  },
  {
    q: "Bagaimana cara menggunakan Tilawah?",
    a: "Buka Tilawah, pilih surah dan ayat, lalu tekan tombol rekam. Aplikasi mengenali bacaanmu dan menandai ayat yang sudah benar.",
  },
  {
    q: "Bagaimana cara mengubah email atau kata sandi?",
    a: "Buka Saya, lalu Pengaturan. Pilih Ubah email atau Ubah kata sandi. Untuk email, kode verifikasi dikirim ke email saat ini sebelum email baru disimpan.",
  },
  {
    q: "Bagaimana cara mengubah tema atau bahasa?",
    a: "Buka Saya, lalu Pengaturan. Mode tampilan ada di bagian Tampilan, begitu juga pilihan bahasa aplikasi.",
  },
  {
    q: "Data apa saja yang disimpan aplikasi?",
    a: "Aplikasi menyimpan nama pengguna, email, skor latihan, dan progres belajar. Data ini hanya dipakai untuk sinkronisasi akun. Lihat Kebijakan privasi untuk detail.",
  },
];

export default function PusatBantuanScreen() {
  const { palette, font } = useInk();
  const router = useRouter();
  const [terbuka, setTerbuka] = useState(0);

  const kembali = () => (router.canGoBack() ? router.back() : router.replace("/saya/pengaturan"));

  const kirimEmail = () =>
    Linking.openURL(
      `mailto:${EMAIL_DUKUNGAN}?subject=${encodeURIComponent("Pertanyaan Ambativasi")}`,
    );

  return (
    <ScreenShell
      header={{
        title: "Pusat bantuan",
        subtitle: "Jawaban untuk pertanyaan yang sering muncul",
        onBack: kembali,
      }}
      contentStyle={{ paddingBottom: 40 }}
    >
      <View style={{ gap: 12 }}>
        {FAQ.map((item, index) => {
          const aktif = terbuka === index;
          return (
            <InkShadow key={item.q} offset={3} radius={16} visible={aktif}>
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
                  accessibilityLabel={item.q}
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
                    {item.q}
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
                      {item.a}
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
          Belum terjawab?
        </Text>
        <Text style={{ color: palette.ink, fontFamily: font.body, fontSize: 15, lineHeight: 23 }}>
          Kirim pertanyaan atau laporan lewat email ke{" "}
          <Text style={{ fontFamily: font.bodyBold }}>{EMAIL_DUKUNGAN}</Text>. Tim kami akan
          membalas secepatnya.
        </Text>
        <InkButton label="Kirim email" icon="mail" onPress={kirimEmail} height={52} />
      </InkCard>
    </ScreenShell>
  );
}
