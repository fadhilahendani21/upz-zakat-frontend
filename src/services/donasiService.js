import { apiRequest } from "./apiClient";

/**
 * POST /api/donasi (PUBLIC — tanpa auth)
 */
export async function submitDonasi(payload) {
  return apiRequest("/donasi", {
    method: "POST",
    body: payload,
    auth: "none",
    fallbackError: "Gagal mengirim donasi. Silakan periksa data Anda.",
  });
}

/**
 * GET /api/donasi (PROTECTED)
 */
export async function getDonasiOnline({
  search = "",
  status = "all",
  page = 1,
  perPage = 10,
} = {}) {
  const params = new URLSearchParams({ page, per_page: perPage });
  if (search) params.set("search", search);
  if (status) params.set("status", status);
  return apiRequest(`/donasi?${params}`, {
    auth: "staff",
    fallbackError: "Gagal memuat data donasi online.",
  });
}

/**
 * PATCH /api/donasi/{id}/verify (PROTECTED)
 */
export async function verifyDonasi(id) {
  return apiRequest(`/donasi/${id}/verify`, {
    method: "PATCH",
    auth: "staff",
    fallbackError: "Gagal memverifikasi donasi.",
  });
}

/**
 * PATCH /api/donasi/{id}/reject (PROTECTED)
 */
export async function rejectDonasi(id) {
  return apiRequest(`/donasi/${id}/reject`, {
    method: "PATCH",
    auth: "staff",
    fallbackError: "Gagal menolak donasi.",
  });
}

/**
 * GET /api/laporan/ringkasan?tahun=YYYY (PROTECTED)
 */
export async function getLaporanRingkasan(tahun = new Date().getFullYear()) {
  return apiRequest(`/laporan/ringkasan?tahun=${encodeURIComponent(tahun)}`, {
    auth: "staff",
    fallbackError: "Gagal memuat laporan keuangan.",
  });
}

/**
 * GET /api/public/laporan?tahun=YYYY (PUBLIC — tanpa auth)
 */
export async function getPublicLaporan(tahun = new Date().getFullYear()) {
  return apiRequest(`/public/laporan?tahun=${encodeURIComponent(tahun)}`, {
    auth: "none",
    fallbackError: "Gagal memuat data laporan transparansi.",
  });
}
