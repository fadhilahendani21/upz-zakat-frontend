import { apiRequest } from "./apiClient";

/**
 * POST /api/public/zakat-request
 * Muzakki ajukan perubahan kesepakatan zakat.
 */
export async function ajukanPerubahanKesepakatan(payload) {
  return apiRequest("/public/zakat-request", {
    method: "POST",
    body: payload,
    auth: "none",
    fallbackError: "Gagal mengajukan perubahan kesepakatan zakat.",
  });
}

/**
 * GET /api/zakat-requests (PROTECTED)
 */
export async function getAgreementRequests({
  status = "pending",
  page = 1,
  perPage = 15,
} = {}) {
  const params = new URLSearchParams({ status, page, per_page: perPage });
  return apiRequest(`/zakat-requests?${params}`, {
    auth: "staff",
    fallbackError: "Gagal memuat daftar permintaan perubahan kesepakatan.",
  });
}

/**
 * GET /api/zakat-requests/pending-count (PROTECTED)
 */
export async function getPendingRequestCount() {
  try {
    return await apiRequest("/zakat-requests/pending-count", {
      auth: "staff",
      fallbackError: "Gagal mengambil jumlah permintaan pending.",
    });
  } catch (err) {
    if (err?.status === 401) throw err;
    return { count: 0, error: err?.message || "Gagal memuat jumlah permintaan." };
  }
}

/**
 * PATCH /api/zakat-requests/{id}/approve (PROTECTED)
 */
export async function approveRequest(id, catatanAdmin = "") {
  return apiRequest(`/zakat-requests/${id}/approve`, {
    method: "PATCH",
    body: { catatan_admin: catatanAdmin },
    auth: "staff",
    fallbackError: "Gagal menyetujui permintaan perubahan kesepakatan.",
  });
}

/**
 * PATCH /api/zakat-requests/{id}/reject (PROTECTED)
 */
export async function rejectRequest(id, catatanAdmin = "") {
  return apiRequest(`/zakat-requests/${id}/reject`, {
    method: "PATCH",
    body: { catatan_admin: catatanAdmin },
    auth: "staff",
    fallbackError: "Gagal menolak permintaan perubahan kesepakatan.",
  });
}
