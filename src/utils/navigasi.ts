import type { Href, useRouter } from "expo-router";

type Router = ReturnType<typeof useRouter>;

/**
 * Bersihkan riwayat lalu ganti layar saat ini.
 *
 * Dipakai saat pindah antar kelompok layar (login, logout, keluar aplikasi)
 * supaya tombol back tidak membuka kembali layar lama dan tidak terjadi
 * tumpukan layar yang berulang.
 */
export function gantiBersih(router: Router, href: Href) {
  if (router.canDismiss()) {
    router.dismissAll();
  }
  router.replace(href);
}

/** Kembali ke layar Masuk dengan riwayat yang sudah dibersihkan. */
export function keLogin(router: Router) {
  gantiBersih(router, "/auth/login");
}

/** Kembali satu layar; bila tidak ada riwayat, ganti ke fallback. */
export function kembaliAtau(router: Router, fallback: Href) {
  if (router.canGoBack()) {
    router.back();
    return;
  }
  router.replace(fallback);
}
