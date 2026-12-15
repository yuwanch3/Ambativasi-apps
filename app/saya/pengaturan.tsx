import Constants from "expo-constants";
import * as Linking from "expo-linking";
import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useState } from "react";
import { Alert, Text, View } from "react-native";

import {
  Icon,
  InkCard,
  InkDialog,
  InkPressable,
  InkShadow,
  ScreenShell,
} from "../../components/ink";
import { useLanguage, type Language } from "../../context/LanguageContext";
import { useTheme, type ThemeMode } from "../../context/ThemeContext";
import { useSession } from "../../src/hooks/useSession";
import { useInk } from "../../src/theme";
import {
  formatJam,
  hapusCache,
  hitungCache,
  muatPengingat,
  siapkanNotifikasi,
  simpanMaster,
  syncNotifikasi,
  type HariPengingat,
} from "../../src/utils/pengingat";

const SAWERIA_URL = "https://saweria.co/yuwanche";

export default function PengaturanScreen() {
  const { palette, font, themeMode } = useInk();
  const { setThemeMode } = useTheme();
  const { language, setLanguage, tr } = useLanguage();
  const { user } = useSession();
  const router = useRouter();
  const [pengingatAktif, setPengingatAktif] = useState(true);
  const [daftarPengingat, setDaftarPengingat] = useState<HariPengingat[]>([]);
  const [cache, setCache] = useState("0.0 KB");
  const [dialogCache, setDialogCache] = useState(false);
  const [menghapus, setMenghapus] = useState(false);

  const modeTampilan: { label: string; value: ThemeMode }[] = [
    { label: tr("Terang", "Light"), value: "terang" },
    { label: tr("Gelap", "Dark"), value: "gelap" },
    { label: tr("Sistem", "System"), value: "sistem" },
  ];

  const bahasa: { label: string; value: Language }[] = [
    { label: "Indonesia", value: "id" },
    { label: "English", value: "en" },
  ];

  const muat = useCallback(async () => {
    const { aktif, daftar } = await muatPengingat();
    setPengingatAktif(aktif);
    setDaftarPengingat(daftar);
    setCache(await hitungCache());
  }, []);

  useFocusEffect(
    useCallback(() => {
      muat();
    }, [muat]),
  );

  const kembali = () => (router.canGoBack() ? router.back() : router.replace("/saya"));

  const ubahPengingat = async (aktif: boolean) => {
    setPengingatAktif(aktif);
    if (aktif) {
      const diizinkan = await siapkanNotifikasi();
      if (!diizinkan) {
        Alert.alert(
          tr("Izin notifikasi belum aktif", "Notification permission is off"),
          tr(
            "Aktifkan notifikasi untuk Ambativasi di pengaturan Android agar pengingat bisa muncul.",
            "Allow notifications for Ambativasi in Android settings so reminders can appear.",
          ),
          [
            { text: tr("Nanti", "Later"), style: "cancel" },
            {
              text: tr("Buka pengaturan", "Open settings"),
              onPress: () => {
                void Linking.openSettings();
              },
            },
          ],
        );
      }
    }
    await simpanMaster(aktif);
    await syncNotifikasi(daftarPengingat, aktif, language);
  };

  const ubahBahasa = async (nilai: Language) => {
    await setLanguage(nilai);
    await syncNotifikasi(daftarPengingat, pengingatAktif, nilai);
  };

  const hapus = async () => {
    setMenghapus(true);
    await hapusCache();
    setCache(await hitungCache());
    setMenghapus(false);
    setDialogCache(false);
  };

  const hariAktif = daftarPengingat.filter((item) => item.aktif);
  const jadwal = hariAktif[0];
  const ringkasPengingat = jadwal
    ? tr(
        `${hariAktif.length} hari · ${formatJam(jadwal.hour, jadwal.minute)}`,
        `${hariAktif.length} days · ${formatJam(jadwal.hour, jadwal.minute)}`,
      )
    : tr("Belum ada hari aktif", "No active days yet");
  const versi = Constants.expoConfig?.version ?? "1.2.0";

  return (
    <ScreenShell
      header={{ title: tr("Pengaturan", "Settings"), onBack: kembali }}
      contentStyle={{ paddingBottom: 48 }}
    >
      <Bagian label={tr("Akun dan keamanan", "Account and security")}>
        <Baris
          label={tr("Ubah email", "Change email")}
          sub={user?.email || tr("Email belum dimuat", "Email not loaded yet")}
          onPress={() => router.push("/saya/email")}
        />
        <Pemisah />
        <Baris
          label={tr("Ubah kata sandi", "Change password")}
          onPress={() => router.push("/saya/kata-sandi")}
        />
      </Bagian>

      <Bagian label={tr("Tampilan", "Appearance")}>
        <View style={{ padding: 16, gap: 8 }}>
          <Text style={{ color: palette.ink, fontFamily: font.bodyBold, fontSize: 16 }}>
            {tr("Mode tampilan", "Display mode")}
          </Text>
          <Segmen
            opsi={modeTampilan}
            nilai={themeMode}
            onPilih={(nilai) => setThemeMode(nilai)}
            label={tr("Mode tampilan", "Display mode")}
          />
        </View>
        <Pemisah />
        <View style={{ padding: 16, gap: 8 }}>
          <Text style={{ color: palette.ink, fontFamily: font.bodyBold, fontSize: 16 }}>
            {tr("Bahasa aplikasi", "App language")}
          </Text>
          <Segmen
            opsi={bahasa}
            nilai={language}
            onPilih={ubahBahasa}
            label={tr("Bahasa aplikasi", "App language")}
          />
        </View>
      </Bagian>

      <Bagian label={tr("Pengingat belajar", "Study reminders")}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
            padding: 16,
          }}
        >
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={{ color: palette.ink, fontFamily: font.bodyBold, fontSize: 16 }}>
              {tr("Pengingat harian", "Daily reminder")}
            </Text>
            <Text style={{ color: palette.mute, fontFamily: font.body, fontSize: 13 }}>
              {tr("Notifikasi agar streak tidak putus", "Notifications so your streak stays alive")}
            </Text>
          </View>
          <InkTogglePengingat value={pengingatAktif} onChange={ubahPengingat} />
        </View>
        <Pemisah />
        <Baris
          label={tr("Atur hari dan jam", "Set days and time")}
          sub={ringkasPengingat}
          onPress={() => router.push("/saya/pengingat")}
        />
      </Bagian>

      <Bagian label={tr("Penyimpanan", "Storage")}>
        <Baris
          label={tr("Hapus cache", "Clear cache")}
          sub={tr(`Ukuran sementara ${cache}`, `Temporary size ${cache}`)}
          onPress={() => setDialogCache(true)}
        />
      </Bagian>

      <Bagian label={tr("Bantuan", "Help")}>
        <Baris
          label={tr("Tanya jawab", "FAQ")}
          onPress={() => router.push("/saya/bantuan")}
        />
        <Pemisah />
        <Baris
          label={tr("Kebijakan privasi", "Privacy policy")}
          onPress={() => router.push({ pathname: "/saya/hukum", params: { tab: "privasi" } })}
        />
        <Pemisah />
        <Baris
          label={tr("Syarat dan ketentuan", "Terms and conditions")}
          onPress={() => router.push({ pathname: "/saya/hukum", params: { tab: "syarat" } })}
        />
      </Bagian>

      <Text
        style={{
          color: palette.mute,
          fontFamily: font.body,
          fontSize: 13,
          textAlign: "center",
          marginTop: 24,
        }}
      >
        Ambativasi v{versi}
      </Text>

      <InkPressable
        onPress={() => Linking.openURL(SAWERIA_URL)}
        accessibilityRole="link"
        accessibilityLabel={tr("Dukung di Saweria", "Support on Saweria")}
        style={{ alignSelf: "center", paddingHorizontal: 16 }}
        pressedStyle={{ opacity: 0.55 }}
      >
        <Text
          style={{
            color: palette.mute,
            fontFamily: font.body,
            fontSize: 12,
            textAlign: "center",
          }}
        >
          {tr("Dukung di Saweria ↗", "Support on Saweria ↗")}
        </Text>
      </InkPressable>

      <InkDialog
        visible={dialogCache}
        title={tr("Hapus cache?", "Clear cache?")}
        message={tr(
          `Berkas sementara (${cache}) akan dihapus. Sesi masuk dan pengingatmu tetap aman.`,
          `Temporary files (${cache}) will be deleted. Your login session and reminders stay safe.`,
        )}
        confirmLabel={tr("Hapus", "Delete")}
        loading={menghapus}
        onConfirm={hapus}
        onCancel={() => setDialogCache(false)}
      />
    </ScreenShell>
  );
}

function Bagian({ label, children }: { label: string; children: React.ReactNode }) {
  const { palette, font } = useInk();
  return (
    <View style={{ marginBottom: 20 }}>
      <Text
        style={{
          color: palette.mute,
          fontFamily: font.bodyBold,
          fontSize: 12,
          letterSpacing: 1.4,
          textTransform: "uppercase",
          marginBottom: 8,
        }}
      >
        {label}
      </Text>
      <InkCard contentStyle={{ padding: 0 }}>{children}</InkCard>
    </View>
  );
}

function Pemisah() {
  const { palette } = useInk();
  return (
    <View style={{ marginHorizontal: 16, borderTopWidth: 2, borderStyle: "dashed", borderColor: palette.sand }} />
  );
}

function Baris({
  label,
  sub,
  onPress,
}: {
  label: string;
  sub?: string;
  onPress: () => void;
}) {
  const { palette, font } = useInk();
  return (
    <InkPressable
      onPress={onPress}
      accessibilityLabel={label}
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        minHeight: 56,
        paddingHorizontal: 16,
        paddingVertical: 10,
      }}
      pressedStyle={{ transform: [{ translateX: 1 }, { translateY: 1 }] }}
    >
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ color: palette.ink, fontFamily: font.bodyBold, fontSize: 16 }}>{label}</Text>
        {sub ? (
          <Text numberOfLines={1} style={{ color: palette.mute, fontFamily: font.body, fontSize: 13 }}>
            {sub}
          </Text>
        ) : null}
      </View>
      <Icon name="chevron-right" size={20} color={palette.mute} />
    </InkPressable>
  );
}

function Segmen<T extends string>({
  opsi,
  nilai,
  onPilih,
  label,
}: {
  opsi: { label: string; value: T }[];
  nilai: T;
  onPilih: (nilai: T) => void;
  label: string;
}) {
  const { palette, font, radius } = useInk();
  return (
    <View style={{ flexDirection: "row", gap: 8 }}>
      {opsi.map((item) => {
        const aktif = item.value === nilai;
        return (
          <InkShadow
            key={item.value}
            offset={3}
            radius={radius.md}
            visible={aktif}
            style={{ flex: 1 }}
          >
            <InkPressable
              onPress={() => onPilih(item.value)}
              accessibilityRole="button"
              accessibilityLabel={`${label}: ${item.label}`}
              accessibilityState={{ selected: aktif }}
              style={{
                minHeight: 44,
                alignItems: "center",
                justifyContent: "center",
                paddingHorizontal: 10,
                borderRadius: radius.md,
                borderWidth: 2,
                borderColor: palette.ink,
                backgroundColor: aktif ? palette.mark : palette.white,
              }}
            >
              <Text numberOfLines={1} style={{ color: palette.ink, fontFamily: font.bodyBold, fontSize: 14 }}>
                {item.label}
              </Text>
            </InkPressable>
          </InkShadow>
        );
      })}
    </View>
  );
}

function InkTogglePengingat({
  value,
  onChange,
}: {
  value: boolean;
  onChange: (nilai: boolean) => void;
}) {
  const { palette } = useInk();
  const { tr } = useLanguage();
  return (
    <InkPressable
      onPress={() => onChange(!value)}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={tr("Pengingat harian", "Daily reminder")}
      style={{
        width: 52,
        height: 32,
        borderRadius: 16,
        borderWidth: 2,
        borderColor: palette.ink,
        backgroundColor: value ? palette.mark : palette.sand,
        justifyContent: "center",
        paddingHorizontal: 2,
      }}
    >
      <View
        style={{
          width: 22,
          height: 22,
          borderRadius: 11,
          borderWidth: 2,
          borderColor: palette.ink,
          backgroundColor: palette.white,
          transform: [{ translateX: value ? 20 : 0 }],
        }}
      />
    </InkPressable>
  );
}
