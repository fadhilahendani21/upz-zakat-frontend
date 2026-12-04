import { apiRequest } from "./apiClient";

/**
 * GET /api/tagihan (PROTECTED)
 */
export async function getTagihan({
  bulan = new Date().getMonth() + 1,
  tahun = new Date().getFullYear(),
  status = "all",
  kategori = "all",
  search = "",
  page = 1,
  perPage = 15,
} = {}) {
  const params = new URLSearchParams({
    bulan: String(bulan),
    tahun: String(tahun),
    status,
    kategori,
    page: String(page),
    per_page: String(perPage),
  });
  if (search) params.set("search", search);

  return apiRequest(`/tagihan?${params}`, {
    auth: "staff",
    fallbackError: "Gagal memuat data tagihan dan kepatuhan muzakki.",
  });
}

/**
 * POST /api/tagihan/catat-bayar (PROTECTED)
 */
export async function catatPembayaranTagihan(payload) {
  return apiRequest("/tagihan/catat-bayar", {
    method: "POST",
    body: payload,
    auth: "staff",
    fallbackError: "Gagal mencatat pembayaran tagihan zakat.",
  });
}
