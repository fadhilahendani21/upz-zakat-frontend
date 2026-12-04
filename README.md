# UPZ Zakat Unsil — Frontend

> Aplikasi web SPA untuk sistem manajemen zakat **UPZ Universitas Siliwangi**.
> Dibangun dengan **React 19** + **Vite 8** + **Tailwind CSS 4** + **React Router 7** + **Recharts**.

---

## Prasyarat

| Tool | Versi Minimal |
| --- | --- |
| Node.js | 20+ |
| npm | 10+ |
| Git | - |

---

## Setup dari Nol

### 1. Clone Repository & Install Dependencies

```bash
git clone https://github.com/fadhilahendani21/upz-zakat-frontend.git
cd upz-zakat-frontend
npm install
```

### 2. Konfigurasi Environment

```bash
cp .env.example .env
```

Isi `VITE_API_URL` dengan alamat REST API backend (sudah menyertakan `/api`):

```env
VITE_API_URL=http://localhost:8000/api
```

> **Penting:** Frontend terhubung langsung ke backend API tanpa fallback data dummy. Jika backend tidak aktif atau jaringan bermasalah, halaman akan menampilkan banner error yang jelas beserta tombol **Coba Lagi**.
>
> Lihat panduan setup backend di [UPZ-Backend](https://github.com/ndiecyber/UPZ-Backend).

### 3. Jalankan Development Server

```bash
npm run dev
```

Aplikasi berjalan di `http://localhost:5173`.

---

## Halaman & Routing

### Halaman Publik (Tanpa Login)

| URL | Halaman |
| --- | --- |
| `/` | Beranda / Landing Page (Hero + StatsBar + layanan cepat + program + berita) |
| `/tentang` | Tentang UPZ |
| `/tentang/kepengurusan` | Susunan Kepengurusan UPZ |
| `/tentang/visi-misi` | Visi & Misi |
| `/tentang/profil-unsil` | Profil Universitas Siliwangi |
| `/program`, `/program/:idOrSlug` | Daftar & Detail Program Penyaluran |
| `/berita`, `/berita/:id` | Daftar & Detail Berita / Kegiatan |
| `/laporan` | Laporan Keuangan & Transparansi Publik |
| `/hitung-zakat` | Kalkulator Zakat (Penghasilan, Maal, Fitrah) |
| `/donasi` | Form Donasi Online |
| `/zakat` | Form Tunaikan Zakat Online |
| `/daftar-muzakki` | Pilihan Pendaftaran Muzakki |
| `/daftar-muzakki/unsil` | Pendaftaran Dosen & Staf UNSIL (auto-fill kepegawaian; nominal terkunci) |
| `/daftar-muzakki/umum` | Pendaftaran Muzakki Umum |
| `/kontak` | Kontak, Alamat & Peta Lokasi |
| `*` | Halaman 404 (`NotFoundPage`) |

### Autentikasi

| URL | Halaman |
| --- | --- |
| `/masuk` | Login Administrator & Operator |
| `/muzakki/masuk` | Login Portal Muzakki (termasuk wajib ganti password pada login pertama) |

### Portal Muzakki (`MuzakkiRoute`)

| URL | Halaman |
| --- | --- |
| `/muzakki/dashboard` | Ringkasan Zakat & Aktivitas Muzakki |
| `/muzakki/profil` | Profil Saya |
| `/muzakki/kartu` | Kartu Muzakki (cetak/PDF & bagikan) |
| `/muzakki/npwz` | Kartu NPWZ (Nomor Pokok Wajib Zakat) |
| `/muzakki/tunaikan` | Tunaikan Zakat |
| `/muzakki/riwayat` | Riwayat Pembayaran |
| `/muzakki/laporan` | Laporan Zakat Tahunan |
| `/muzakki/kalkulator` | Kalkulator Zakat (mengikuti nisab dinamis sistem) |
| `/muzakki/pengaturan` | Ubah Password & Preferensi Notifikasi |
| `/muzakki/bantuan` | FAQ & Kontak Admin UPZ |

### Dashboard Admin & Operator (`StaffRoute` & `AdminRoute`)

| URL | Halaman | Akses |
| --- | --- | --- |
| `/dashboard` | Ringkasan & Statistik Utama | Administrator & Operator |
| `/dashboard/pengumpulan` | Pengumpulan Zakat & Infaq | Administrator & Operator |
| `/dashboard/penyaluran` | Penyaluran Zakat | Administrator & Operator |
| `/dashboard/muzakki-mustahik` (`/dashboard/muzakki`) | Data Muzakki & Ekspor Excel | Administrator & Operator |
| `/dashboard/mustahik` | Data Mustahik & Asnaf | Administrator & Operator |
| `/dashboard/tagihan` | Tagihan & Kepatuhan Zakat | Administrator & Operator |
| `/dashboard/zakat-requests` | Permohonan Perubahan Kesepakatan Zakat | Administrator & Operator |
| `/dashboard/program` | Kelola Program Penyaluran | Administrator & Operator |
| `/dashboard/donasi-online` | Verifikasi Donasi Online | Administrator & Operator |
| `/dashboard/transaksi` | Riwayat Gabungan Transaksi | Administrator & Operator |
| `/dashboard/berita` | Kelola Berita & Artikel (TipTap) | Administrator & Operator |
| `/dashboard/pengurus` | Kelola Susunan Pengurus | Administrator & Operator |
| `/dashboard/pengaturan-beranda` | Pengaturan Konten Beranda | Administrator & Operator |
| `/dashboard/pengaturan-kontak` | Pengaturan Halaman Kontak | Administrator & Operator |
| `/dashboard/pengaturan-footer` | Pengaturan Footer | Administrator & Operator |
| `/dashboard/pengguna` | Profil, Sandi, Sesi (semua staf) & Manajemen Pengguna (khusus Administrator) | Administrator & Operator |
| `/dashboard/rekening-kas` | Saldo Rekening & Kas | Khusus Administrator |
| `/dashboard/laporan-keuangan` | Laporan Keuangan Detail | Khusus Administrator |
| `/dashboard/jurnal` | Jurnal Akuntansi | Khusus Administrator |
| `/dashboard/pengaturan` | Pengaturan Sistem, Rekening & Nisab | Khusus Administrator |

---

## Arsitektur Error Handling & Umpan Balik

- **`src/services/apiClient.js`**: Klien HTTP terpusat dengan timeout 30 detik, parsing JSON aman, pesan error berbahasa Indonesia (jaringan/offline, timeout, 401/403/404/422/429/500), serta penanganan sesi kedaluwarsa yang menghormati `import.meta.env.BASE_URL`.
- **`src/utils/storage.js`**: Helper `localStorage` aman terhadap JSON korup / kuota penuh + normalisasi nomor WhatsApp (`formatWhatsAppPhone`).
- **`src/components/common/ErrorBoundary.jsx`**: Menangkap error runtime & gagal muat lazy chunk agar aplikasi tidak blank putih.
- **`src/components/common/ErrorBanner.jsx`**: Tampilan error terstandar (`banner` / `card`) dengan tombol **Coba Lagi**.
- **`src/contexts/ToastContext.jsx`** & **`ConfirmModal.jsx`**: Umpan balik aksi dan dialog konfirmasi terpadu menggantikan popup bawaan browser (`alert`/`confirm`/`prompt`).

---

## Struktur Folder

```text
src/
├── assets/          # Gambar, logo, dan aset statis
├── components/
│   ├── common/      # Button, Card, Combobox, ConfirmModal, ErrorBanner, ErrorBoundary, TipTapEditor, dll.
│   ├── dashboard/   # StatCard, LineChartCard, DonutChartCard, Topbar, Sidebar, ui.jsx
│   └── landing/     # Navbar, Footer, HeroSection, StatsBar, dll.
├── contexts/        # DashboardContext, ToastContext, UserContext
├── hooks/           # Custom hooks (useDebounce)
├── layouts/         # PublicLayout, DashboardLayout, MuzakkiLayout
├── pages/
│   ├── dashboard/   # 20 halaman Admin Dashboard
│   ├── muzakki/     # Halaman Portal Muzakki
│   └── *.jsx        # Halaman Publik, Login & NotFoundPage
├── routes/          # AppRoutes.jsx (StaffRoute, AdminRoute, MuzakkiRoute)
├── services/        # apiClient.js + 18 modul API
└── utils/           # formatRupiah.js, sanitizeHtml.js, storage.js
```

---

## Perintah Berguna

```bash
# Jalankan development server
npm run dev

# Linting dengan oxlint
npm run lint

# Build untuk production (output di dist/)
npm run build

# Preview hasil build lokal
npm run preview
```

---

## Akun Default (Hasil Seeder Backend)

| Role | URL Login | Email | Password |
| --- | --- | --- | --- |
| Administrator | `http://localhost:5173/masuk` | `admin@unsil.ac.id` | `password` |
| Muzakki | `http://localhost:5173/muzakki/masuk` | `muzakki@unsil.ac.id` | `password` |

---

## Tech Stack

- **React 19** — UI library
- **Vite 8** — Build tool & dev server
- **Tailwind CSS 4** — Utility-first CSS
- **React Router 7** — Client-side routing
- **Recharts** — Visualisasi grafik
- **TipTap 3** — Rich text editor berita
- **Lucide React** — Icon library
- **Oxlint** — Linter cepat
