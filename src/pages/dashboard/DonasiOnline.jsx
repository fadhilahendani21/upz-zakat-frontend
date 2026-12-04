import { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  CreditCard,
  Globe,
  Search,
  TrendingUp,
  XCircle,
} from "lucide-react";
import StatCard from "../../components/dashboard/StatCard";
import ConfirmModal from "../../components/common/ConfirmModal";
import ErrorBanner from "../../components/common/ErrorBanner";
import { getDonasiOnline, verifyDonasi, rejectDonasi } from "../../services/donasiService";
import { useToast } from "../../contexts/ToastContext";

function formatRupiah(v) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency", currency: "IDR", minimumFractionDigits: 0,
  }).format(v ?? 0);
}

function formatTgl(iso) {
  if (!iso) return "-";
  return new Date(iso).toLocaleString("id-ID", {
    day: "numeric", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

const METODE_BADGE = {
  "Transfer Bank": "bg-blue-50 text-blue-700",
  "QRIS":          "bg-purple-50 text-purple-700",
  "E-Wallet":      "bg-pink-50 text-pink-700",
};

const STATUS_BADGE = {
  menunggu_verifikasi: {
    label: "Menunggu Verifikasi",
    cls: "bg-amber-50 text-amber-700 border border-amber-200",
    Icon: Clock,
  },
  terverifikasi: {
    label: "Terverifikasi",
    cls: "bg-emerald-50 text-emerald-700 border border-emerald-200",
    Icon: CheckCircle2,
  },
  ditolak: {
    label: "Ditolak",
    cls: "bg-red-50 text-red-700 border border-red-200",
    Icon: XCircle,
  },
};

const STATUS_TABS = [
  { key: "all", label: "Semua" },
  { key: "menunggu_verifikasi", label: "Menunggu Verifikasi" },
  { key: "terverifikasi", label: "Terverifikasi" },
  { key: "ditolak", label: "Ditolak" },
];

export default function DonasiOnline() {
  const toast = useToast();
  const [data, setData]     = useState([]);
  const [meta, setMeta]     = useState({ total: 0, total_nominal: 0, pending_count: 0, top_metode: "-", current_page: 1, last_page: 1 });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage]     = useState(1);
  const [actingId, setActingId] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null); // { type: "verify"|"reject", row }
  const [confirmError, setConfirmError] = useState("");

  const fetchData = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const res = await getDonasiOnline({ search, status: statusFilter, page, perPage: 10 });
      setData(res.data ?? []);
      setMeta(res.meta ?? { total: 0, total_nominal: 0, pending_count: 0, top_metode: "-", current_page: 1, last_page: 1 });
    } catch (err) {
      setData([]);
      setLoadError(err?.message || "Gagal memuat data donasi online.");
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, page]);

  useEffect(() => {
    const t = setTimeout(fetchData, search ? 400 : 0);
    return () => clearTimeout(t);
  }, [fetchData, search]);

  async function handleConfirmAction() {
    if (!confirmAction?.row?.id) return;
    const { type, row } = confirmAction;
    setActingId(row.id);
    setConfirmError("");
    try {
      if (type === "verify") {
        await verifyDonasi(row.id);
        toast.success("Donasi berhasil diverifikasi dan masuk ke saldo resmi.");
      } else {
        await rejectDonasi(row.id);
        toast.success("Transaksi donasi telah ditolak.");
      }
      setConfirmAction(null);
      await fetchData();
    } catch (err) {
      setConfirmError(
        err?.message ||
          (type === "verify"
            ? "Gagal memverifikasi donasi."
            : "Gagal menolak donasi.")
      );
    } finally {
      setActingId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard icon={TrendingUp}  label="Donasi Terverifikasi" value={loadError ? "—" : formatRupiah(meta.total_nominal ?? 0)} color="emerald" loading={loading} />
        <StatCard icon={Clock}       label="Menunggu Verifikasi"  value={loadError ? "—" : `${meta.pending_count ?? 0} Transaksi`} color="amber"   loading={loading} />
        <StatCard icon={CreditCard}  label="Metode Terbanyak"     value={loadError ? "—" : (meta.top_metode || "Transfer Bank")}    color="purple"  loading={loading} />
      </div>

      {loadError && (
        <ErrorBanner message={loadError} onRetry={fetchData} />
      )}

      {/* Table */}
      <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 border-b border-gray-100">
          <div className="flex flex-wrap items-center gap-2">
            {STATUS_TABS.map((tab) => {
              const isActive = statusFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => { setStatusFilter(tab.key); setPage(1); }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                    isActive
                      ? "bg-brand-600 text-white shadow-xs"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {tab.label}
                  {tab.key === "menunggu_verifikasi" && (meta.pending_count ?? 0) > 0 && (
                    <span className={`ml-1.5 px-1.5 py-0.5 rounded-full text-[10px] ${
                      isActive ? "bg-white/20 text-white" : "bg-amber-200 text-amber-800"
                    }`}>
                      {meta.pending_count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <div className="relative w-full sm:w-64">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Cari kode / kategori..."
              className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2 pl-9 pr-3 text-sm text-gray-700 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-[960px] w-full text-left border-collapse">
            <thead className="bg-gray-50 text-xs font-semibold uppercase tracking-wide text-gray-600">
              <tr>
                <th className="px-5 py-3">Kode</th>
                <th className="px-5 py-3">Tanggal</th>
                <th className="px-5 py-3">Kategori</th>
                <th className="px-5 py-3">Program</th>
                <th className="px-5 py-3">Keterangan</th>
                <th className="px-5 py-3">Metode</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Nominal</th>
                <th className="px-5 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={9} className="px-5 py-12 text-center">
                    <div className="w-7 h-7 border-2 border-gray-200 border-t-brand-500 rounded-full animate-spin mx-auto" />
                    <p className="text-gray-400 text-sm mt-3">Memuat data donasi...</p>
                  </td>
                </tr>
              ) : loadError ? (
                <tr>
                  <td colSpan={9} className="px-5 py-12 text-center text-sm text-gray-500">
                    Data donasi tidak dapat dimuat. Klik <strong>Coba Lagi</strong> di atas.
                  </td>
                </tr>
              ) : data.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-5 py-16 text-center">
                    <Globe size={36} className="mx-auto text-gray-200 mb-3" />
                    <p className="text-sm text-gray-500">Belum ada donasi online untuk filter ini.</p>
                    <p className="text-xs text-gray-400 mt-1">Donasi akan muncul di sini setelah publik mengisi form di halaman /donasi atau /zakat</p>
                  </td>
                </tr>
              ) : data.map((row) => {
                const statusInfo = STATUS_BADGE[row.status] ?? STATUS_BADGE.terverifikasi;
                const StatusIcon = statusInfo.Icon;
                const isPending = row.status === "menunggu_verifikasi";
                const isBusy = actingId === row.id;

                return (
                  <tr key={row.id} className="border-t border-gray-100 hover:bg-gray-50/50 transition-colors">
                    <td className="px-5 py-3.5 font-mono text-xs font-semibold text-brand-700">{row.kode}</td>
                    <td className="px-5 py-3.5 text-sm text-gray-600">{formatTgl(row.tanggal)}</td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-semibold text-brand-700">
                        {row.kategori}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      {row.program_nama ? (
                        <span className="inline-flex rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                          {row.program_nama}
                        </span>
                      ) : (
                        <span className="text-xs text-gray-400">Umum</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-sm text-gray-500 max-w-[200px] truncate">{row.deskripsi ?? "-"}</td>
                    <td className="px-5 py-3.5">
                      <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                        METODE_BADGE[row.metode] ?? "bg-gray-100 text-gray-600"
                      }`}>
                        {row.metode ?? "-"}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusInfo.cls}`}>
                        <StatusIcon size={12} />
                        {statusInfo.label}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right font-bold text-emerald-700">{formatRupiah(row.nominal)}</td>
                    <td className="px-5 py-3.5 text-right">
                      {isPending ? (
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => {
                              setConfirmError("");
                              setConfirmAction({ type: "verify", row });
                            }}
                            className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 disabled:opacity-50 transition"
                          >
                            Verifikasi
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => {
                              setConfirmError("");
                              setConfirmAction({ type: "reject", row });
                            }}
                            className="px-2.5 py-1 rounded-lg border border-red-200 bg-red-50 text-red-700 text-xs font-semibold hover:bg-red-100 disabled:opacity-50 transition"
                          >
                            Tolak
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-gray-400">-</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {!loading && meta.last_page > 1 && (
          <div className="flex items-center justify-between px-5 py-3.5 border-t border-gray-100">
            <p className="text-xs text-gray-500">
              Halaman {meta.current_page} dari {meta.last_page} • {meta.total} donasi
            </p>
            <div className="flex items-center gap-1">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}
                className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-40 transition">
                <ChevronLeft size={15} />
              </button>
              <button onClick={() => setPage((p) => Math.min(meta.last_page, p + 1))} disabled={page === meta.last_page}
                className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-40 transition">
                <ChevronRight size={15} />
              </button>
            </div>
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={!!confirmAction}
        onClose={() => {
          if (actingId) return;
          setConfirmAction(null);
          setConfirmError("");
        }}
        onConfirm={handleConfirmAction}
        title={
          confirmAction?.type === "verify"
            ? "Verifikasi Donasi Online?"
            : "Tolak Donasi Online?"
        }
        message={
          confirmAction?.row ? (
            confirmAction.type === "verify" ? (
              <span>
                Verifikasi donasi <strong>{confirmAction.row.kode}</strong> sebesar{" "}
                <strong>{formatRupiah(confirmAction.row.nominal)}</strong> agar
                masuk ke saldo dan laporan resmi?
              </span>
            ) : (
              <span>
                Apakah Anda yakin ingin menolak transaksi donasi{" "}
                <strong>{confirmAction.row.kode}</strong> sebesar{" "}
                <strong>{formatRupiah(confirmAction.row.nominal)}</strong>?
              </span>
            )
          ) : (
            ""
          )
        }
        confirmText={
          confirmAction?.type === "verify" ? "Ya, Verifikasi" : "Ya, Tolak"
        }
        cancelText="Batal"
        variant={confirmAction?.type === "verify" ? "info" : "danger"}
        loading={!!actingId}
        errorMessage={confirmError}
      />
    </div>
  );
}