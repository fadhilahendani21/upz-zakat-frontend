import { apiRequest } from "./apiClient";

/**
 * GET /api/jurnal
 */
export async function getJurnal({
  search = "",
  jenis = "",
  dateFrom = "",
  dateTo = "",
  page = 1,
  perPage = 10,
} = {}) {
  const params = new URLSearchParams({ page, per_page: perPage });
  if (search) params.set("search", search);
  if (jenis) params.set("jenis", jenis);
  if (dateFrom) params.set("date_from", dateFrom);
  if (dateTo) params.set("date_to", dateTo);

  return apiRequest(`/jurnal?${params}`, {
    auth: "staff",
    fallbackError: "Gagal mengambil data jurnal akuntansi.",
  });
}

/**
 * POST /api/jurnal
 */
export async function createJurnal(payload) {
  return apiRequest("/jurnal", {
    method: "POST",
    body: payload,
    auth: "staff",
    fallbackError: "Gagal menambah entri jurnal.",
  });
}

/**
 * PUT /api/jurnal/{id}
 */
export async function updateJurnal(id, payload) {
  return apiRequest(`/jurnal/${id}`, {
    method: "PUT",
    body: payload,
    auth: "staff",
    fallbackError: "Gagal memperbarui entri jurnal.",
  });
}

/**
 * DELETE /api/jurnal/{id}
 */
export async function deleteJurnal(id) {
  return apiRequest(`/jurnal/${id}`, {
    method: "DELETE",
    auth: "staff",
    fallbackError: "Gagal menghapus entri jurnal.",
  });
}
