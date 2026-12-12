import Constants from "expo-constants";
import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useState } from "react";
import { Text, View } from "react-native";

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

const MODE_TAMPILAN: { label: string; value: ThemeMode }[] = [
  { label: "Terang", value: "terang" },
  { label: "Gelap", value: "gelap" },
  { label: "Sistem", value: "sistem" },
];

const BAHASA: { label: string; value: Language }[] = [
  { label: "Indonesia", value: "id" },
  { label: "English", value: "en" },
];

export default function PengaturanScreen() {
  const { palette, font, themeMode } = useInk();
  const { setThemeMode } = useTheme();
  const { language, setLanguage } = useLanguage();
  const { user } = useSession();
  const router = useRouter();
  const [pengingatAktif, setPengingatAktif] = useState(true);
  const [daftarPengingat, setDaftarPengingat] = useState<HariPengingat[]>([]);
  const [cache, setCache] = useState("0.0 KB");
  const [dialogCache, setDialogCache] = useState(false);
  const [menghapus, setMenghapus] = useState(false);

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
    if (aktif) await siapkanNotifikasi();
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
    ? `${hariAktif.length} hari · ${formatJam(jadwal.hour, jadwal.minute)}`
    : "Belum ada hari aktif";
  const versi = Constants.expoConfig?.version ?? "1.2.0";

  return (
    <ScreenShell
      header={{ title: "Pengaturan", onBack: kembali }}
      contentStyle={{ paddingBottom: 48 }}
    >
      <Bagian label="Akun dan keamanan">
        <Baris
          label="Ubah email"
          sub={user?.email || "Email belum dimuat"}
          onPress={() => router.push("/saya/email")}
        />
        <Pemisah />
        <Baris label="Ubah kata sandi" onPress={() => router.push("/saya/kata-sandi")} />
      </Bagian>

      <Bagian label="Tampilan">
        <View style={{ padding: 16, gap: 8 }}>
          <Text style={{ color: palette.ink, fontFamily: font.bodyBold, fontSize: 16 }}>
            Mode tampilan
          </Text>
          <Segmen
            opsi={MODE_TAMPILAN}
            nilai={themeMode}
            onPilih={(nilai) => setThemeMode(nilai)}
            label="Mode tampilan"
          />
        </View>
        <Pemisah />
        <View style={{ padding: 16, gap: 8 }}>
          <Text style={{ color: palette.ink, fontFamily: font.bodyBold, fontSize: 16 }}>
            Bahasa aplikasi
          </Text>
          <Segmen
            opsi={BAHASA}
            nilai={language}
            onPilih={ubahBahasa}
            label="Bahasa aplikasi"
          />
        </View>
      </Bagian>

      <Bagian label="Pengingat belajar">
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
              Pengingat harian
            </Text>
            <Text style={{ color: palette.mute, fontFamily: font.body, fontSize: 13 }}>
              Notifikasi agar streak tidak putus
            </Text>
          </View>
          <InkTogglePengingat value={pengingatAktif} onChange={ubahPengingat} />
        </View>
        <Pemisah />
        <Baris
          label="Atur hari dan jam"
          sub={ringkasPengingat}
          onPress={() => router.push("/saya/pengingat")}
        />
      </Bagian>

      <Bagian label="Penyimpanan">
        <Baris
          label="Hapus cache"
          sub={`Ukuran sementara ${cache}`}
          onPress={() => setDialogCache(true)}
        />
      </Bagian>

      <Bagian label="Bantuan">
        <Baris label="Tanya jawab" onPress={() => router.push("/saya/bantuan")} />
        <Pemisah />
        <Baris
          label="Kebijakan privasi"
          onPress={() => router.push({ pathname: "/saya/hukum", params: { tab: "privasi" } })}
        />
        <Pemisah />
        <Baris
          label="Syarat dan ketentuan"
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

      <InkDialog
        visible={dialogCache}
        title="Hapus cache?"
        message={`Berkas sementara (${cache}) akan dihapus. Sesi masuk dan pengingatmu tetap aman.`}
        confirmLabel="Hapus"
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
  return (
    <InkPressable
      onPress={() => onChange(!value)}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel="Pengingat harian"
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
