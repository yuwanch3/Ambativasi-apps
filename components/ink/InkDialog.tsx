import React from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";

import { useLanguage } from "../../context/LanguageContext";
import { useInk } from "../../src/theme/useInk";
import { InkButton } from "./InkButton";
import { InkShadow } from "./InkShadow";

type Props = {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
};

/** Dialog konfirmasi Tinta, dipakai untuk Hapus cache dan Keluar. */
export function InkDialog({
  visible,
  title,
  message,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
  loading,
}: Props) {
  const { palette, radius, font, overlay } = useInk();
  const { tr } = useLanguage();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel} statusBarTranslucent>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={tr("Tutup dialog", "Close dialog")}
        onPress={onCancel}
        style={[StyleSheet.absoluteFill, { backgroundColor: overlay, justifyContent: "center", padding: 24 }]}
      >
        <Pressable onPress={(e) => e.stopPropagation()}>
          <InkShadow offset={4} radius={radius.xl}>
            <View
              style={{
                backgroundColor: palette.paper,
                borderWidth: 2,
                borderColor: palette.ink,
                borderRadius: radius.xl,
                padding: 20,
                gap: 12,
              }}
            >
              <Text style={{ color: palette.ink, fontFamily: font.display, fontSize: 22 }}>{title}</Text>
              <Text style={{ color: palette.mute, fontFamily: font.body, fontSize: 15, lineHeight: 22 }}>
                {message}
              </Text>
              <View style={{ flexDirection: "row", gap: 10, marginTop: 8 }}>
                <InkButton
                  label={cancelLabel ?? tr("Batal", "Cancel")}
                  variant="secondary"
                  onPress={onCancel}
                  small
                  style={{ flex: 1 }}
                />
                <InkButton
                  label={confirmLabel ?? tr("Ya", "Yes")}
                  onPress={onConfirm}
                  loading={loading}
                  small
                  style={{ flex: 1 }}
                />
              </View>
            </View>
          </InkShadow>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
