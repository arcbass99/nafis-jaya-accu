# Tahap 3 — Redesign `/home/layanan`, `/home/lokasi`, Google Verification, & Mobile-First Harmonization Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Menyelesaikan redesign Dark Mode bersih & mobile-first untuk `/home/layanan` dan `/home/lokasi`, menambahkan file verifikasi Google Search Console `public/google41d246e98420bdc6.html`, menambahkan deep-link `?tab=` ke wizard `/`, serta menyeragamkan hierarki `<h1>` dan responsivitas mobile lintas seluruh sitemap.

**Architecture:** Menambahkan file statis Google verification di `public/`, memperluas data layanan di `src/data/services.ts` dengan metadata aksen/CTA untuk kartu subgrid di `ServicesSection.tsx`, membaca query `?tab=` secara hydration-safe di `InteractiveWizard.tsx`, menambahkan fitur salin koordinat + badge jam buka di `LocationMap.tsx`, serta menyatukan styling dark Leaflet map, layout mobile-first layanan/lokasi, dan `prefers-reduced-motion` di `src/app/globals.css`.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, CSS Custom Properties (`src/app/globals.css`), `lucide-react`, Leaflet (`react-leaflet`), Node 24 native test runner (`node --test`).

**Spec:** [2026-11-29-tahap3-layanan-lokasi-redesign.md](file:///c:/Users/Muhammad%20Nafis/My%20WEB%20vs%20code/nafis-jaya-accu/docs/superpowers/specs/2026-11-29-tahap3-layanan-lokasi-redesign.md)

## Global Constraints
- Mempertahankan skema 36 aki (`src/data/batteries.ts`), logika pencarian (`src/lib/battery-search.ts`), dan format pesan WhatsApp (`src/lib/whatsapp.ts`) tanpa perubahan.
- Dilarang menambah tombol WhatsApp baru maupun mengembalikan nested box borders (`.service-overview` / kotak di dalam kotak).
- Nama file verifikasi Google wajib kanonis `public/google41d246e98420bdc6.html` dengan isi persis `google-site-verification: google41d246e98420bdc6.html`.
- Mematuhi `modern-web-guidance`: satu `<h1>` per halaman, `min-block-size` (bukan fixed `height` pada kontrol teks), `grid-template-rows: subgrid` dengan fallback eksplisit, dan `prefers-reduced-motion: reduce`.
- Menjaga seluruh gate `node --test`, `npm run typecheck`, dan `npm run lint` keluar dengan kode `0`.

## Review Focus
- **Canonical Google Search Console file:** `public/google41d246e98420bdc6.html` harus memiliki nama tanpa sufiks `(2)` dan isi tepat 1 baris `google-site-verification: google41d246e98420bdc6.html` tanpa tag HTML tambahan.
- **Hydration-safe & invalid-safe `?tab=` deep-link (`InteractiveWizard.tsx`):** Query `/?tab=setrum` atau `/?tab=perlengkapan` harus mengaktifkan tab sesuai saat mount klien tanpa SSR mismatch maupun error ESLint `react-hooks/set-state-in-effect`, sementara nilai tidak valid (`?tab=invalid`) tetap jatuh aman ke `"pesan"`.
- **Safe clipboard copy with live-region & timer cleanup (`LocationMap.tsx`):** Menekan `Salin Koordinat` ketika `navigator.clipboard` tidak tersedia atau menolak promise tidak boleh memicu unhandled rejection; status konfirmasi tampil di DOM dengan `aria-live="polite"` dan timer reset dibersihkan saat unmount.
- **Single `<h1>` outline & zero WA spam:** Halaman `/home/pesan-aki`, `/home/layanan`, dan `/home/lokasi` masing-masing merender `<h1>` utama (bukan `<h2>` yatim), tanpa `.service-overview` bersarang dan tanpa tautan `wa.me` baru di dalam komponen layanan/lokasi.
- **Mobile-first grid, dark Leaflet map, & reduced-motion:** `.services-grid` memakai `2` kolom (`>= 640px`) dan `1` kolom (`< 640px`), `.map-shell` menerapkan dark tile filter & kontrol Leaflet gelap, `.hero-lead` pada `<= 1024px` tidak mengecil ke `0.75rem`, dan `.marker-pulse` serta transisi kartu berhenti di `@media (prefers-reduced-motion: reduce)`.

---

### Task 1: Tambah Verifikasi Google Search Console & Deep-Link `?tab=` di Wizard (`/`)

**Files:**
- Create: `public/google41d246e98420bdc6.html`
- Modify: `src/components/InteractiveWizard.tsx:52-85`
- Create: `tests/tahap3-layanan-lokasi.test.mjs`
- Modify: `tests/interactive-wizard.test.mjs`

**Interfaces:**
- Produces:
  - Static route file `public/google41d246e98420bdc6.html` served at `/google41d246e98420bdc6.html`.
  - `InteractiveWizard` supports URL query `?tab=pesan|setrum|perlengkapan` consumed by `/home/layanan` CTA links (`/?tab=setrum`, `/?tab=perlengkapan`).

- [ ] **Step 1: Tulis RED tests di `tests/tahap3-layanan-lokasi.test.mjs` dan `tests/interactive-wizard.test.mjs`**

Uji:
1. `public/google41d246e98420bdc6.html` ada dan `.trim()`-nya sama persis dengan `"google-site-verification: google41d246e98420bdc6.html"`.
2. Source `src/components/InteractiveWizard.tsx` membaca `URLSearchParams(window.location.search).get("tab")` di dalam `useEffect` `setTimeout` yang sudah ada dan memvalidasi nilai hanya terhadap `"pesan" | "setrum" | "perlengkapan"` sebelum memanggil `setMainCategory`.

- [ ] **Step 2: Jalankan test untuk memastikan RED**

Run: `node --test tests/tahap3-layanan-lokasi.test.mjs tests/interactive-wizard.test.mjs`
Expected: FAIL pada kedua assertion baru Task 1.

- [ ] **Step 3: Buat `public/google41d246e98420bdc6.html` dan perbarui `src/components/InteractiveWizard.tsx`**

- Tulis `public/google41d246e98420bdc6.html` dengan isi persis `google-site-verification: google41d246e98420bdc6.html`.
- Di `src/components/InteractiveWizard.tsx` dalam callback `setTimeout` pada `useEffect` mount, baca `tabParam = new URLSearchParams(window.location.search).get("tab")` dan panggil `setMainCategory(tabParam)` hanya jika `tabParam === "pesan" || tabParam === "setrum" || tabParam === "perlengkapan"`.

- [ ] **Step 4: Jalankan test Task 1, lint, dan typecheck (GREEN)**

Run: `node --test tests/tahap3-layanan-lokasi.test.mjs tests/interactive-wizard.test.mjs ; npm run lint ; npm run typecheck`
Expected: Semua test PASS, ESLint & TSC exit 0.

---

### Task 2: Redesign `/home/layanan` (`src/data/services.ts`, `src/components/ServicesSection.tsx`)

**Files:**
- Modify: `src/data/services.ts:1-26`
- Modify: `src/components/ServicesSection.tsx:1-85`
- Test: `tests/tahap3-layanan-lokasi.test.mjs`

**Interfaces:**
- Consumes: `/?tab=setrum` and `/?tab=perlengkapan` from Task 1, `/home/pesan-aki`, `STORE_HOURS`, `SERVICE_AREA` from `@/lib/constants`.
- Produces:
  - `services` items in `src/data/services.ts` with `title`, `description`, `icon`, `badge`, `accent` (`"is-cyan" | "is-amber" | "is-green"`), `ctaLabel`, `ctaHref`.
  - Clean DOM classes in `ServicesSection.tsx`: `.service-facts`, `.services-grid`, `.service-card` (`.is-cyan` / `.is-amber` / `.is-green`), `.service-card-top`, `.service-badge`, `.service-cta`, `.service-note`, and single `<h1 id="services-title">`.

- [ ] **Step 1: Tambahkan RED tests untuk `ServicesSection` di `tests/tahap3-layanan-lokasi.test.mjs`**

Uji HTML SSR `ServicesSection`:
1. Menggunakan `<h1 id="services-title">Layanan Aki Nafis Jaya Accu</h1>` (bukan `<h2>`).
2. Tidak mengandung `.service-overview` / `.service-overview-grid` / `.glass-card`, serta tidak menambah link `wa.me`.
3. Merender `<ul class="service-facts"` dengan 3 `<li>` info operasional (`06.00-21.00`, `Surabaya, Sidoarjo, dan sekitarnya`, `Cek & pasang di toko`).
4. Merender 4 `<article class="service-card ...">` yang masing-masing memuat `.service-badge` dan `.service-cta` mengarah ke `/home/pesan-aki`, `/?tab=setrum`, `/home/pesan-aki`, dan `/?tab=perlengkapan`.

- [ ] **Step 2: Jalankan test untuk melihat gagal (RED)**

Run: `node --test tests/tahap3-layanan-lokasi.test.mjs`
Expected: FAIL pada test Task 2; test Task 1 tetap PASS.

- [ ] **Step 3: Implementasikan `src/data/services.ts` dan `src/components/ServicesSection.tsx`**

- Tambahkan `badge`, `accent`, `ctaLabel`, `ctaHref` pada 4 item di `src/data/services.ts`.
- Perbarui `ServicesSection.tsx` dengan `<h1 id="services-title">`, `<ul className="service-facts">`, 4 `.service-card` beraksen warna (`.is-cyan`, `.is-amber`, `.is-green`) berisi ikon + badge, judul, deskripsi, dan `<Link className="service-cta">`, serta `.service-note` ringkas di bawah tanpa `.glass-panel` berat.

- [ ] **Step 4: Jalankan test, lint, dan typecheck (GREEN)**

Run: `node --test tests/tahap3-layanan-lokasi.test.mjs ; npm run lint ; npm run typecheck`
Expected: Task 1–2 PASS, ESLint & TSC exit 0.

---

### Task 3: Redesign `/home/lokasi` (`src/components/LocationMap.tsx`)

**Files:**
- Modify: `src/components/LocationMap.tsx:1-64`
- Test: `tests/tahap3-layanan-lokasi.test.mjs`

**Interfaces:**
- Consumes: `BUSINESS_NAME`, `GOOGLE_MAPS_URL`, `SERVICE_AREA`, `STORE_COORDINATES`, `STORE_HOURS` from `@/lib/constants`; dynamic `LeafletMap`.
- Produces:
  - Single `<h1 id="location-title">`, `.location-grid`, `.map-shell`, `.location-card`, `.location-status` (`.status-live-dot`), `.location-info` (hours, area, `STORE_COORDINATES.dms`), `.location-copy-btn` (`Salin Koordinat` + `aria-live="polite"`), `.location-actions` (`Buka Google Maps` + secondary link `/home/layanan`).

- [ ] **Step 1: Tambahkan RED tests untuk `LocationMap` di `tests/tahap3-layanan-lokasi.test.mjs`**

Uji HTML SSR & source `LocationMap`:
1. Merender `<h1 id="location-title">Lokasi Nafis Jaya Accu</h1>` (bukan `<h2>`).
2. Memuat `.status-live-dot`, `06.00-21.00`, `STORE_COORDINATES.dms`, tombol `type="button"` `.location-copy-btn` (`Salin Koordinat`), status `aria-live="polite"`, tautan `GOOGLE_MAPS_URL` (`Buka Google Maps`), dan tautan tenang ke `/home/layanan`.
3. Tidak menambah link `wa.me` baru.
4. Source `LocationMap.tsx` menjaga `navigator.clipboard?.writeText` dalam `try/catch` dan membersihkan timer reset di `useEffect` cleanup.

- [ ] **Step 2: Jalankan test untuk melihat gagal (RED)**

Run: `node --test tests/tahap3-layanan-lokasi.test.mjs`
Expected: FAIL pada test Task 3; Task 1–2 PASS.

- [ ] **Step 3: Implementasikan `src/components/LocationMap.tsx`**

- Ubah `#location-title` menjadi `<h1>`, tambahkan state `copyState: "idle" | "copied" | "failed"` dengan `useRef<number | null>` untuk membersihkan timeout saat unmount.
- Implementasikan `handleCopyCoords` dengan `try { await navigator.clipboard.writeText(`${STORE_COORDINATES.lat}, ${STORE_COORDINATES.lng}`); ... } catch { setCopyState("failed"); }`.
- Render status pill buka, info lokasi + koordinat `STORE_COORDINATES.dms`, tombol `.location-copy-btn` + `<span className="sr-only" aria-live="polite">`, tombol utama `Buka Google Maps`, dan tautan sekunder `/home/layanan`.

- [ ] **Step 4: Jalankan test, lint, dan typecheck (GREEN)**

Run: `node --test tests/tahap3-layanan-lokasi.test.mjs ; npm run lint ; npm run typecheck`
Expected: Task 1–3 PASS, ESLint & TSC exit 0.

---

### Task 4: Harmonisasi Mobile-First, Single `<h1>` di `/home/pesan-aki`, & Styling Dark Map + Layanan (`src/components/BatterySearch.tsx`, `src/app/globals.css`)

**Files:**
- Modify: `src/components/BatterySearch.tsx:180-195`
- Modify: `src/app/globals.css:750-775,1625-1865,2240-2475`
- Test: `tests/tahap2-pesan-aki.test.mjs`, `tests/tahap3-layanan-lokasi.test.mjs`

**Interfaces:**
- Consumes class names produced in Tasks 2 & 3: `.service-facts`, `.services-grid`, `.service-card` (`.is-cyan`, `.is-amber`, `.is-green`), `.service-card-top`, `.service-badge`, `.service-cta`, `.service-note`, `.location-grid`, `.map-shell`, `.location-card`, `.location-status`, `.location-copy-btn`, `.location-actions`, `.location-secondary-link`, and `.catalog-head h1`.

- [ ] **Step 1: Tambahkan RED tests kontrak `<h1>` & CSS mobile-first di `tests/tahap2-pesan-aki.test.mjs` dan `tests/tahap3-layanan-lokasi.test.mjs`**

Verifikasi:
1. `BatterySearch` merender `<h1 id="search-title">Katalog Aki</h1>`.
2. `src/app/globals.css`:
   - Tidak menyisakan rule `.service-overview` / `.service-overview-grid` lama.
   - `.services-grid` memakai `grid-template-columns: repeat(2, minmax(0, 1fr))` dan pada `@media (max-width: 640px)` memakai `grid-template-columns: 1fr;`.
   - `.service-card` memakai `grid-template-rows: subgrid;` dengan fallback eksplisit, aksen `border-top` `.is-cyan` / `.is-amber` / `.is-green`, dan `min-width: 0;`.
   - `.map-shell .leaflet-tile-pane` memakai `filter: invert(100%)` plus dark `.leaflet-control-zoom` & `.leaflet-popup-content-wrapper`.
   - `.location-actions .btn` dan `.location-copy-btn` memakai `min-block-size` (bukan fixed `height`).
   - `.hero-lead` pada `@media (max-width: 1024px)` tidak diturunkan ke `0.75rem`.
   - `@media (prefers-reduced-motion: reduce)` mencakup `.marker-pulse` (`animation: none;`) serta `.service-card` dan `.battery-card` (`transition: none;`).

- [ ] **Step 2: Jalankan test untuk melihat gagal (RED)**

Run: `node --test tests/tahap2-pesan-aki.test.mjs tests/tahap3-layanan-lokasi.test.mjs`
Expected: FAIL pada assertions Task 4; Task 1–3 PASS.

- [ ] **Step 3: Perbarui `src/components/BatterySearch.tsx` dan `src/app/globals.css`**

- Ubah `<h2 id="search-title">Katalog Aki</h2>` → `<h1 id="search-title">Katalog Aki</h1>` di `BatterySearch.tsx` dan perbarui selektor `.catalog-head h1` (plus `.section-heading h1` sejajar dengan `.section-heading h2`) di `globals.css`.
- Hapus rule `.service-overview*` lama; tambahkan styling bersih `.service-facts`, `.services-grid` (2 kolom desktop/tablet, 1 kolom pada `<= 640px`), `.service-card` (subgrid + 2px top accent + `min-width: 0`), `.service-cta`, dan `.service-note`.
- Tambahkan dark Leaflet rules pada `.map-shell`, perbarui `.location-grid` / `.location-card` / `.location-copy-btn` / `.location-actions` dengan `min-block-size` dan `block-size: clamp(14rem, 32vw, 21rem)`.
- Hapus override `.hero-lead { font-size: 0.75rem; }` di `@media (max-width: 1024px)`.
- Tambahkan `.marker-pulse` ke blok `animation: none;` dan `.service-card`, `.battery-card`, `.highlight-card` ke blok `transition: none;` dalam `@media (prefers-reduced-motion: reduce)`.

- [ ] **Step 4: Jalankan seluruh suite test, lint, dan typecheck (GREEN)**

Run: `node --test tests/interactive-wizard.test.mjs tests/tahap1-shell-home.test.mjs tests/tahap2-pesan-aki.test.mjs tests/tahap3-layanan-lokasi.test.mjs ; npm run lint ; npm run typecheck`
Expected: Seluruh test di 4 file PASS, ESLint & TSC exit 0.
