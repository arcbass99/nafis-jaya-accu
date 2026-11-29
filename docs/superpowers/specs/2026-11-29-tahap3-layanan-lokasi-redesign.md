# Tahap 3 — Redesign `/home/layanan`, `/home/lokasi`, Verifikasi Google Search Console, & Mobile-First Harmonization

**Date:** 2026-11-29
**Status:** Draft (Pending Builder Check & User Approval)
**Scope:** Sitemap `/home/layanan`, `/home/lokasi`, verifikasi Google `public/google41d246e98420bdc6.html`, deep-link ringan ke `/`, dan harmonisasi mobile-first seluruh rute (`/`, `/home`, `/home/pesan-aki`, `/home/layanan`, `/home/lokasi`).

---

## 1. Intent, Goals, & Constraints

### Intent
Menyelesaikan perombakan seluruh halaman `/home/*` dengan gaya **Dark Mode bersih (tanpa kotak berlapis & tanpa tombol WA berlebih)** sekaligus memastikan pengalaman **mobile-first** konsisten di seluruh rute sitemap, plus menambahkan file verifikasi kepemilikan Google Search Console di root situs.

### Goals
1. **Verifikasi Google Search Console:** Menyajikan file statis `public/google41d246e98420bdc6.html` dengan isi persis `google-site-verification: google41d246e98420bdc6.html` agar dapat diakses pada `/google41d246e98420bdc6.html`.
2. **Redesign `/home/layanan` (Opsi 1 — Bersih + Aksi Cepat):**
   - Menghapus kotak-di-dalam-kotak `.service-overview` / `.service-overview-grid`, menggantinya dengan strip info operasional datar (`STORE_HOURS`, `SERVICE_AREA`, `Cek & pasang di toko`).
   - Memperbarui 4 kartu layanan (`Jual Aki Mobil & Motor`, `Setrum / Cas Aki`, `Tukar Tambah Aki`, `Perlengkapan Aki`) memakai bahasa visual kartu Dark Mode `/home/pesan-aki` (aksen garis atas 2px berbeda warna per layanan, tipografi `>= 0.875rem`, daftar perataan `grid-template-rows: subgrid` dengan fallback eksplisit) dan CTA terarah per layanan (ke `/home/pesan-aki` atau `/?tab=setrum` / `/?tab=perlengkapan`) tanpa menambah tombol WhatsApp baru.
3. **Redesign `/home/lokasi` (Opsi 1 — Dark Map + Kartu Toko Praktis):**
   - Menyeragamkan peta Leaflet di `/home/lokasi` memakai tile gelap (`filter: invert(100%) hue-rotate(180deg) brightness(92%) contrast(88%) saturate(85%)`), kontrol zoom gelap, popup gelap, dan atribusi gelap seperti pada `InteractiveWizard.css`.
   - Menambahkan badge status buka (`status-live-dot` + `Buka 06.00-21.00`), tombol **Salin Koordinat** (`STORE_COORDINATES.dms` via `navigator.clipboard` dengan konfirmasi `aria-live="polite"` dan fallback aman saat clipboard diblokir), CTA utama `Buka Google Maps` (`min-block-size: 2.65rem`), serta tautan sekunder tenang ke `/home/layanan`.
4. **Harmonisasi Mobile-First & Aksesibilitas Seluruh Sitemap:**
   - Memastikan setiap halaman mandiri (`/home/pesan-aki`, `/home/layanan`, `/home/lokasi`) memakai satu `<h1>` utama di dalam `<main>` (bukan `<h2>` yatim) agar hirarki heading konsisten.
   - Menghapus override font kecil pada `@media (max-width: 1024px)` untuk `.hero-lead`, merapikan `.services-grid` (`repeat(2, minmax(0, 1fr))` pada desktop/tablet `>= 640px` dan `1fr` lega di mobile `< 640px`), mematikan animasi `.marker-pulse` serta transform hover pada `@media (prefers-reduced-motion: reduce)`, dan memastikan target sentuh minimal (`min-block-size >= 2.25rem`–`2.65rem`).

### Non-Goals & Anti-Goals
- **Non-Goal:** Tidak mengubah skema data 36 aki (`src/data/batteries.ts`), logika pencarian (`src/lib/battery-search.ts`), maupun pembuat pesan WhatsApp (`src/lib/whatsapp.ts`).
- **Non-Goal:** Tidak menambah fitur API server, backend database, atau formulir kontak baru.
- **Anti-Goal:** Jangan mengembalikan spam tombol WhatsApp atau nested card borders ("kotak di dalam kotak"). Tombol WA tetap terbatas pada navigasi/header dan drawer keranjang `/home/pesan-aki` atau wizard `/`.

---

## 2. Approaches Considered

### Opsi 1 — Redesign Lengkap Selaras & Aksi Terarah (Dipilih User)
- Menyatukan gaya kartu `/home/layanan` dengan `/home/pesan-aki`, menyeragamkan dark Leaflet map di `/home/lokasi` dengan `/` sekaligus menambah fitur praktis **Salin Koordinat** & badge jam buka, menghubungkan CTA `Setrum` / `Perlengkapan` ke wizard `/` lewat query `?tab=`, serta merapikan hierarki heading + responsivitas mobile-first lintas rute.
- **Trade-off:** Menyentuh beberapa komponen ringan (`ServicesSection.tsx`, `LocationMap.tsx`, `InteractiveWizard.tsx`, `BatterySearch.tsx`) beserta `globals.css`, namun hasil akhir antar semua 5 rute terasa seperti satu aplikasi olshop yang menyatu.

### Opsi 2 — Minimal Style Polish (Ditolak)
- Hanya menambahkan filter tile gelap di `.map-shell`, membesarkan font, dan menghapus `.service-overview`.
- **Trade-off:** Lebih sedikit edit TSX, tetapi kartu layanan tetap pasif (tidak membantu pengguna langsung booking setrum/beli perlengkapan) dan `/home/lokasi` tidak memiliki fitur salin koordinat.

---

## 3. Architectural & Component Decisions

### 3.1 File Verifikasi Google Search Console
- Buat file statis `public/google41d246e98420bdc6.html` dengan isi persis:
  `google-site-verification: google41d246e98420bdc6.html`
- Sumber asli dari `c:\Users\Muhammad Nafis\Downloads\google41d246e98420bdc6 (2).html` yang memiliki sufiks `(2)` akibat unduhan ganda; nama file kanonis wajib `google41d246e98420bdc6.html` sesuai isi verifikasinya.

### 3.2 `src/data/services.ts` & `src/components/ServicesSection.tsx` (`/home/layanan`)
- Perluas tiap entri di `src/data/services.ts` dengan metadata aksi terarah & aksen warna tanpa merusak properti lama (`title`, `description`, `icon`):
  - `accent`: `"cyan" | "amber" | "green" | "blue"` (dipetakan ke class `.is-cyan`, `.is-amber`, `.is-green`)
  - `badge`: label singkat kategori (mis. `"Aki Baru"`, `"Cas & Cek"`, `"Tukar Aki"`, `"Aksesori"`)
  - `ctaLabel` & `ctaHref`:
    - `Jual Aki Mobil & Motor` → `"Buka Katalog Aki"` → `/home/pesan-aki`
    - `Setrum / Cas Aki` → `"Booking Setrum"` → `/?tab=setrum`
    - `Tukar Tambah Aki` → `"Cek Tipe Aki"` → `/home/pesan-aki`
    - `Perlengkapan Aki` → `"Pilih Perlengkapan"` → `/?tab=perlengkapan`
- Di `ServicesSection.tsx`:
  - Ubah `#services-title` menjadi `<h1>` agar halaman memiliki landmark heading utama tunggal.
  - Ganti `.service-overview.glass-panel` (panel + 3 sub-card bersarang) menjadi daftar info datar `.service-facts` (`<ul className="service-facts">` dengan 3 item ringkas: `Buka Setiap Hari • 06.00-21.00`, `Area • Surabaya, Sidoarjo, dan sekitarnya`, `Cek & Pasang di Toko`).
  - Render `.services-grid` berisi 4 `<article className={cn("service-card", accentClass)}>` tanpa `.glass-card` berlapis; tiap kartu memakai grid rows subgrid (`top badge/icon` → `title` → `description` → `Link` aksi `.service-cta`).
  - Pertahankan `.service-note` ringkas sebagai catatan konfirmasi stok/harga ke admin tanpa kotak berat.

### 3.3 `src/components/InteractiveWizard.tsx` (Deep-link `?tab=`)
- Di `useEffect` inisialisasi klien yang sudah ada (dalam `setTimeout(..., 0)` agar aman terhadap SSR hydration & aturan React 19 `set-state-in-effect`), baca `new URLSearchParams(window.location.search).get("tab")`. Jika nilainya `"pesan"`, `"setrum"`, atau `"perlengkapan"`, set `mainCategory` ke nilai tersebut. Tanpa parameter valid, default tetap `"pesan"`.

### 3.4 `src/components/LocationMap.tsx` (`/home/lokasi`)
- Ubah `#location-title` menjadi `<h1>` dan beri teks subjudul yang ringkas.
- Susun `.location-grid` (`1.2fr 0.8fr` desktop, `1fr` mobile dengan peta berada di atas kartu pada mobile untuk pengalaman mobile-first).
- Di `.location-card`:
  - Render pill status buka (`.hero-status-pill` dengan `.status-live-dot` + `Buka 06.00-21.00`) + judul `Nafis Jaya Accu`.
  - Render daftar info bersih (`STORE_HOURS`, `SERVICE_AREA`, dan koordinat `STORE_COORDINATES.dms`).
  - Tambahkan tombol `Salin Koordinat` (`type="button"`, `onClick` menyalin `${STORE_COORDINATES.lat}, ${STORE_COORDINATES.lng}`, menampilkan feedback visual `"Tersalin!"` selama ~2 detik disertai `<span className="sr-only" aria-live="polite">`) dengan fallback aman bila `navigator.clipboard` tidak tersedia.
  - Pertahankan tombol utama `Buka Google Maps` (`GOOGLE_MAPS_URL`) dan satu link teks tenang ke `/home/layanan`.

### 3.5 Mobile-First Harmonization & `src/app/globals.css` (`src/components/BatterySearch.tsx`)
- Ubah `#search-title` di `BatterySearch.tsx` menjadi `<h1>` (menggantikan `<h2>`) supaya seluruh 5 halaman memiliki `<h1>` tunggal; pertahankan style visual `.catalog-head h1` identik.
- Di `src/app/globals.css`:
  - Terapkan dark-mode Leaflet styling pada `.map-shell` (`.leaflet-tile-pane`, `.leaflet-control-zoom`, `.leaflet-control-attribution`, `.leaflet-popup-content-wrapper`, `.leaflet-popup-tip`, latar `--bg-subtle`) sama seperti `InteractiveWizard.css`.
  - Hapus override `.hero-lead { font-size: 0.75rem; }` di `@media (max-width: 1024px)` agar keterbacaan minimal `0.875rem` terjaga di tablet maupun mobile.
  - Perbarui `.services-grid` menjadi `repeat(2, minmax(0, 1fr))` di desktop/tablet (`>= 640px`) dan `1fr` di mobile (`< 640px`), gunakan `subgrid` dengan fallback `grid-template-rows: auto auto 1fr auto` pada `.service-card`, dan pastikan tombol/link memakai `min-block-size` (bukan fixed `height`).
  - Pastikan `.map-shell` memakai `block-size: clamp(14rem, 32vw, 21rem);` pada desktop dan `min-block-size: 14rem;` pada mobile.
  - Tambahkan `.marker-pulse` (`animation: none;`) dan `.service-card`, `.battery-card`, `.highlight-card` (`transition: none;`) ke blok `@media (prefers-reduced-motion: reduce)`.

---

## 4. Verification Strategy
1. **Static & Verification File Check:** Pastikan `public/google41d246e98420bdc6.html` eksis dengan isi persis `google-site-verification: google41d246e98420bdc6.html`.
2. **Unit & SSR Tests:**
   - Perbarui/tambah test di [tests/interactive-wizard.test.mjs](file:///c:/Users/Muhammad%20Nafis/My%20WEB%20vs%20code/nafis-jaya-accu/tests/interactive-wizard.test.mjs) (support `?tab=`) dan [tests/tahap2-pesan-aki.test.mjs](file:///c:/Users/Muhammad%20Nafis/My%20WEB%20vs%20code/nafis-jaya-accu/tests/tahap2-pesan-aki.test.mjs) (`<h1>` pada `#search-title`).
   - Buat [tests/tahap3-layanan-lokasi.test.mjs](file:///c:/Users/Muhammad%20Nafis/My%20WEB%20vs%20code/nafis-jaya-accu/tests/tahap3-layanan-lokasi.test.mjs) untuk memverifikasi markup SSR `ServicesSection`, `LocationMap`, `public/google41d246e98420bdc6.html`, dan kontrak CSS dark Leaflet + mobile-first grid + reduced motion.
3. **Quality Gates:** `node --test tests/*.test.mjs`, `npm run typecheck`, `npm run lint`. (Dan `npm run build` jika diizinkan akses jaringan font Google atau dicek secara eksplisit.)
