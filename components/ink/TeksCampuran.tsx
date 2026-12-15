import React from "react";
import { StyleProp, Text, TextStyle } from "react-native";

import { useInk } from "../../src/theme/useInk";

/**
 * Huruf Arab beserta harakat, angka Arab, dan tanda baca khususnya.
 * Dipakai untuk memisahkan potongan Arab dari teks biasa.
 */
const POLA_ARAB = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]+/g;

/** Aksara selain Arab yang menandakan teks masih campuran. */
const HURUF_NON_ARAB =
  /[A-Za-z\u00C0-\u024F\u0370-\u03FF\u0400-\u04FF\u3040-\u30FF\u3400-\u9FFF\uAC00-\uD7AF]/;

type Props = {
  teks: string;
  /** Gaya teks biasa (ukuran, warna, font). */
  style?: StyleProp<TextStyle>;
  /** Penyesuaian khusus potongan Arab inline, mis. ukuran huruf. */
  gayaArab?: StyleProp<TextStyle>;
  numberOfLines?: number;
};

/**
 * Teks campuran Indonesia/Arab:
 * - Kalimat biasa tetap satu paragraf rata kiri; potongan Arab tampil inline
 *   dengan font Arab dan arah RTL-nya sendiri, tanpa memecah kalimat.
 * - Bila isinya Arab semua, teks rata kanan dan RTL.
 * - Teks tanpa Arab tidak diubah sama sekali.
 */
export function TeksCampuran({ teks, style, gayaArab, numberOfLines }: Props) {
  const { font } = useInk();

  if (!new RegExp(POLA_ARAB.source).test(teks)) {
    return (
      <Text style={style} numberOfLines={numberOfLines}>
        {teks}
      </Text>
    );
  }

  const sisa = teks.replace(new RegExp(POLA_ARAB.source, "g"), " ");
  const hanyaArab = !HURUF_NON_ARAB.test(sisa);

  if (hanyaArab) {
    return (
      <Text
        numberOfLines={numberOfLines}
        style={[
          style,
          { fontFamily: font.arab, textAlign: "right", writingDirection: "rtl" },
          gayaArab,
        ]}
      >
        {teks}
      </Text>
    );
  }

  const potongan = teks.split(new RegExp(`(${POLA_ARAB.source})`, "g"));

  return (
    <Text style={style} numberOfLines={numberOfLines}>
      {potongan.map((bagian, index) =>
        index % 2 === 1 ? (
          <Text key={index} style={[{ fontFamily: font.arab, writingDirection: "rtl" }, gayaArab]}>
            {bagian}
          </Text>
        ) : (
          bagian
        ),
      )}
    </Text>
  );
}
