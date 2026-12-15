import {
  apiRequest,
  API_URL,
  ApiError,
  extractErrorMessage,
  getStaffToken,
  handleUnauthorized,
  safeParseJson,
} from "./apiClient";

export async function getPegawai({
  search = "",
  kategori = "",
  fakultas = "",
  status_kepegawaian = "",
  page = 1,
  per_page = 15,
} = {}) {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (kategori) params.set("kategori", kategori);
  if (fakultas) params.set("fakultas", fakultas);
  if (status_kepegawaian) params.set("status_kepegawaian", status_kepegawaian);
  params.set("page", String(page));
  params.set("per_page", String(per_page));

  return apiRequest(`/pegawai?${params}`, {
    auth: "staff",
    fallbackError: "Gagal memuat data pegawai UNSIL.",
  });
}

export async function createPegawai(payload) {
  return apiRequest("/pegawai", {
    method: "POST",
    body: payload,
    auth: "staff",
    fallbackError: "Gagal menambahkan data pegawai.",
  });
}

export async function updatePegawai(id, payload) {
  return apiRequest(`/pegawai/${id}`, {
    method: "PUT",
    body: payload,
    auth: "staff",
    fallbackError: "Gagal memperbarui data pegawai.",
  });
}

export async function deletePegawai(id) {
  return apiRequest(`/pegawai/${id}`, {
    method: "DELETE",
    auth: "staff",
    fallbackError: "Gagal menghapus data pegawai.",
  });
}

export async function importPegawaiExcel(file) {
  const formData = new FormData();
  formData.append("file", file);

  return apiRequest("/pegawai/import", {
    method: "POST",
    body: formData,
    auth: "staff",
    timeoutMs: 120000,
    fallbackError: "Gagal mengimpor file Excel data pegawai.",
  });
}

export async function downloadPegawaiTemplate() {
  if (!API_URL) {
    throw new ApiError("Konfigurasi server (VITE_API_URL) belum tersedia.");
  }

  const token = getStaffToken();
  let res;
  try {
    res = await fetch(`${API_URL}/pegawai/template`, {
      headers: {
        Accept:
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
  } catch {
    throw new ApiError(
      "Tidak dapat terhubung ke server untuk mengunduh template Excel."
    );
  }

  if (res.status === 401) {
    handleUnauthorized("staff");
    throw new ApiError("Sesi Anda telah berakhir. Silakan masuk kembali.", {
      status: 401,
    });
  }

  if (!res.ok) {
    const errData = await safeParseJson(res);
    throw new ApiError(
      extractErrorMessage(
        errData,
        res.status,
        "Gagal mengunduh template Excel data pegawai.",
        res
      ),
      { status: res.status, data: errData }
    );
  }

  const blob = await res.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  try {
    a.href = url;
    a.download = "template-pegawai-unsil.xlsx";
    document.body.appendChild(a);
    a.click();
  } finally {
    if (a.parentNode) document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  }
}
