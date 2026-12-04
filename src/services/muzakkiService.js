import {
  apiRequest,
  API_URL,
  ApiError,
  extractErrorMessage,
  getStaffToken,
  handleUnauthorized,
  safeParseJson,
} from "./apiClient";

/**
 * GET /api/public/muzakki?search=&kategori=
 */
export async function getPublicMuzakki({ search = "", kategori = "" } = {}) {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (kategori) params.set("kategori", kategori);

  return apiRequest(`/public/muzakki?${params}`, {
    auth: "none",
    fallbackError: "Gagal mengambil data muzakki dari server.",
  });
}

/**
 * POST /api/public/pegawai/lookup
 */
export async function lookupPublicPegawai({
  nip = "",
  tanggalLahir = "",
} = {}) {
  try {
    const json = await apiRequest("/public/pegawai/lookup", {
      method: "POST",
      body: { nip, tanggal_lahir: tanggalLahir },
      auth: "none",
      fallbackError: "Gagal mencari data pegawai.",
    });

    const p = json?.data;
    if (!p) return { found: false, data: null };

    const unitUtama = p.fakultas || p.unit_kerja || "Universitas Siliwangi";
    const subUnit =
      p.unit_kerja && p.unit_kerja !== p.fakultas ? p.unit_kerja : "";

    return {
      found: true,
      data: {
        id: p.id,
        nama: p.nama || "",
        nip: p.nip || "",
        nik: p.nik || "",
        unit: unitUtama,
        jurusan: subUnit,
        jabatan: p.jabatan || p.kategori || "",
        kategori: p.kategori || "",
        statusKepegawaian: p.status_kepegawaian || "",
        email: p.email || "",
        noHp: p.no_hp || "",
        golongan:
          p.golongan && p.pangkat
            ? `${p.golongan} - ${p.pangkat}`
            : p.golongan || p.pangkat || "",
        jenisKelamin: p.jenis_kelamin || "",
        tempatLahir: p.tempat_lahir || "",
        tanggalLahir: p.tanggal_lahir || "",
        alamatLengkap: p.alamat_lengkap || "",
        gajiPokok: Number(p.gaji_pokok || 0),
        tunjanganFungsional: Number(p.tunjangan_fungsional || 0),
        tunjanganProfesi: Number(p.tunjangan_profesi || 0),
        tunjanganJabatanStruktural: Number(p.tunjangan_jabatan_struktural || 0),
        tunjanganDosenTugasTambahan: Number(
          p.tunjangan_dosen_tugas_tambahan || 0
        ),
        tunjanganKinerja: Number(p.tunjangan_kinerja || 0),
      },
    };
  } catch (err) {
    if (err?.status === 404) {
      return {
        found: false,
        data: null,
        message:
          err.message ||
          "Kombinasi NIP dan Tanggal Lahir tidak ditemukan dalam data pegawai UNSIL.",
      };
    }
    throw err;
  }
}

/**
 * POST /api/public/muzakki/lookup
 */
export async function lookupPublicMuzakki({
  mode = "nip",
  identifier = "",
} = {}) {
  try {
    const json = await apiRequest("/public/muzakki/lookup", {
      method: "POST",
      body: { mode, identifier },
      auth: "none",
      fallbackError: "Gagal mencari data muzakki.",
    });
    return { found: Boolean(json?.data), data: json?.data ?? null };
  } catch (err) {
    if (err?.status === 404) {
      return { found: false, data: null };
    }
    throw err;
  }
}

/**
 * POST /api/public/muzakki/register
 */
export async function registerPublicMuzakki(payload) {
  return apiRequest("/public/muzakki/register", {
    method: "POST",
    body: payload,
    auth: "none",
    fallbackError: "Gagal melakukan pendaftaran muzakki.",
  });
}

/**
 * GET /api/muzakki
 */
export async function getMuzakki({
  search = "",
  kategori = "",
  page = 1,
  perPage = 10,
} = {}) {
  const params = new URLSearchParams({ page, per_page: perPage });
  if (search) params.set("search", search);
  if (kategori) params.set("kategori", kategori);

  return apiRequest(`/muzakki?${params}`, {
    auth: "staff",
    fallbackError: "Gagal mengambil data muzakki.",
  });
}

/**
 * GET /api/muzakki/options?search=
 */
export async function getMuzakkiOptions(search = "") {
  const params = new URLSearchParams();
  if (search) params.set("search", search);

  return apiRequest(`/muzakki/options?${params}`, {
    auth: "staff",
    fallbackError: "Gagal mengambil daftar muzakki.",
  });
}

/**
 * POST /api/muzakki
 */
export async function createMuzakki(data) {
  return apiRequest("/muzakki", {
    method: "POST",
    body: data,
    auth: "staff",
    fallbackError: "Gagal menambahkan data muzakki.",
  });
}

/**
 * PUT /api/muzakki/{id}
 */
export async function updateMuzakki(id, data) {
  return apiRequest(`/muzakki/${id}`, {
    method: "PUT",
    body: data,
    auth: "staff",
    fallbackError: "Gagal memperbarui data muzakki.",
  });
}

/**
 * DELETE /api/muzakki/{id}
 */
export async function deleteMuzakki(id) {
  return apiRequest(`/muzakki/${id}`, {
    method: "DELETE",
    auth: "staff",
    fallbackError: "Gagal menghapus data muzakki.",
  });
}

/**
 * GET /api/muzakki/export?search=&kategori=
 */
export async function exportMuzakkiToExcel({
  search = "",
  kategori = "",
} = {}) {
  if (!API_URL) {
    throw new ApiError("Konfigurasi server (VITE_API_URL) belum tersedia.");
  }

  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (kategori) params.set("kategori", kategori);

  const token = getStaffToken();
  let res;
  try {
    res = await fetch(`${API_URL}/muzakki/export?${params}`, {
      headers: {
        Accept:
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
  } catch {
    throw new ApiError(
      "Tidak dapat terhubung ke server untuk mengekspor data. Periksa koneksi internet Anda."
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
        "Gagal mengekspor data muzakki ke Excel.",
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
    a.download = `Rekap_Daftar_Muzakki_${new Date().toISOString().slice(0, 19).replace(/:/g, "-")}.xlsx`;
    document.body.appendChild(a);
    a.click();
  } finally {
    if (a.parentNode) document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  }
}
