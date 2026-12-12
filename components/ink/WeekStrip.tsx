import React from "react";
import { StyleProp, Text, View, ViewStyle } from "react-native";

import { useInk } from "../../src/theme/useInk";
import { Icon } from "./Icon";

export type WeekDay = { date: string; active: boolean };

type Props = {
  days: WeekDay[];
  labels: string[];
  style?: StyleProp<ViewStyle>;
};

/** Tujuh hari: selesai = vermilion + centang, hari ini = mark garis putus-putus. */
export function WeekStrip({ days, labels, style }: Props) {
  const { palette, font } = useInk();
  const today = new Date().toISOString().slice(0, 10);

  return (
    <View style={[{ flexDirection: "row", justifyContent: "space-between" }, style]}>
      {days.map((day, i) => {
        const isToday = day.date === today;
        return (
          <View key={day.date} style={{ alignItems: "center", gap: 6, minWidth: 36 }}>
            <View
              style={{
                width: 38,
                height: 38,
                borderRadius: 19,
                borderWidth: 2,
                borderColor: palette.ink,
                borderStyle: isToday && !day.active ? "dashed" : "solid",
                backgroundColor: day.active
                  ? palette.vermilion
                  : isToday
                    ? palette.mark
                    : palette.white,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {day.active ? <Icon name="check" size={18} color={palette.ink} /> : null}
            </View>
            <Text
              style={{
                fontSize: 12,
                color: palette.mute,
                fontFamily: isToday ? font.bodyBold : font.body,
              }}
            >
              {labels[i] ?? ""}
            </Text>
          </View>
        );
      })}
    </View>
  );
}
