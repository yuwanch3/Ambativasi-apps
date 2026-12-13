import React from "react";
import { Image, View } from "react-native";

import { useInk } from "../../src/theme/useInk";
import { Icon } from "./Icon";

type Props = {
  /** URL foto profil; null/undefined memakai ikon pengguna bawaan. */
  photo?: string | null;
  size?: number;
  borderWidth?: number;
};

/** Foto profil bulat dengan garis Tinta; jatuh ke ikon pengguna bila kosong. */
export function UserAvatar({ photo, size = 48, borderWidth = 2 }: Props) {
  const { palette } = useInk();
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        borderWidth,
        borderColor: palette.ink,
        backgroundColor: palette.white,
        overflow: "hidden",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {photo ? (
        <Image source={{ uri: photo }} style={{ width: "100%", height: "100%" }} resizeMode="cover" />
      ) : (
        <Icon name="user" size={Math.round(size * 0.5)} color={palette.mute} />
      )}
    </View>
  );
}
