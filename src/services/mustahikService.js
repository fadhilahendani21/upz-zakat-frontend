import { apiRequest } from "./apiClient";

export const getMustahik = ({
  search = "",
  status = "",
  kategori = "",
  page = 1,
  perPage = 10,
} = {}) => {
  const params = new URLSearchParams({ page, per_page: perPage });
  if (search) params.append("search", search);
  if (status) params.append("status", status);
  if (kategori) params.append("kategori", kategori);
  return apiRequest(`/mustahik?${params}`, {
    auth: "staff",
    fallbackError: "Gagal mengambil data mustahik.",
  });
};

export const getMustahikOptions = async (search = "") => {
  const res = await getMustahik({ search, perPage: 30 });
  const rows = Array.isArray(res?.data) ? res.data : [];
  return rows.map((m) => ({
    id: m.id,
    nama: m.nama,
    no_hp: m.no_hp,
    alamat: m.alamat,
  }));
};

export const createMustahik = (data) =>
  apiRequest("/mustahik", {
    method: "POST",
    body: data,
    auth: "staff",
    fallbackError: "Gagal menambahkan data mustahik.",
  });

export const updateMustahik = (id, data) =>
  apiRequest(`/mustahik/${id}`, {
    method: "PUT",
    body: data,
    auth: "staff",
    fallbackError: "Gagal memperbarui data mustahik.",
  });

export const deleteMustahik = (id) =>
  apiRequest(`/mustahik/${id}`, {
    method: "DELETE",
    auth: "staff",
    fallbackError: "Gagal menghapus data mustahik.",
  });
