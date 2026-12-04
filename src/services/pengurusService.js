import { apiRequest } from "./apiClient";

/**
 * GET /api/public/pengurus
 */
export async function getPublicPengurus() {
  const json = await apiRequest("/public/pengurus", {
    auth: "none",
    fallbackError: "Gagal memuat daftar pengurus UPZ.",
  });
  return Array.isArray(json?.data) ? json.data : [];
}

/**
 * GET /api/pengurus (Admin/Operator)
 */
export async function getAdminPengurus() {
  const json = await apiRequest("/pengurus", {
    auth: "staff",
    fallbackError: "Gagal memuat data pengurus dari server.",
  });
  return Array.isArray(json?.data) ? json.data : [];
}

/**
 * POST /api/pengurus
 */
export async function createPengurus(formData) {
  const json = await apiRequest("/pengurus", {
    method: "POST",
    body: formData,
    auth: "staff",
    fallbackError: "Gagal menambahkan data pengurus.",
  });
  return { isRemote: true, ...json };
}

/**
 * POST /api/pengurus/{id}
 */
export async function updatePengurus(id, formData) {
  const json = await apiRequest(`/pengurus/${id}`, {
    method: "POST",
    body: formData,
    auth: "staff",
    fallbackError: "Gagal memperbarui data pengurus.",
  });
  return { isRemote: true, ...json };
}

/**
 * DELETE /api/pengurus/{id}
 */
export async function deletePengurus(id) {
  const json = await apiRequest(`/pengurus/${id}`, {
    method: "DELETE",
    auth: "staff",
    fallbackError: "Gagal menghapus data pengurus.",
  });
  return { isRemote: true, ...json };
}

/**
 * POST /api/pengurus/reset-default
 */
export async function resetPengurusToDefault() {
  const json = await apiRequest("/pengurus/reset-default", {
    method: "POST",
    auth: "staff",
    fallbackError: "Gagal mereset data pengurus ke default.",
  });
  return Array.isArray(json?.data) ? json.data : [];
}
