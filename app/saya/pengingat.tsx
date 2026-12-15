import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useState } from "react";
import { Platform, Text, View } from "react-native";

import {
  Icon,
  InkButton,
  InkCard,
  InkInput,
  InkPressable,
  InkShadow,
  InkToggle,
  ScreenShell,
} from "../../components/ink";
import { useLanguage } from "../../context/LanguageContext";
import { useInk } from "../../src/theme";
import {
  bukaPengaturanAlarmTepat,
  bukaPengaturanAplikasi,
  bukaPengaturanNotifikasiAplikasi,
  formatJam,
  jumlahJadwalNotifikasi,
  kirimNotifikasiTes,
  labelZonaWaktu,
  mintaAbaikanOptimasiBaterai,
  muatPengingat,
  siapkanChannelNotifikasi,
  siapkanNotifikasi,
  simpanDaftar,
  simpanMaster,
  statusChannelNotifikasi,
  statusIzinNotifikasi,
  syncNotifikasi,
  type HariPengingat,
  type IzinNotifikasi,
} from "../../src/utils/pengingat";
import { namaHari } from "../../src/utils/teks";

export default function PengingatScreen() {
  const { palette, font, radius } = useInk();
  const router = useRouter();
  const { language, tr } = useLanguage();
  const [aktif, setAktif] = useState(true);
  const [daftar, setDaftar] = useState<HariPengingat[]>([]);
  const [editHari, setEditHari] = useState<number | null>(null);
  const [jam, setJam] = useState("19");
  const [menit, setMenit] = useState("00");
  const [galat, setGalat] = useState<string | null>(null);
  const [izin, setIzin] = useState<IzinNotifikasi>("undetermined");
  const [channel, setChannel] = useState<"ok" | "diblokir" | "belum-ada">("belum-ada");
  const [jumlahJadwal, setJumlahJadwal] = useState(0);
  const [tesSibuk, setTesSibuk] = useState(false);
  const [pesanTes, setPesanTes] = useState<{ teks: string; galat: boolean } | null>(null);
  const zonaWaktu = labelZonaWaktu();

  const segarkanStatus = useCallback(async () => {
    await siapkanChannelNotifikasi();
    setIzin(await statusIzinNotifikasi());
    setChannel(await statusChannelNotifikasi());
    setJumlahJadwal(await jumlahJadwalNotifikasi());
  }, []);

  const muat = useCallback(async () => {
    const hasil = await muatPengingat();
    setAktif(hasil.aktif);
    setDaftar(hasil.daftar);
  }, []);

  useFocusEffect(
    useCallback(() => {
      muat();
      segarkanStatus();
    }, [muat, segarkanStatus]),
  );

  const simpan = async (baru: HariPengingat[], masterAktif = aktif) => {
    setDaftar(baru);
    await simpanDaftar(baru);
    const berhasil = await syncNotifikasi(baru, masterAktif, language);
    if (!berhasil && masterAktif && baru.some((item) => item.aktif)) {
      setPesanTes({
        teks: tr(
          "Jadwal gagal disimpan sistem. Buka pengaturan notifikasi di bawah, lalu coba lagi.",
          "The system could not save the schedule. Open notification settings below and try again.",
        ),
        galat: true,
      });
    }
    await segarkanStatus();
  };

  const ubahMaster = async (nilai: boolean) => {
    setAktif(nilai);
    if (!nilai) setEditHari(null);
    if (nilai) await siapkanNotifikasi();
    await simpanMaster(nilai);
    await syncNotifikasi(daftar, nilai, language);
    await segarkanStatus();
  };

  const izinkan = async () => {
    const diizinkan = await siapkanNotifikasi();
    if (diizinkan) {
      await syncNotifikasi(daftar, aktif, language);
      setPesanTes({
        teks: tr(
          "Izin notifikasi aktif. Pengingat sudah dijadwalkan.",
          "Notification permission is on. Reminders have been scheduled.",
        ),
        galat: false,
      });
    } else {
      setPesanTes({
        teks: tr(
          "Izin ditolak. Buka pengaturan Android untuk mengizinkan notifikasi.",
          "Permission denied. Open Android settings to allow notifications.",
        ),
        galat: true,
      });
    }
    await segarkanStatus();
  };

  const tes = async () => {
    setTesSibuk(true);
    setPesanTes(null);
    try {
      const hasil = await kirimNotifikasiTes(language);
      setPesanTes(
        hasil === "terkirim"
          ? {
              teks: tr(
                "Notifikasi tes dikirim. Tunggu sekitar 5 detik.",
                "Test notification sent. Wait about 5 seconds.",
              ),
              galat: false,
            }
          : {
              teks: tr(
                "Izin notifikasi belum aktif. Aktifkan dulu di atas.",
                "Notification permission is off. Enable it above first.",
              ),
              galat: true,
            },
      );
    } catch {
      setPesanTes({
        teks: tr("Gagal mengirim notifikasi tes.", "Could not send the test notification."),
        galat: true,
      });
    } finally {
      setTesSibuk(false);
      await segarkanStatus();
    }
  };

  const ubahHari = async (hari: number, nilai: boolean) => {
    if (!aktif) return;
    if (!nilai && editHari === hari) setEditHari(null);
    await simpan(daftar.map((item) => (item.hari === hari ? { ...item, aktif: nilai } : item)));
  };

  const mulaiEdit = (item: HariPengingat) => {
    if (!aktif) return;
    if (!item.aktif) {
      void simpan(
        daftar.map((entry) => (entry.hari === item.hari ? { ...entry, aktif: true } : entry)),
      );
    }
    setEditHari(item.hari);
    setJam(String(item.hour).padStart(2, "0"));
    setMenit(String(item.minute).padStart(2, "0"));
    setGalat(null);
  };

  const simpanJam = async () => {
    if (editHari === null) return;
    const h = Number(jam);
    const m = Number(menit);
    if (!/^\d{1,2}$/.test(jam.trim()) || h < 0 || h > 23) {
      setGalat(tr("Jam harus 00-23.", "Hour must be 00-23."));
      return;
    }
    if (!/^\d{1,2}$/.test(menit.trim()) || m < 0 || m > 59) {
      setGalat(tr("Menit harus 00-59.", "Minute must be 00-59."));
      return;
    }
    await siapkanNotifikasi();
    await simpan(
      daftar.map((item) =>
        item.hari === editHari ? { ...item, hour: h, minute: m, aktif: true } : item,
      ),
    );
    setEditHari(null);
    setGalat(null);
  };

  const selesai = () =>
    router.canGoBack() ? router.back() : router.replace("/saya/pengaturan");

  const judulIzin =
    izin === "granted"
      ? tr("Izin notifikasi aktif", "Notification permission is on")
      : izin === "denied"
        ? tr("Izin notifikasi diblokir", "Notification permission is blocked")
        : tr("Izin notifikasi belum aktif", "Notification permission is off");

  const subIzin =
    izin === "granted"
      ? tr(
          `${jumlahJadwal} pengingat terjadwal.`,
          `${jumlahJadwal} reminders scheduled.`,
        )
      : izin === "denied"
        ? tr(
            "Buka pengaturan Android, izinkan notifikasi, dan matikan pembatas baterai untuk Ambativasi.",
            "Open Android settings, allow notifications, and disable battery limits for Ambativasi.",
          )
        : tr(
            "Aktifkan izin agar pengingat muncul walau aplikasi ditutup.",
            "Allow notifications so reminders appear even when the app is closed.",
          );

  return (
    <ScreenShell
      header={{ title: tr("Pengingat belajar", "Study reminders"), onBack: selesai }}
      contentStyle={{ paddingBottom: 48 }}
    >
      <InkShadow offset={3} radius={radius.lg}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
            padding: 16,
            borderRadius: radius.lg,
            borderWidth: 2,
            borderColor: palette.ink,
            backgroundColor: palette.mark,
          }}
        >
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={{ color: palette.ink, fontFamily: font.bodyBold, fontSize: 18 }}>
              {tr("Aktifkan pengingat", "Enable reminders")}
            </Text>
            <Text style={{ color: palette.ink, fontFamily: font.body, fontSize: 13 }}>
              {tr("Notifikasi agar streak tidak putus", "Notifications so your streak stays alive")}
            </Text>
          </View>
          <InkToggle
            value={aktif}
            onValueChange={ubahMaster}
            label={tr("Aktifkan pengingat", "Enable reminders")}
          />
        </View>
      </InkShadow>

      <InkCard style={{ marginTop: 16 }} contentStyle={{ padding: 16, gap: 12 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <Icon
            name={izin === "granted" ? "bell" : "bell-off"}
            size={20}
            color={izin === "granted" ? palette.ink : palette.vermilion}
          />
          <Text style={{ flex: 1, color: palette.ink, fontFamily: font.bodyBold, fontSize: 16 }}>
            {judulIzin}
          </Text>
        </View>
        <Text style={{ color: palette.mute, fontFamily: font.body, fontSize: 13 }}>{subIzin}</Text>

        {izin !== "granted" ? (
          <InkButton
            label={
              izin === "denied"
                ? tr("Buka pengaturan notifikasi", "Open notification settings")
                : tr("Izinkan notifikasi", "Allow notifications")
            }
            variant="mark"
            small
            onPress={izin === "denied" ? bukaPengaturanAplikasi : izinkan}
          />
        ) : null}

        <InkButton
          label={tr("Tes notifikasi (5 detik)", "Test notification (5 seconds)")}
          variant="secondary"
          small
          loading={tesSibuk}
          onPress={tes}
        />

        {pesanTes ? (
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <Icon
              name={pesanTes.galat ? "alert-circle" : "check-circle"}
              size={16}
              color={pesanTes.galat ? palette.vermilion : palette.ink}
            />
            <Text style={{ flex: 1, color: palette.ink, fontFamily: font.body, fontSize: 13 }}>
              {pesanTes.teks}
            </Text>
          </View>
        ) : null}

        {zonaWaktu ? (
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <Icon name="clock" size={16} color={palette.mute} />
            <Text style={{ flex: 1, color: palette.mute, fontFamily: font.body, fontSize: 13 }}>
              {tr("Jam mengikuti zona waktu HP: ", "Times follow your phone time zone: ")}
              {zonaWaktu}
            </Text>
          </View>
        ) : null}

        {channel === "diblokir" ? (
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <Icon name="bell-off" size={16} color={palette.vermilion} />
            <Text style={{ flex: 1, color: palette.ink, fontFamily: font.body, fontSize: 13 }}>
              {tr(
                "Notifikasi Ambativasi dimatikan di pengaturan Android.",
                "Ambativasi notifications are turned off in Android settings.",
              )}
            </Text>
          </View>
        ) : null}

        {Platform.OS === "android" ? (
          <View style={{ gap: 8 }}>
            <InkButton
              label={tr("Buka pengaturan notifikasi", "Open notification settings")}
              variant="secondary"
              small
              onPress={bukaPengaturanNotifikasiAplikasi}
            />
            <InkButton
              label={tr("Izinkan alarm tepat waktu", "Allow exact alarms")}
              variant="secondary"
              small
              onPress={bukaPengaturanAlarmTepat}
            />
            <InkButton
              label={tr("Matikan optimasi baterai", "Turn off battery optimization")}
              variant="secondary"
              small
              onPress={mintaAbaikanOptimasiBaterai}
            />
            <Text style={{ color: palette.mute, fontFamily: font.body, fontSize: 12, lineHeight: 18 }}>
              {tr(
                "Di Realme/Oppo/Vivo: aktifkan Auto-start dan izinkan aktivitas latar belakang untuk Ambativasi, agar pengingat tidak dimatikan sistem.",
                "On Realme/Oppo/Vivo: enable Auto-start and allow background activity for Ambativasi so the system doesn't stop reminders.",
              )}
            </Text>
          </View>
        ) : null}
      </InkCard>

      <View style={{ opacity: aktif ? 1 : 0.55, marginTop: 16 }}>
        <InkCard contentStyle={{ padding: 0 }}>
          {daftar.map((item, index) => {
            const hari = namaHari(item.hari, language);
            return (
              <View key={item.hari}>
                {index > 0 ? (
                  <View
                    style={{
                      marginHorizontal: 16,
                      borderTopWidth: 2,
                      borderStyle: "dashed",
                      borderColor: palette.sand,
                    }}
                  />
                ) : null}
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 12,
                    minHeight: 64,
                    paddingHorizontal: 16,
                    paddingVertical: 10,
                  }}
                >
                  <InkToggle
                    value={item.aktif}
                    onValueChange={(nilai) => ubahHari(item.hari, nilai)}
                    disabled={!aktif}
                    label={tr(`Pengingat ${hari}`, `Reminder ${hari}`)}
                  />

                  <Text
                    style={{
                      flex: 1,
                      color: item.aktif ? palette.ink : palette.mute,
                      fontFamily: font.bodyBold,
                      fontSize: 17,
                    }}
                  >
                    {hari}
                  </Text>

                  <InkPressable
                    onPress={() => (editHari === item.hari ? setEditHari(null) : mulaiEdit(item))}
                    disabled={!aktif}
                    accessibilityLabel={tr(`Atur jam ${hari}`, `Set time for ${hari}`)}
                    style={{
                      minWidth: 84,
                      height: 44,
                      alignItems: "center",
                      justifyContent: "center",
                      paddingHorizontal: 12,
                      borderRadius: radius.md,
                      borderWidth: 2,
                      borderStyle: item.aktif ? "solid" : "dashed",
                      borderColor: item.aktif ? palette.ink : palette.mute,
                      backgroundColor: palette.white,
                    }}
                  >
                    <Text
                      style={{
                        color: item.aktif ? palette.ink : palette.mute,
                        fontFamily: font.bodyBold,
                        fontSize: 16,
                      }}
                    >
                      {item.aktif ? formatJam(item.hour, item.minute) : "--.--"}
                    </Text>
                  </InkPressable>
                </View>

                {editHari === item.hari ? (
                  <View style={{ gap: 10, paddingHorizontal: 16, paddingBottom: 16 }}>
                    <View style={{ flexDirection: "row", gap: 10 }}>
                      <InkInput
                        label={tr("Jam", "Hour")}
                        value={jam}
                        onChangeText={setJam}
                        keyboardType="number-pad"
                        maxLength={2}
                        style={{ flex: 1 }}
                      />
                      <InkInput
                        label={tr("Menit", "Minute")}
                        value={menit}
                        onChangeText={setMenit}
                        keyboardType="number-pad"
                        maxLength={2}
                        style={{ flex: 1 }}
                      />
                    </View>
                    {galat ? (
                      <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                        <Icon name="x-circle" size={16} color={palette.vermilion} />
                        <Text style={{ color: palette.ink, fontFamily: font.body, fontSize: 13 }}>
                          {galat}
                        </Text>
                      </View>
                    ) : null}
                    <InkButton label={tr("Simpan jam", "Save time")} small onPress={simpanJam} />
                  </View>
                ) : null}
              </View>
            );
          })}
        </InkCard>
      </View>

      <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginTop: 16 }}>
        <Icon name="clock" size={18} color={palette.mute} />
        <Text style={{ flex: 1, color: palette.mute, fontFamily: font.body, fontSize: 13 }}>
          {tr(
            "Jam memakai format 24 jam, misalnya 19.00.",
            "Hours use the 24-hour format, for example 19.00.",
          )}
        </Text>
      </View>

      <View style={{ marginTop: 24 }}>
        <InkButton label={tr("Selesai", "Done")} onPress={selesai} />
      </View>
    </ScreenShell>
  );
}
