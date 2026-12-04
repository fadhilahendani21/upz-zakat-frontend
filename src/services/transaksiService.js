import { apiRequest } from "./apiClient";

/**
 * GET /api/transaksi/pengumpulan
 */
export async function getPengumpulan({
  search = "",
  kategori = "",
  bulan = 0,
  tahun = 0,
  page = 1,
  perPage = 10,
} = {}) {
  const params = new URLSearchParams({ page, per_page: perPage });
  if (search) params.set("search", search);
  if (kategori) params.set("kategori", kategori);
  if (bulan && bulan !== 0) params.set("bulan", bulan);
  if (tahun && tahun !== 0) params.set("tahun", tahun);

  return apiRequest(`/transaksi/pengumpulan?${params}`, {
    auth: "staff",
    fallbackError: "Gagal mengambil data pengumpulan.",
  });
}

/**
 * GET /api/transaksi/penyaluran
 */
export async function getPenyaluran({
  search = "",
  bulan = 0,
  tahun = 0,
  page = 1,
  perPage = 10,
} = {}) {
  const params = new URLSearchParams({ page, per_page: perPage });
  if (search) params.set("search", search);
  if (bulan && bulan !== 0) params.set("bulan", bulan);
  if (tahun && tahun !== 0) params.set("tahun", tahun);

  return apiRequest(`/transaksi/penyaluran?${params}`, {
    auth: "staff",
    fallbackError: "Gagal mengambil data penyaluran.",
  });
}

/**
 * POST /api/transaksi/pengumpulan
 */
export async function savePengumpulan({
  muzakki_id,
  kategori,
  nominal,
  metode,
  keterangan,
}) {
  return apiRequest("/transaksi/pengumpulan", {
    method: "POST",
    body: {
      muzakki_id,
      kategori,
      nominal: Number(nominal),
      metode,
      keterangan,
    },
    auth: "staff",
    fallbackError: "Gagal menyimpan transaksi pengumpulan.",
  });
}

/**
 * POST /api/transaksi/penyaluran
 */
export async function savePenyaluran({
  mustahik_id,
  program_id,
  program,
  nominal,
  metode,
  keterangan,
}) {
  return apiRequest("/transaksi/penyaluran", {
    method: "POST",
    body: {
      mustahik_id,
      program_id,
      program,
      nominal: Number(nominal),
      metode,
      keterangan,
    },
    auth: "staff",
    fallbackError: "Gagal menyimpan transaksi penyaluran.",
  });
}

/**
 * GET all transactions (masuk + keluar) combined for Transaksi page.
 */
export async function getAllTransaksi({
  search = "",
  dateFrom = "",
  dateTo = "",
  jenis = "",
} = {}) {
  const params = new URLSearchParams({ per_page: 200 });
  if (search) params.set("search", search);

  const [masukJson, keluarJson] = await Promise.all([
    apiRequest(`/transaksi/pengumpulan?${params}`, {
      auth: "staff",
      fallbackError: "Gagal mengambil data transaksi masuk.",
    }),
    apiRequest(`/transaksi/penyaluran?${params}`, {
      auth: "staff",
      fallbackError: "Gagal mengambil data transaksi keluar.",
    }),
  ]);

  const masukRows = (masukJson?.data || []).map((t) => ({
    ...t,
    status: "Masuk",
  }));
  const keluarRows = (keluarJson?.data || []).map((t) => ({
    ...t,
    status: "Keluar",
  }));

  let rows = [...masukRows, ...keluarRows].sort(
    (a, b) => new Date(b.tanggal) - new Date(a.tanggal)
  );

  if (jenis === "Masuk") {
    rows = masukRows.sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal));
  }
  if (jenis === "Keluar") {
    rows = keluarRows.sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal));
  }
  if (dateFrom) rows = rows.filter((r) => r.tanggal >= dateFrom);
  if (dateTo) rows = rows.filter((r) => String(r.tanggal || "").slice(0, 10) <= dateTo);

  return {
    rows,
    totalMasuk:
      masukJson?.meta?.total_nominal ??
      masukRows.reduce((s, r) => s + Number(r.nominal || 0), 0),
    totalKeluar:
      keluarJson?.meta?.total_nominal ??
      keluarRows.reduce((s, r) => s + Number(r.nominal || 0), 0),
    totalTransaksi: masukRows.length + keluarRows.length,
  };
}

/**
 * GET saldo kas: total masuk - total keluar dari seluruh transaksi.
 */
export async function getDashboardSaldo() {
  const [masukJson, keluarJson] = await Promise.all([
    apiRequest("/transaksi/pengumpulan?per_page=1", {
      auth: "staff",
      fallbackError: "Gagal mengambil saldo pengumpulan.",
    }),
    apiRequest("/transaksi/penyaluran?per_page=1", {
      auth: "staff",
      fallbackError: "Gagal mengambil saldo penyaluran.",
    }),
  ]);

  const totalMasuk = Number(masukJson?.meta?.total_nominal ?? 0);
  const totalKeluar = Number(keluarJson?.meta?.total_nominal ?? 0);
  return {
    totalMasuk,
    totalKeluar,
    saldo: totalMasuk - totalKeluar,
  };
}

/**
 * DELETE /api/transaksi/{id} (khusus Administrator)
 */
export async function deleteTransaksi(id) {
  return apiRequest(`/transaksi/${id}`, {
    method: "DELETE",
    auth: "staff",
    fallbackError: "Gagal menghapus transaksi.",
  });
}
