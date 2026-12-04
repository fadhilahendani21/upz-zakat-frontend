import { useState, useEffect, useCallback } from "react";
import {
  Download,
  Eye,
  CheckCircle,
  Clock,
  XCircle,
  Filter,
  Search,
  X,
} from "lucide-react";
import { getMuzakkiTransaksi } from "../../services/muzakkiPortalService";
import { getFriendlyErrorMessage } from "../../services/apiClient";
import { getStoredJson } from "../../utils/storage";
import { useToast } from "../../contexts/ToastContext";
import ErrorBanner from "../../components/common/ErrorBanner";

export default function RiwayatPembayaran() {
  const toast = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("semua");
  const [riwayat, setRiwayat] = useState([]);
  const [summary, setSummary] = useState({
    total_zakat: 0,
    total_transaksi: 0,
  });
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [selectedItem, setSelectedItem] = useState(null);

  const currentYear = String(new Date().getFullYear());
  const userStored = getStoredJson("muzakki_user", {}) || {};

  const loadRiwayat = useCallback(async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await getMuzakkiTransaksi({});
      setRiwayat(Array.isArray(res?.data) ? res.data : []);
      setSummary(res?.summary || { total_zakat: 0, total_transaksi: 0 });
    } catch (err) {
      setRiwayat([]);
      setSummary({ total_zakat: 0, total_transaksi: 0 });
      setErrorMsg(
        getFriendlyErrorMessage(err, "Gagal memuat riwayat pembayaran.")
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRiwayat();
  }, [loadRiwayat]);

  const filteredRiwayat = riwayat.filter((item) => {
    const keyword = searchTerm.toLowerCase();
    const jenisText = (item.jenis_zakat || item.jenis || "").toLowerCase();
    const periodeText = (item.periode || "").toLowerCase();
    const metodeText = (item.metode || "").toLowerCase();
    const kodeText = (item.kode || "").toLowerCase();

    const matchSearch =
      jenisText.includes(keyword) ||
      periodeText.includes(keyword) ||
      metodeText.includes(keyword) ||
      kodeText.includes(keyword);

    const matchStatus =
      filterStatus === "semua" ||
      (item.status || "").toLowerCase() === filterStatus.toLowerCase();

    return matchSearch && matchStatus;
  });

  const formatRupiah = (amount) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const handleView = (item) => {
    setSelectedItem(item);
  };

  const handleDownload = (item) => {
    const jenisLabel = item.jenis_zakat || item.jenis || "Zakat";
    const text = [
      "BUKTI PEMBAYARAN ZAKAT - UPZ UNIVERSITAS SILIWANGI",
      "==================================================",
      `Kode Transaksi : ${item.kode || item.id}`,
      `Tanggal        : ${item.tanggal || "-"}`,
      `Nama Muzakki   : ${userStored?.name || "-"}`,
      `Jenis Zakat    : ${jenisLabel}`,
      `Periode        : ${item.periode || "-"}`,
      `Metode         : ${item.metode || "-"}`,
      `Nominal        : ${formatRupiah(item.nominal)}`,
      `Status         : ${item.status || "-"}`,
      "==================================================",
    ].join("\n");

    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    try {
      a.href = url;
      a.download = `bukti-zakat-${item.kode || item.id}.txt`;
      document.body.appendChild(a);
      a.click();
      toast.success("Bukti pembayaran berhasil diunduh.");
    } finally {
      a.remove();
      URL.revokeObjectURL(url);
    }
  };

  const now = new Date();
  const bulanIniVerified = riwayat
    .filter((r) => {
      if ((r.status || "").toLowerCase() !== "lunas") return false;
      const d = r.created_at ? new Date(r.created_at) : null;
      return d && d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
    })
    .reduce((s, r) => s + Number(r.nominal || 0), 0);

  const primaryMetode = riwayat[0]?.metode || "Potong Gaji / Transfer";

  return (
    <div className="p-4 sm:p-6 space-y-5">
      {/* =====================================================
          FILTER & SEARCH
      ===================================================== */}
      <div className="bg-white border border-gray-200 rounded-xl p-3.5 sm:p-4">
        <div className="flex flex-col md:flex-row gap-3">
          {/* Search */}
          <div className="flex-1 relative">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              placeholder="Cari jenis, periode, atau metode..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3.5 py-2.5 text-sm border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            />
          </div>

          {/* Filter */}
          <div className="flex items-center gap-2">
            <Filter
              size={17}
              className="text-gray-500 shrink-0"
            />

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full md:w-auto px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg bg-white outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            >
              <option value="semua">Semua Status</option>
              <option value="lunas">Lunas</option>
              <option value="proses">Proses</option>
              <option value="ditolak">Ditolak</option>
            </select>
          </div>
        </div>
      </div>

      {errorMsg ? (
        <ErrorBanner
          variant="card"
          title="Gagal Memuat Riwayat Pembayaran"
          message={errorMsg}
          onRetry={loadRiwayat}
          retrying={loading}
        />
      ) : (
        <>
      {/* =====================================================
          SUMMARY CARDS
      ===================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {/* Total Zakat */}
        <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 text-white rounded-xl p-4">
          <p className="text-emerald-100 text-xs sm:text-sm">
            Total Zakat Terverifikasi ({currentYear})
          </p>

          <p className="text-xl sm:text-2xl font-bold mt-1">
            {formatRupiah(summary.total_zakat || 0)}
          </p>

          <p className="text-emerald-100 text-[11px] sm:text-xs mt-1">
            {summary.total_transaksi || 0} transaksi berhasil
          </p>
        </div>

        {/* Zakat Bulan Ini */}
        <div className="bg-white border border-gray-200 rounded-xl p-4">
          <p className="text-gray-500 text-xs sm:text-sm">
            Zakat Bulan Ini
          </p>

          <p className="text-xl sm:text-2xl font-bold text-gray-900 mt-1">
            {formatRupiah(bulanIniVerified)}
          </p>

          <div className="flex items-center gap-1 mt-1">
            <CheckCircle
              size={13}
              className={bulanIniVerified > 0 ? "text-emerald-600" : "text-gray-400"}
            />

            <p className={`text-[11px] sm:text-xs font-medium ${bulanIniVerified > 0 ? "text-emerald-600" : "text-gray-500"}`}>
              {bulanIniVerified > 0 ? "Sudah dibayar bulan ini" : "Belum ada pembayaran lunas bulan ini"}
            </p>
          </div>
        </div>

        {/* Metode */}
        <div className="bg-white border border-gray-200 rounded-xl p-4 sm:col-span-2 lg:col-span-1">
          <p className="text-gray-500 text-xs sm:text-sm">
            Metode Pembayaran Terakhir
          </p>

          <p className="text-base sm:text-lg font-semibold text-gray-900 mt-1">
            {primaryMetode}
          </p>

          <p className="text-gray-500 text-[11px] sm:text-xs mt-1">
            Tercatat di sistem UPZ
          </p>
        </div>
      </div>

      {/* =====================================================
          PAYMENT TABLE
      ===================================================== */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {/* Table Header */}
        <div className="px-4 py-3 border-b border-gray-200">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-sm sm:text-base font-semibold text-gray-900">
                Daftar Pembayaran
              </h3>

              <p className="text-xs text-gray-500 mt-0.5">
                {filteredRiwayat.length} transaksi ditemukan
              </p>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px]">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left text-[11px] font-semibold text-gray-600 uppercase">
                  No
                </th>

                <th className="px-4 py-3 text-left text-[11px] font-semibold text-gray-600 uppercase">
                  Tanggal
                </th>

                <th className="px-4 py-3 text-left text-[11px] font-semibold text-gray-600 uppercase">
                  Jenis Zakat
                </th>

                <th className="px-4 py-3 text-left text-[11px] font-semibold text-gray-600 uppercase">
                  Periode
                </th>

                <th className="px-4 py-3 text-left text-[11px] font-semibold text-gray-600 uppercase">
                  Nominal
                </th>

                <th className="px-4 py-3 text-left text-[11px] font-semibold text-gray-600 uppercase">
                  Metode
                </th>

                <th className="px-4 py-3 text-left text-[11px] font-semibold text-gray-600 uppercase">
                  Status
                </th>

                <th className="px-4 py-3 text-center text-[11px] font-semibold text-gray-600 uppercase">
                  Aksi
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-sm text-gray-500">
                    Memuat riwayat pembayaran...
                  </td>
                </tr>
              ) : filteredRiwayat.map((item, idx) => (
                <tr
                  key={item.id}
                  className="hover:bg-gray-50 transition"
                >
                  {/* No */}
                  <td className="px-4 py-3 text-sm text-gray-700">
                    {idx + 1}
                  </td>

                  {/* Tanggal */}
                  <td className="px-4 py-3 text-sm text-gray-700 whitespace-nowrap">
                    {item.tanggal}
                  </td>

                  {/* Jenis */}
                  <td className="px-4 py-3">
                    <p className="text-sm font-medium text-gray-900 whitespace-nowrap">
                      {item.jenis_zakat || item.jenis}
                    </p>
                    {item.kode && (
                      <p className="text-[11px] font-mono text-gray-400">
                        {item.kode}
                      </p>
                    )}
                  </td>

                  {/* Periode */}
                  <td className="px-4 py-3 text-sm text-gray-600 whitespace-nowrap">
                    {item.periode}
                  </td>

                  {/* Nominal */}
                  <td className="px-4 py-3">
                    <p className="text-sm font-semibold text-emerald-600 whitespace-nowrap">
                      {formatRupiah(item.nominal)}
                    </p>
                  </td>

                  {/* Metode */}
                  <td className="px-4 py-3 text-sm text-gray-600 whitespace-nowrap">
                    {item.metode}
                  </td>

                  {/* Status */}
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium whitespace-nowrap ${
                        item.status === "Lunas"
                          ? "bg-emerald-100 text-emerald-700"
                          : item.status === "Proses"
                          ? "bg-yellow-100 text-yellow-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {item.status === "Lunas" ? (
                        <CheckCircle size={12} />
                      ) : item.status === "Ditolak" ? (
                        <XCircle size={12} />
                      ) : (
                        <Clock size={12} />
                      )}

                      {item.status}
                    </span>
                  </td>

                  {/* Aksi */}
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleView(item)}
                        title="Lihat detail"
                        className="p-1.5 text-gray-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition"
                      >
                        <Eye size={16} />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDownload(item)}
                        title="Download bukti"
                        className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                      >
                        <Download size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Empty State */}
        {!loading && filteredRiwayat.length === 0 && (
          <div className="py-10 px-4 text-center">
            <div className="w-10 h-10 mx-auto rounded-full bg-gray-100 flex items-center justify-center mb-3">
              <Search
                size={18}
                className="text-gray-400"
              />
            </div>

            <p className="text-sm font-medium text-gray-700">
              Tidak ada riwayat pembayaran
            </p>

            <p className="text-xs text-gray-500 mt-1">
              Coba gunakan kata kunci atau filter yang berbeda.
            </p>
          </div>
        )}
      </div>
        </>
      )}

      {/* Modal Detail Transaksi */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="text-base font-bold text-gray-900">Detail Pembayaran Zakat</h3>
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={18} />
              </button>
            </div>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Kode</span>
                <span className="font-mono font-semibold text-gray-900">{selectedItem.kode || selectedItem.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Tanggal</span>
                <span className="text-gray-900">{selectedItem.tanggal}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Jenis Zakat</span>
                <span className="font-medium text-gray-900">{selectedItem.jenis_zakat || selectedItem.jenis}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Periode</span>
                <span className="text-gray-900">{selectedItem.periode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Metode</span>
                <span className="text-gray-900">{selectedItem.metode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Status</span>
                <span className="font-semibold text-gray-900">{selectedItem.status}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-gray-100">
                <span className="text-gray-500">Nominal</span>
                <span className="text-base font-bold text-emerald-600">{formatRupiah(selectedItem.nominal)}</span>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => handleDownload(selectedItem)}
                className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs sm:text-sm font-medium hover:bg-emerald-700"
              >
                Unduh Bukti
              </button>
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className="px-4 py-2 rounded-lg border border-gray-200 text-gray-700 text-xs sm:text-sm font-medium hover:bg-gray-50"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}