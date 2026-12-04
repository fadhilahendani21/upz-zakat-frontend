import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Wallet, HandCoins, Landmark, Users, ChevronDown } from "lucide-react";
import StatCard from "../../components/dashboard/StatCard";
import LineChartCard from "../../components/dashboard/LineChartCard";
import DonutChartCard from "../../components/dashboard/DonutChartCard";
import TransactionList from "../../components/dashboard/TransactionList";
import ProgramProgress from "../../components/dashboard/ProgramProgress";
import ErrorBanner from "../../components/common/ErrorBanner";
import { getAllDashboardData } from "../../services/dashboardService";
import { getStaffToken } from "../../services/apiClient";
import { formatRupiah } from "../../utils/formatRupiah";

// Buat opsi tahun: 3 tahun ke belakang + tahun ini + All Time
const THIS_YEAR  = new Date().getFullYear();
const TAHUN_OPTIONS = [
  { label: "Semua Waktu", value: "all" },
  ...Array.from({ length: 4 }, (_, i) => THIS_YEAR - i).map((y) => ({
    label: String(y),
    value: y,
  })),
];

export default function DashboardHome() {
  const navigate = useNavigate();
  const [tahun, setTahun]     = useState(THIS_YEAR);
  const [stats, setStats]       = useState(null);
  const [ringkasan, setRingkasan] = useState([]);
  const [grafik, setGrafik]     = useState([]);
  const [transaksi, setTransaksi] = useState([]);
  const [program, setProgram]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);

  async function fetchData(selectedTahun) {
    setLoading(true);
    setError(null);
    try {
      const data = await getAllDashboardData(selectedTahun);
      setStats(data.stats);
      setRingkasan(data.ringkasanDana);
      setGrafik(data.grafik);
      setTransaksi(data.transaksi);
      setProgram(data.program);
    } catch (err) {
      setError(err?.message || "Gagal memuat data dashboard.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!getStaffToken()) {
      navigate("/masuk", { replace: true });
      return;
    }
    fetchData(tahun);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleTahunChange(val) {
    const parsed = val === "all" ? "all" : parseInt(val, 10);
    setTahun(parsed);
    fetchData(parsed);
  }

  const selectedLabel = TAHUN_OPTIONS.find((o) => String(o.value) === String(tahun))?.label ?? String(tahun);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="w-10 h-10 border-4 border-green-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-gray-500 text-sm">Memuat data dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-full max-w-md">
          <ErrorBanner
            variant="card"
            title="Gagal Memuat Data Dashboard"
            message={error}
            onRetry={() => fetchData(tahun)}
          />
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Filter Tahun */}
      <div className="flex items-center justify-between mb-5">
        <p className="text-sm text-gray-500">
          Menampilkan data:{" "}
          <span className="font-semibold text-gray-800">{selectedLabel}</span>
        </p>

        <div className="relative">
          <select
            value={String(tahun)}
            onChange={(e) => handleTahunChange(e.target.value)}
            className="appearance-none pl-3 pr-8 py-2 rounded-lg border border-gray-200 bg-white text-sm font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 transition cursor-pointer shadow-sm"
          >
            {TAHUN_OPTIONS.map((opt) => (
              <option key={String(opt.value)} value={String(opt.value)}>
                {opt.label}
              </option>
            ))}
          </select>
          <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          icon={Wallet}
          label="Total Dana Terkumpul"
          value={formatRupiah(stats?.totalDanaTerkumpul ?? 0)}
          color="green"
        />
        <StatCard
          icon={HandCoins}
          label="Total Dana Disalurkan"
          value={formatRupiah(stats?.totalDanaDisalurkan ?? 0)}
          color="blue"
        />
        <StatCard
          icon={Landmark}
          label="Saldo Kas & Bank"
          value={formatRupiah(stats?.saldoKasBank ?? 0)}
          color="yellow"
        />
        <StatCard
          icon={Users}
          label="Total Muzakki"
          value={`${(stats?.totalMuzakki ?? 0).toLocaleString("id-ID")} Orang`}
          color="purple"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-6">
        <LineChartCard data={grafik} isAllTime={tahun === "all"} />
        <DonutChartCard data={ringkasan} />
      </div>

      {/* Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <TransactionList data={transaksi} />
        <ProgramProgress data={program} />
      </div>
    </div>
  );
}
