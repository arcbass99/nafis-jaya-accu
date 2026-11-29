export const services = [
  {
    title: "Jual Aki Mobil & Motor",
    description:
      "Bantu pilih aki sesuai kendaraan, kebutuhan, dan budget. Stok serta harga dikonfirmasi langsung agar informasinya tetap akurat.",
    icon: "battery",
    badge: "Aki Baru",
    accent: "is-cyan",
    ctaLabel: "Buka Katalog Aki",
    ctaHref: "/home/pesan-aki",
  },
  {
    title: "Setrum / Cas Aki",
    description:
      "Untuk aki yang masih memungkinkan dicek dan diisi ulang. Cocok saat aki melemah, tetapi belum tentu harus langsung diganti.",
    icon: "zap",
    badge: "Cas & Cek",
    accent: "is-amber",
    ctaLabel: "Booking Setrum",
    ctaHref: "/?tab=setrum",
  },
  {
    title: "Tukar Tambah Aki",
    description:
      "Aki lama bisa dikonsultasikan untuk opsi tukar tambah. Ketentuan menyesuaikan kondisi aki dan stok yang tersedia.",
    icon: "refresh",
    badge: "Tukar Aki",
    accent: "is-cyan",
    ctaLabel: "Cek Tipe Aki",
    ctaHref: "/home/pesan-aki",
  },
  {
    title: "Perlengkapan Aki",
    description:
      "Tersedia air aki, air zuur, clamp aki, kabel aki, dan kebutuhan kecil lain seputar aki kendaraan.",
    icon: "wrench",
    badge: "Aksesori",
    accent: "is-green",
    ctaLabel: "Pilih Perlengkapan",
    ctaHref: "/?tab=perlengkapan",
  },
] as const;
