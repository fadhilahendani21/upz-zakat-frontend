import { useState, useEffect, useCallback } from "react";
import {
  Users,
  HeartHandshake,
  HandCoins,
  ClipboardList,
  RefreshCw,
} from "lucide-react";
import { getPublicLaporan } from "../../services/donasiService";
import { formatRupiahShort } from "../../utils/formatRupiah";
import { getPublicPengaturan } from "../../services/pengaturanService";
import { getFriendlyErrorMessage } from "../../services/apiClient";
import { getStoredJson } from "../../utils/storage";

export default function StatsBar() {
  const currentYear = new Date().getFullYear();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [berandaCustom, setBerandaCustom] = useState(() =>
    getStoredJson("upz_beranda_settings", null)
  );

  useEffect(() => {
    getPublicPengaturan("beranda").then((data) => {
      if (data) setBerandaCustom(data);
    });

    const handleUpdate = (e) => {
      if (e?.detail) setBerandaCustom(e.detail);
    };
    window.addEventListener("upz_beranda_updated", handleUpdate);
    window.addEventListener("storage", handleUpdate);
    return () => {
      window.removeEventListener("upz_beranda_updated", handleUpdate);
      window.removeEventListener("storage", handleUpdate);
    };
  }, []);

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getPublicLaporan(currentYear);
      setStats(res || null);
    } catch (err) {
      setStats(null);
      setError(getFriendlyErrorMessage(err, "Gagal memuat statistik."));
    } finally {
      setLoading(false);
    }
  }, [currentYear]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const totalMuzakki = stats?.total_muzakki ?? 0;
  const totalMasuk = stats?.total_masuk ?? 0;
  const totalMustahik = stats?.total_mustahik ?? 0;
  const totalProgram = stats?.total_program ?? 0;
  const tahun = stats?.tahun ?? currentYear;

  const items = [
    {
      icon: Users,
      value: error
        ? "—"
        : totalMuzakki > 0
          ? `${totalMuzakki.toLocaleString("id-ID")}+`
          : `${totalMuzakki}`,
      label: berandaCustom?.infoTambahan?.labelMuzakki || "Muzakki Terdaftar",
    },
    {
      icon: HandCoins,
      value: error
        ? "—"
        : `Rp ${formatRupiahShort(totalMasuk)}${totalMasuk > 0 ? "+" : ""}`,
      label: `Dana Terkumpul (${tahun})`,
    },
    {
      icon: HeartHandshake,
      value: error
        ? "—"
        : totalMustahik > 0
          ? `${totalMustahik.toLocaleString("id-ID")}+`
          : `${totalMustahik}`,
      label: berandaCustom?.infoTambahan?.labelMustahik || "Mustahik Terbantu",
    },
    {
      icon: ClipboardList,
      value: error
        ? "—"
        : totalProgram > 0
          ? `${totalProgram}+`
          : `${totalProgram}`,
      label: "Program Penyaluran",
    },
  ];

  const taglineTeks =
    berandaCustom?.infoTambahan?.taglineBanner ||
    "Bersama zakat, kita bangun kebaikan dan keberkahan.";
  const kutipanSumber = berandaCustom?.kutipan?.sumber;

  return (
    <section className="relative z-[1] mx-auto w-full max-w-none px-3 pt-1 pb-4 sm:px-5 sm:pt-1.5 sm:pb-5 lg:px-6 xl:px-8 lg:pt-2 lg:pb-6">
      <div className="flex flex-col gap-3 rounded-2xl bg-gradient-to-r from-brand-700 via-brand-600 to-brand-700 px-4 py-3.5 shadow-md shadow-brand-900/10 sm:px-5 sm:py-4 lg:flex-row lg:items-center lg:gap-0 lg:px-6 lg:py-4 xl:px-8">
        <div className="flex-1">
          <div className="grid grid-cols-2 gap-x-4 gap-y-5 lg:grid-cols-4 lg:gap-x-5 lg:pr-7">
            {items.map((item, idx) => (
              <div
                key={item.label}
                className={`flex min-w-0 items-center gap-2.5 sm:gap-3 ${
                  idx > 0 ? "lg:border-l lg:border-white/15 lg:pl-5 xl:pl-6" : ""
                }`}
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/18 text-white ring-1 ring-white/15 sm:h-11 sm:w-11">
                  <item.icon size={19} />
                </div>

                <div className="min-w-0">
                  {loading ? (
                    <div className="mb-1 h-5 w-16 animate-pulse rounded bg-white/20" />
                  ) : (
                    <p className="break-words text-base font-bold leading-tight text-white sm:text-lg">
                      {item.value}
                    </p>
                  )}

                  <p className="mt-1 text-[10px] leading-snug text-brand-100 sm:text-xs">
                    {item.label}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {error && !loading && (
            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-white/15 pt-2.5 text-[11px] text-amber-100 lg:mr-7">
              <span>Data statistik sedang tidak dapat dimuat.</span>
              <button
                type="button"
                onClick={loadStats}
                className="inline-flex items-center gap-1 rounded-md bg-white/15 px-2.5 py-1 font-semibold text-white transition hover:bg-white/25 cursor-pointer"
              >
                <RefreshCw size={11} />
                Coba Lagi
              </button>
            </div>
          )}
        </div>

        <div className="flex shrink-0 items-start gap-2 border-t border-white/15 pt-4 lg:w-56 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0 xl:w-64 xl:pl-7">
          <span className="text-2xl font-serif leading-none text-brand-300">
            &ldquo;
          </span>

          <div>
            <p className="text-xs italic leading-relaxed text-white sm:text-sm">
              {taglineTeks}
            </p>
            {kutipanSumber && (
              <p className="text-[10px] text-brand-200 mt-0.5 font-medium">
                — {kutipanSumber}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
