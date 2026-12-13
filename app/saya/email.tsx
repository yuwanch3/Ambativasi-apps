import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Text, View } from "react-native";

import {
  Icon,
  InkButton,
  InkCard,
  InkDialog,
  InkInput,
  InkPressable,
  ScreenShell,
} from "../../components/ink";
import { useLanguage } from "../../context/LanguageContext";
import { useSession } from "../../src/hooks/useSession";
import {
  kirimKodeVerifikasi,
  simpanEmailBaru,
  verifikasiKode,
} from "../../src/services/akunApi";
import { patchSessionUser } from "../../src/services/sessionStore";
import { useInk } from "../../src/theme";

type Tahap = "kirim" | "kode" | "baru";

export default function UbahEmailScreen() {
  const { palette, font, radius } = useInk();
  const { tr } = useLanguage();
  const router = useRouter();
  const { user } = useSession();
  const [tahap, setTahap] = useState<Tahap>("kirim");
  const [email, setEmail] = useState("");
  const [kode, setKode] = useState("");
  const [emailBaru, setEmailBaru] = useState("");
  const [ticket, setTicket] = useState("");
  const [sisa, setSisa] = useState(0);
  const [ttlKode, setTtlKode] = useState(300);
  const [ttlTiket, setTtlTiket] = useState(600);
  const [sibuk, setSibuk] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);
  const [selesai, setSelesai] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const hitungMundur = sisa > 0;

  const labelTahap = [
    tr("1 · Kirim kode", "1 · Send code"),
    tr("2 · Masukkan kode", "2 · Enter code"),
    tr("3 · Email baru", "3 · New email"),
  ];

  useEffect(() => {
    if (user?.email) {
      setEmail((sebelum) => sebelum || user.email);
    }
  }, [user?.email]);

  useEffect(() => {
    if (!hitungMundur) {
      if (timer.current) clearInterval(timer.current);
      timer.current = null;
      return;
    }
    timer.current = setInterval(() => {
      setSisa((n) => Math.max(0, n - 1));
    }, 1000);
    return () => {
      if (timer.current) clearInterval(timer.current);
      timer.current = null;
    };
  }, [hitungMundur]);

  const kembali = () => (router.canGoBack() ? router.back() : router.replace("/saya/pengaturan"));

  const kirim = useCallback(async () => {
    const bersih = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(bersih)) {
      setGalat(tr("Masukkan alamat email yang valid.", "Enter a valid email address."));
      return;
    }
    setGalat(null);
    setSibuk(true);
    try {
      const hasil = await kirimKodeVerifikasi(bersih);
      if (!hasil.ok) {
        setGalat(hasil.pesan);
        if (hasil.cooldown) setSisa(hasil.cooldown);
        return;
      }
      setEmail(bersih);
      setSisa(hasil.cooldown);
      setTtlKode(hasil.ttl);
      setKode("");
      setTahap("kode");
    } catch (error) {
      setGalat(
        error instanceof Error
          ? error.message
          : tr("Kode gagal dikirim.", "Could not send the code."),
      );
    } finally {
      setSibuk(false);
    }
  }, [email, tr]);

  const verifikasi = async () => {
    if (kode.trim().length !== 6) {
      setGalat(tr("Masukkan 6 digit kode verifikasi.", "Enter the 6-digit verification code."));
      return;
    }
    setGalat(null);
    setSibuk(true);
    try {
      const hasil = await verifikasiKode(email, kode.trim());
      if (!hasil.ok) {
        setGalat(hasil.pesan);
        return;
      }
      setTicket(hasil.ticket);
      setTtlTiket(hasil.ttl);
      setEmailBaru("");
      setTahap("baru");
    } catch (error) {
      setGalat(
        error instanceof Error
          ? error.message
          : tr("Kode gagal diverifikasi.", "Could not verify the code."),
      );
    } finally {
      setSibuk(false);
    }
  };

  const simpan = async () => {
    const bersih = emailBaru.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(bersih)) {
      setGalat(tr("Masukkan alamat email baru yang valid.", "Enter a valid new email address."));
      return;
    }
    if (bersih === email) {
      setGalat(
        tr(
          "Email baru harus berbeda dari email saat ini.",
          "The new email must differ from your current email.",
        ),
      );
      return;
    }
    if (!ticket) {
      setGalat(
        tr(
          "Verifikasi kode terlebih dahulu sebelum mengganti email.",
          "Verify the code first before changing your email.",
        ),
      );
      return;
    }
    setGalat(null);
    setSibuk(true);
    try {
      await simpanEmailBaru(email, bersih, ticket);
      await patchSessionUser({ email: bersih });
      setSelesai(true);
    } catch (error) {
      setGalat(
        error instanceof Error
          ? error.message
          : tr("Email gagal diperbarui.", "Could not update the email."),
      );
    } finally {
      setSibuk(false);
    }
  };

  const indeksTahap = tahap === "kirim" ? 0 : tahap === "kode" ? 1 : 2;
  const detik = sisa % 60;

  return (
    <ScreenShell
      header={{ title: tr("Ubah email", "Change email"), onBack: kembali }}
      contentStyle={{ paddingBottom: 40 }}
    >
      <View style={{ flexDirection: "row", gap: 6 }}>
        {labelTahap.map((_, index) => (
          <View
            key={index}
            style={{
              flex: 1,
              height: 12,
              borderRadius: 999,
              borderWidth: 2,
              borderColor: palette.ink,
              backgroundColor:
                index < indeksTahap ? palette.ink : index === indeksTahap ? palette.mark : palette.white,
            }}
          />
        ))}
      </View>
      <View style={{ flexDirection: "row", gap: 6, marginTop: 6 }}>
        {labelTahap.map((label, index) => (
          <Text
            key={label}
            style={{
              flex: 1,
              color: index === indeksTahap ? palette.ink : palette.mute,
              fontFamily: index === indeksTahap ? font.bodyBold : font.body,
              fontSize: 12,
            }}
          >
            {label}
          </Text>
        ))}
      </View>

      <View style={{ gap: 14, marginTop: 22 }}>
        <InkInput
          label={tr("Email saat ini", "Current email")}
          value={email}
          editable={tahap === "kirim"}
          onChangeText={setEmail}
        />

        {tahap === "kode" ? (
          <InkCard contentStyle={{ padding: 14, gap: 6 }}>
            <View style={{ flexDirection: "row", gap: 10 }}>
              <Icon name="mail" size={20} />
              <Text style={{ flex: 1, color: palette.ink, fontFamily: font.body, fontSize: 15, lineHeight: 22 }}>
                {tr("Kode dikirim ke email saat ini,", "The code was sent to your current email,")}{" "}
                <Text style={{ fontFamily: font.bodyBold }}>{email}</Text>.{" "}
                {tr(
                  `Berlaku ${Math.round(ttlKode / 60)} menit. Cek juga folder spam.`,
                  `Valid for ${Math.round(ttlKode / 60)} minutes. Check your spam folder too.`,
                )}
              </Text>
            </View>
          </InkCard>
        ) : null}

        {tahap === "kode" ? (
          <InkInput
            label={tr("Kode verifikasi", "Verification code")}
            value={kode}
            onChangeText={setKode}
            keyboardType="number-pad"
            maxLength={6}
            placeholder="000000"
            note={tr(
              `6 digit, sekali pakai.${sisa > 0 ? ` Kirim ulang dalam ${sisa} detik.` : ""}`,
              `6 digits, single use.${sisa > 0 ? ` Resend in ${sisa} seconds.` : ""}`,
            )}
            style={{ marginTop: 4 }}
          />
        ) : null}

        {tahap === "baru" ? (
          <InkInput
            label={tr("Email baru", "New email")}
            value={emailBaru}
            onChangeText={setEmailBaru}
            keyboardType="email-address"
            autoComplete="email"
            placeholder="email@contoh.id"
            note={tr(
              `Tiket verifikasi berlaku ${Math.round(ttlTiket / 60)} menit.`,
              `The verification ticket is valid for ${Math.round(ttlTiket / 60)} minutes.`,
            )}
          />
        ) : null}

        {galat ? (
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <Icon name="x-circle" size={16} color={palette.vermilion} />
            <Text style={{ flex: 1, color: palette.ink, fontFamily: font.body, fontSize: 13 }}>
              {galat}
            </Text>
          </View>
        ) : null}
      </View>

      <View style={{ gap: 10, marginTop: 28 }}>
        {tahap === "kirim" ? (
          <InkButton label={tr("Kirim kode", "Send code")} onPress={kirim} loading={sibuk} />
        ) : tahap === "kode" ? (
          <>
            <InkButton
              label={tr("Verifikasi kode", "Verify code")}
              onPress={verifikasi}
              loading={sibuk}
            />
            <InkPressable
              onPress={sisa > 0 ? undefined : kirim}
              disabled={sisa > 0 || sibuk}
              accessibilityLabel={tr("Kirim ulang kode", "Resend code")}
              accessibilityState={{ disabled: sisa > 0 }}
              style={{
                minHeight: 52,
                alignItems: "center",
                justifyContent: "center",
                borderRadius: radius.lg,
                borderWidth: 2,
                borderStyle: "dashed",
                borderColor: palette.ink,
              }}
            >
              <Text
                style={{
                  color: sisa > 0 ? palette.mute : palette.ink,
                  fontFamily: font.bodyBold,
                  fontSize: 16,
                }}
              >
                {sisa > 0
                  ? tr(
                      `Kirim ulang kode (0:${String(detik).padStart(2, "0")})`,
                      `Resend code (0:${String(detik).padStart(2, "0")})`,
                    )
                  : tr("Kirim ulang kode", "Resend code")}
              </Text>
            </InkPressable>
          </>
        ) : (
          <InkButton
            label={tr("Simpan email baru", "Save new email")}
            onPress={simpan}
            loading={sibuk}
          />
        )}
      </View>

      <InkDialog
        visible={selesai}
        title={tr("Email diperbarui", "Email updated")}
        message={tr(
          "Email akunmu sudah diganti. Gunakan email baru saat masuk berikutnya.",
          "Your account email has been changed. Use the new email the next time you sign in.",
        )}
        confirmLabel={tr("Selesai", "Done")}
        cancelLabel={tr("Tutup", "Close")}
        onConfirm={() => {
          setSelesai(false);
          kembali();
        }}
        onCancel={() => setSelesai(false)}
      />
    </ScreenShell>
  );
}
