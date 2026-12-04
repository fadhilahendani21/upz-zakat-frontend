/**
 * muzakkiService.js
 * Semua API call untuk data Muzakki.
 */

const API_URL = import.meta.env.VITE_API_URL;

function authHeaders() {
  const token = localStorage.getItem("token");
  return {
    "Content-Type": "application/json",
    "Accept": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

function handle401(res) {
  if (res.status === 401) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/masuk";
    throw new Error("Sesi habis. Silakan login kembali.");
  }
}

/**
 * GET /api/public/muzakki?search=&kategori=
 * Mengambil data transparansi daftar muzakki dari database untuk halaman publik
 */
export async function getPublicMuzakki({ search = "", kategori = "" } = {}) {
  if (!API_URL) return { data: [], stats: { total: 0, dosen_staf: 0, umum: 0 } };

  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (kategori) params.set("kategori", kategori);

  const res = await fetch(`${API_URL}/public/muzakki?${params}`, {
    headers: { Accept: "application/json" },
  });
  if (!res.ok) throw new Error("Gagal mengambil data muzakki dari database.");
  return res.json();
}

/**
 * POST /api/public/pegawai/lookup
 * Cari data master pegawai UNSIL berdasarkan kombinasi NIP + Tanggal Lahir
 * untuk auto-fill formulir Pendaftaran Muzakki UNSIL.
 */
export async function lookupPublicPegawai({ nip = "", tanggalLahir = "" } = {}) {
  if (!API_URL) return { found: false, data: null, isDemo: true };

  const res = await fetch(`${API_URL}/public/pegawai/lookup`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json",
    },
    body: JSON.stringify({ nip, tanggal_lahir: tanggalLahir }),
  });

  const json = await res.json().catch(() => ({}));

  if (res.status === 404) {
    return {
      found: false,
      data: null,
      message: json?.message || "Kombinasi NIP dan Tanggal Lahir tidak ditemukan.",
    };
  }

  if (!res.ok) {
    const firstErr = json?.errors ? Object.values(json.errors).flat()[0] : null;
    throw new Error(firstErr || json?.message || "Gagal mencari data pegawai.");
  }

  const p = json?.data;
  if (!p) return { found: false, data: null };

  const unitUtama = p.fakultas || p.unit_kerja || "Universitas Siliwangi";
  const subUnit = p.unit_kerja && p.unit_kerja !== p.fakultas ? p.unit_kerja : "";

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
      golongan: p.golongan && p.pangkat ? `${p.golongan} - ${p.pangkat}` : (p.golongan || p.pangkat || ""),
      jenisKelamin: p.jenis_kelamin || "",
      tempatLahir: p.tempat_lahir || "",
      tanggalLahir: p.tanggal_lahir || "",
      alamatLengkap: p.alamat_lengkap || "",
      gajiPokok: Number(p.gaji_pokok || 0),
      tunjanganFungsional: Number(p.tunjangan_fungsional || 0),
      tunjanganProfesi: Number(p.tunjangan_profesi || 0),
      tunjanganJabatanStruktural: Number(p.tunjangan_jabatan_struktural || 0),
      tunjanganDosenTugasTambahan: Number(p.tunjangan_dosen_tugas_tambahan || 0),
      tunjanganKinerja: Number(p.tunjangan_kinerja || 0),
    },
  };
}

/**
 * POST /api/public/muzakki/lookup
 * Cari data ringkas muzakki berdasarkan NIP/NIK atau No. HP (tanpa membocorkan PII daftar penuh)
 */
export async function lookupPublicMuzakki({ mode = "nip", identifier = "" } = {}) {
  if (!API_URL) return { found: false, data: null };

  const res = await fetch(`${API_URL}/public/muzakki/lookup`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json",
    },
    body: JSON.stringify({ mode, identifier }),
  });

  if (res.status === 404) {
    return { found: false, data: null };
  }

  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const firstErr = json?.errors ? Object.values(json.errors).flat()[0] : null;
    throw new Error(firstErr || json?.message || "Gagal mencari data muzakki.");
  }

  return { found: Boolean(json?.data), data: json?.data ?? null };
}

/**
 * POST /api/public/muzakki/register
 * Pendaftaran Muzakki dari form publik (Dosen/Staf atau Umum)
 */
export async function registerPublicMuzakki(payload) {
  if (!API_URL) return { success: true, message: "Pendaftaran berhasil disimpan (demo)." };

  const res = await fetch(`${API_URL}/public/muzakki/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    const firstValidationErr = err?.errors ? Object.values(err.errors).flat()[0] : null;
    const error = new Error(firstValidationErr || err.message || "Gagal melakukan pendaftaran muzakki.");
    error.status = res.status;
    error.errors = err.errors || {};
    throw error;
  }
  return res.json();
}

/**
 * GET /api/muzakki?search=&kategori=&page=&per_page=
 * Mengembalikan { data, meta }
 */
export async function getMuzakki({ search = "", kategori = "", page = 1, perPage = 10 } = {}) {
  if (!API_URL) return { data: [], meta: { total: 0, total_dosen_staf: 0, total_umum: 0, current_page: 1, last_page: 1 } };

  const params = new URLSearchParams({ page, per_page: perPage });
  if (search) params.set("search", search);
  if (kategori) params.set("kategori", kategori);

  const res = await fetch(`${API_URL}/muzakki?${params}`, { headers: authHeaders() });
  handle401(res);
  if (!res.ok) throw new Error("Gagal mengambil data muzakki.");
  return res.json();
}


/**
 * GET /api/muzakki/options?search=
 * Untuk combobox — return [{id, nama, unit_kerja}]
 */
export async function getMuzakkiOptions(search = "") {
  if (!API_URL) return [];

  const params = new URLSearchParams();
  if (search) params.set("search", search);

  const res = await fetch(`${API_URL}/muzakki/options?${params}`, { headers: authHeaders() });
  handle401(res);
  if (!res.ok) throw new Error("Gagal mengambil opsi muzakki.");
  return res.json();
}

/**
 * POST /api/muzakki
 */
export async function createMuzakki(data) {
  const res = await fetch(`${API_URL}/muzakki`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(data),
  });
  handle401(res);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message ?? "Gagal menambahkan muzakki.");
  }
  return res.json();
}

/**
 * PUT /api/muzakki/{id}
 */
export async function updateMuzakki(id, data) {
  const res = await fetch(`${API_URL}/muzakki/${id}`, {
    method: "PUT",
    headers: authHeaders(),
    body: JSON.stringify(data),
  });
  handle401(res);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message ?? "Gagal memperbarui muzakki.");
  }
  return res.json();
}

/**
 * DELETE /api/muzakki/{id}
 */
export async function deleteMuzakki(id) {
  const res = await fetch(`${API_URL}/muzakki/${id}`, {
    method: "DELETE",
    headers: authHeaders(),
  });
  handle401(res);
  if (!res.ok) throw new Error("Gagal menghapus muzakki.");
  return res.json();
}

/**
 * GET /api/muzakki/export?search=&kategori=
 * Export daftar Muzakki ke Excel (.xlsx)
 */
export async function exportMuzakkiToExcel({ search = "", kategori = "" } = {}) {
  if (!API_URL) throw new Error("API URL tidak dikonfigurasi.");

  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (kategori) params.set("kategori", kategori);

  const token = localStorage.getItem("token");
  const headers = {
    "Accept": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  const res = await fetch(`${API_URL}/muzakki/export?${params}`, { headers });
  handle401(res);
  if (!res.ok) throw new Error("Gagal mengekspor data muzakki.");

  // Download file
  const blob = await res.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Rekap_Daftar_Muzakki_${new Date().toISOString().slice(0, 19).replace(/:/g, "-")}.xlsx`;
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(url);
  document.body.removeChild(a);
}
