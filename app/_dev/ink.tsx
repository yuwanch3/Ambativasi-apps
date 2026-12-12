import React, { useState } from "react";
import { Text, View } from "react-native";

import {
  Chip,
  InkButton,
  InkCard,
  InkDialog,
  InkInput,
  InkToggle,
  ListRow,
  Mascot,
  OptionRow,
  ProgressBar,
  RingProgress,
  ScreenShell,
  SectionLabel,
  SegmentedBar,
  Stamp,
  StreakPill,
  WeekStrip,
} from "../../components/ink";
import { useInk } from "../../src/theme";

const DAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

function today(offset: number) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
}

/** Halaman contoh semua komponen Tinta dan statusnya (Fase 1). */
export default function InkShowcase() {
  const { palette, font } = useInk();
  const [text, setText] = useState("");
  const [secure, setSecure] = useState(true);
  const [toggle, setToggle] = useState(true);
  const [selected, setSelected] = useState("B");
  const [dialog, setDialog] = useState(false);

  return (
    <ScreenShell header={{ title: "Sistem Tinta", subtitle: "Contoh komponen dan status" }}>
      <View style={{ gap: 24 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <Mascot size={48} />
          <View style={{ flex: 1 }}>
            <Text style={{ color: palette.ink, fontFamily: font.display, fontSize: 22 }}>Halo, Yuwan</Text>
            <Text style={{ color: palette.mute, fontFamily: font.body, fontSize: 14 }}>
              Satu lagi, dan streak aman.
            </Text>
          </View>
          <StreakPill streak={12} />
        </View>

        <InkCard shadow radius={20} contentStyle={{ padding: 16, gap: 12 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
            <RingProgress size={88} strokeWidth={10} value={2} max={3}>
              <View style={{ alignItems: "center" }}>
                <Text style={{ color: palette.ink, fontFamily: font.display, fontSize: 22 }}>2/3</Text>
                <Text style={{ color: palette.mute, fontFamily: font.body, fontSize: 11 }}>aktivitas</Text>
              </View>
            </RingProgress>
            <View style={{ flex: 1, gap: 8 }}>
              <Text style={{ color: palette.ink, fontFamily: font.bodyBold, fontSize: 16 }}>
                Target harian
              </Text>
              <ProgressBar value={66} />
              <ProgressBar value={40} />
            </View>
          </View>
        </InkCard>

        <View>
          <SectionLabel>Minggu ini</SectionLabel>
          <WeekStrip
            labels={DAYS}
            days={[
              { date: today(-6), active: true },
              { date: today(-5), active: true },
              { date: today(-4), active: false },
              { date: today(-3), active: true },
              { date: today(-2), active: false },
              { date: today(-1), active: true },
              { date: today(0), active: false },
            ]}
          />
        </View>

        <View>
          <SectionLabel>Tombol</SectionLabel>
          <View style={{ gap: 12 }}>
            <InkButton label="Lanjut: Seri 2" onPress={() => {}} iconRight="arrow-right" />
            <InkButton label="Sekunder" variant="secondary" onPress={() => {}} />
            <InkButton label="Uji terkunci" variant="locked" />
            <InkButton label="Teks saja" variant="ghost" onPress={() => {}} />
            <InkButton label="Memuat" loading />
          </View>
        </View>

        <View>
          <SectionLabel>Cap mapel</SectionLabel>
          <View style={{ flexDirection: "row", gap: 12 }}>
            <Stamp kind="petrofisika" shadow />
            <Stamp kind="chemicalEor" shadow />
            <Stamp kind="nihongo" shadow />
            <Stamp kind="tajwid" shadow />
          </View>
        </View>

        <View>
          <SectionLabel>Soal 4/10</SectionLabel>
          <SegmentedBar total={10} current={3} />
          <View style={{ gap: 10, marginTop: 12 }}>
            <OptionRow letter="A" text="Pilihan biasa" />
            <OptionRow
              letter="B"
              text="Pilihan aktif"
              state={selected === "B" ? "selected" : "idle"}
              onPress={() => setSelected("B")}
            />
            <OptionRow letter="C" text="Jawaban benar" state="correct" />
            <OptionRow letter="D" text="Jawaban salah" state="wrong" />
          </View>
        </View>

        <View>
          <SectionLabel>Chip</SectionLabel>
          <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
            <Chip label="Semua" selected />
            <Chip label="Petrofisika" onPress={() => {}} />
            <Chip label="Tajwid" onPress={() => {}} />
          </View>
        </View>

        <View>
          <SectionLabel>Input</SectionLabel>
          <View style={{ gap: 12 }}>
            <InkInput label="Email" value={text} onChangeText={setText} placeholder="nama@email.com" keyboardType="email-address" />
            <InkInput
              label="Kata sandi"
              value="rahasia123"
              secureTextEntry={secure}
              onToggleSecure={() => setSecure((v) => !v)}
              note="Minimal 8 karakter."
            />
            <InkInput label="Email" value="salah" onChangeText={() => {}} error="Format email tidak valid." />
            <InkInput label="Hanya baca" value="yuwan@email.com" editable={false} />
          </View>
        </View>

        <View>
          <SectionLabel>Pengaturan</SectionLabel>
          <InkCard contentStyle={{ paddingHorizontal: 14 }}>
            <ListRow label="Statistik belajar" icon="bar-chart-2" onPress={() => {}} />
            <ListRow label="Pengingat harian" icon="bell" sub="Aktif, 19.00" right={<InkToggle value={toggle} onValueChange={setToggle} label="Pengingat harian" />} />
            <ListRow label="Pusat bantuan" icon="help-circle" onPress={() => {}} last />
          </InkCard>
        </View>

        <View style={{ gap: 12 }}>
          <SectionLabel>Dialog</SectionLabel>
          <InkButton label="Buka dialog" variant="secondary" onPress={() => setDialog(true)} />
        </View>

        <InkDialog
          visible={dialog}
          title="Hapus cache?"
          message="Data sementara akan dihapus. Progres belajarmu tetap aman."
          confirmLabel="Hapus"
          onConfirm={() => setDialog(false)}
          onCancel={() => setDialog(false)}
        />
      </View>
    </ScreenShell>
  );
}
