import { apiRequest } from "./apiClient";

/**
 * Ambil SEMUA data dashboard sekaligus dalam 1 request.
 * Mengembalikan object: { stats, ringkasanDana, grafik, transaksi, program }
 */
export async function getAllDashboardData(tahun = new Date().getFullYear()) {
  return apiRequest(`/dashboard/all?tahun=${encodeURIComponent(tahun)}`, {
    auth: "staff",
    fallbackError: "Gagal mengambil data dashboard.",
  });
}

/** @deprecated Gunakan getAllDashboardData() untuk performa lebih baik */
export async function getDashboardStats(tahun = new Date().getFullYear()) {
  const data = await getAllDashboardData(tahun);
  return data.stats;
}

/** @deprecated Gunakan getAllDashboardData() */
export async function getRingkasanDana(tahun = new Date().getFullYear()) {
  const data = await getAllDashboardData(tahun);
  return data.ringkasanDana;
}

/** @deprecated Gunakan getAllDashboardData() */
export async function getGrafikTahunan(tahun = new Date().getFullYear()) {
  const data = await getAllDashboardData(tahun);
  return data.grafik;
}

/** @deprecated Gunakan getAllDashboardData() */
export async function getTransaksiTerbaru() {
  const data = await getAllDashboardData();
  return data.transaksi;
}

/** @deprecated Gunakan getAllDashboardData() */
export async function getProgramAktif(tahun = new Date().getFullYear()) {
  const data = await getAllDashboardData(tahun);
  return data.program;
}
