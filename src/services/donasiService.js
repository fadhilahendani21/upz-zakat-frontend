/**
 * donasiService.js
 * Layanan API untuk fitur Donasi Online dan Laporan Keuangan.
 */

const API_URL = import.meta.env.VITE_API_URL;

function authHeaders() {
  const token = localStorage.getItem("token");
  return {
    "Content-Type": "application/json",
    Accept: "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

function handle401(res) {
  if (res.status === 401) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/masuk";
    throw new Error("Sesi habis.");
  }
}

/**
 * POST /api/donasi  (PUBLIC — tanpa auth)
 * Kirim donasi dari halaman publik.
 */
export async function submitDonasi(payload) {
  if (!API_URL) {
    // fallback demo jika API belum dikonfigurasi
    return Promise.resolve({
      kode: "DON-" + Math.random().toString(36).slice(2, 8).toUpperCase(),
      kategori: payload.kategori,
      nominal: payload.nominal,
      metode: payload.metode,
      message: "Donasi berhasil (demo mode).",
    });
  }
  const res = await fetch(`${API_URL}/donasi`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    const msg = err.message ?? Object.values(err.errors ?? {}).flat().join(", ") ?? "Gagal mengirim donasi.";
    throw new Error(msg);
  }
  return res.json();
}

/**
 * GET /api/donasi  (PROTECTED)
 * Daftar donasi online untuk dashboard admin.
 */
export async function getDonasiOnline({ search = "", status = "all", page = 1, perPage = 10 } = {}) {
  if (!API_URL) {
    return {
      data: [],
      meta: { total: 0, total_nominal: 0, pending_count: 0, top_metode: "-", current_page: 1, last_page: 1 },
    };
  }
  const params = new URLSearchParams({ page, per_page: perPage });
  if (search) params.set("search", search);
  if (status) params.set("status", status);
  const res = await fetch(`${API_URL}/donasi?${params}`, { headers: authHeaders() });
  handle401(res);
  if (!res.ok) throw new Error("Gagal memuat data donasi.");
  return res.json();
}

/**
 * PATCH /api/donasi/{id}/verify  (PROTECTED)
 * Admin memverifikasi donasi online agar masuk ke saldo & laporan resmi.
 */
export async function verifyDonasi(id) {
  if (!API_URL) return { message: "Donasi diverifikasi (demo)." };
  const res = await fetch(`${API_URL}/donasi/${id}/verify`, {
    method: "PATCH",
    headers: authHeaders(),
  });
  handle401(res);
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json?.message || "Gagal memverifikasi donasi.");
  return json;
}

/**
 * PATCH /api/donasi/{id}/reject  (PROTECTED)
 * Admin menolak donasi online yang tidak valid.
 */
export async function rejectDonasi(id) {
  if (!API_URL) return { message: "Donasi ditolak (demo)." };
  const res = await fetch(`${API_URL}/donasi/${id}/reject`, {
    method: "PATCH",
    headers: authHeaders(),
  });
  handle401(res);
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json?.message || "Gagal menolak donasi.");
  return json;
}

/**
 * GET /api/laporan/ringkasan?tahun=YYYY  (PROTECTED)
 */
export async function getLaporanRingkasan(tahun = new Date().getFullYear()) {
  const res = await fetch(`${API_URL}/laporan/ringkasan?tahun=${tahun}`, { headers: authHeaders() });
  handle401(res);
  if (!res.ok) throw new Error("Gagal memuat laporan keuangan.");
  return res.json();
}

/**
 * GET /api/public/laporan?tahun=YYYY (PUBLIC — tanpa auth)
 */
export async function getPublicLaporan(tahun = new Date().getFullYear()) {
  if (!API_URL) return null;
  const res = await fetch(`${API_URL}/public/laporan?tahun=${tahun}`, {
    headers: { Accept: "application/json" },
  });
  if (!res.ok) return null;
  return res.json();
}

