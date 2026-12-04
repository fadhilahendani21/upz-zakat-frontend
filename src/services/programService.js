import { apiRequest } from "./apiClient";

export const getProgram = ({
  search = "",
  status = "",
  tahun = "",
  page = 1,
  perPage = 10,
} = {}) => {
  const params = new URLSearchParams({ page, per_page: perPage });
  if (search) params.append("search", search);
  if (status) params.append("status", status);
  if (tahun) params.append("tahun", tahun);
  return apiRequest(`/program?${params}`, {
    auth: "staff",
    fallbackError: "Gagal mengambil data program penyaluran.",
  });
};

export const createProgram = (data) =>
  apiRequest("/program", {
    method: "POST",
    body: data,
    auth: "staff",
    fallbackError: "Gagal menambahkan program penyaluran.",
  });

export const updateProgram = (id, data) =>
  apiRequest(`/program/${id}`, {
    method: "PUT",
    body: data,
    auth: "staff",
    fallbackError: "Gagal memperbarui program penyaluran.",
  });

export const deleteProgram = (id) =>
  apiRequest(`/program/${id}`, {
    method: "DELETE",
    auth: "staff",
    fallbackError: "Gagal menghapus program penyaluran.",
  });

export const getProgramOptions = (tahun = "") => {
  const params = new URLSearchParams();
  if (tahun) params.append("tahun", tahun);
  return apiRequest(`/program/options?${params}`, {
    auth: "staff",
    fallbackError: "Gagal mengambil daftar program.",
  });
};

export const getPublicPrograms = () =>
  apiRequest("/public/program", {
    auth: "none",
    fallbackError: "Gagal memuat daftar program penyaluran.",
  });

export const getPublicProgramDetail = async (idOrSlug) => {
  try {
    const json = await apiRequest(
      `/public/program/${encodeURIComponent(idOrSlug)}`,
      {
        auth: "none",
        fallbackError: "Gagal memuat detail program penyaluran.",
      }
    );
    return json?.data ?? null;
  } catch (err) {
    if (err?.status === 404) {
      return null;
    }
    throw err;
  }
};
