import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  FolderHeart,
  Heart,
  Users,
  FileText,
} from "lucide-react";
import Card from "../components/common/Card";
import ErrorBanner from "../components/common/ErrorBanner";
import { getPublicPrograms } from "../services/programService";
import { getFriendlyErrorMessage } from "../services/apiClient";
import { useSettings } from "../services/settingService";

function formatRupiah(value) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

export default function ProgramPage() {
  const settings = useSettings();
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getPublicPrograms();
      const rows = Array.isArray(res?.data) ? res.data : [];
      const mapped = rows.map((item) => ({
        id: item.id,
        slug:
          item.slug ||
          item.nama
            ?.toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-|-$)/g, "") ||
          String(item.id),
        title: item.nama,
        description:
          item.deskripsi || "Program penyaluran bantuan UPZ Unsil.",
        target: Number(item.target_nominal) || 0,
        collected:
          Number(item.nominal_terkumpul) ||
          Number(item.nominal_disalurkan) ||
          0,
        jumlah_donatur: Number(item.jumlah_donatur) || 0,
        nominal_terkumpul: Number(item.nominal_terkumpul) || 0,
        icon: FolderHeart,
      }));
      setPrograms(mapped);
    } catch (err) {
      setPrograms([]);
      setError(
        getFriendlyErrorMessage(
          err,
          "Gagal memuat daftar program penyaluran dari server."
        )
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-[#f8fff8] to-[#dff5df]">
      {/* Header */}
      <section className="w-full bg-brand-700 text-white">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
          <div className="text-center">
            <h1 className="text-xl font-bold leading-tight sm:text-2xl">
              Program Penyaluran Zakat &amp; Infaq
            </h1>

            <p className="mx-auto mt-2 max-w-3xl text-xs leading-relaxed text-green-50 sm:text-sm">
              {settings?.profil?.namaSingkat || "UPZ Unsil"} menyalurkan zakat,
              infak, dan sedekah melalui berbagai program strategis yang
              transparan, akuntabel, dan berdampak langsung bagi mustahik.
            </p>
          </div>
        </div>
      </section>

      {/* Daftar Program */}
      <section className="w-full px-4 py-8 sm:px-6 sm:py-10">
        <div className="max-w-7xl mx-auto">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-gray-900 sm:text-2xl">
                Daftar Program
              </h2>
              <p className="mt-0.5 text-xs text-gray-500 sm:text-sm">
                Pilih program kebaikan untuk melihat detail capaian atau
                berdonasi langsung.
              </p>
            </div>

            {!loading && !error && (
              <span className="inline-flex items-center rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 border border-brand-200">
                {programs.length} Program Aktif
              </span>
            )}
          </div>

          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="bg-white rounded-2xl border border-gray-100 p-5 animate-pulse space-y-4"
                >
                  <div className="flex justify-between">
                    <div className="w-11 h-11 rounded-xl bg-gray-200" />
                    <div className="w-20 h-6 rounded-full bg-gray-200" />
                  </div>
                  <div className="h-5 bg-gray-200 rounded w-3/4" />
                  <div className="h-12 bg-gray-100 rounded" />
                  <div className="h-2 bg-gray-200 rounded-full" />
                  <div className="grid grid-cols-2 gap-2">
                    <div className="h-9 bg-gray-100 rounded-xl" />
                    <div className="h-9 bg-gray-200 rounded-xl" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <ErrorBanner
              variant="card"
              title="Gagal Memuat Program"
              message={error}
              onRetry={loadData}
              retrying={loading}
            />
          ) : programs.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-10 text-center">
              <div className="w-14 h-14 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center mx-auto mb-3">
                <FolderHeart size={28} />
              </div>
              <h3 className="text-base font-bold text-gray-900">
                Belum Ada Program Penyaluran Aktif
              </h3>
              <p className="mt-1 text-sm text-gray-500 max-w-md mx-auto">
                Program penyaluran aktif akan tampil di sini setelah ditambahkan oleh pengelola UPZ.
              </p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {programs.map((program, idx) => {
                const Icon = program.icon || FolderHeart;
                const percent =
                  program.target > 0
                    ? Math.min(
                        100,
                        Math.round((program.collected / program.target) * 100)
                      )
                    : 0;

                return (
                  <Card
                    key={program.id || program.title || idx}
                    className="flex flex-col"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="w-11 h-11 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
                        <Icon size={22} />
                      </div>

                      <span className="text-[11px] font-semibold text-brand-700 bg-brand-50 px-2.5 py-1 rounded-full border border-brand-100">
                        {percent}% Tercapai
                      </span>
                    </div>

                    <Link
                      to={`/program/${program.slug || program.id}`}
                      className="group/title"
                    >
                      <h3 className="text-base font-bold text-gray-900 transition-colors group-hover/title:text-brand-700 sm:text-lg">
                        {program.title}
                      </h3>
                    </Link>

                    <p className="mt-2 text-xs sm:text-sm text-gray-600 leading-relaxed flex-1 line-clamp-3">
                      {program.description}
                    </p>

                    <div className="mt-5 border-t border-gray-100 pt-3">
                      <div className="w-full h-2 rounded-full bg-gray-100 overflow-hidden">
                        <div
                          className="h-full bg-brand-500 rounded-full transition-all duration-500"
                          style={{ width: `${percent}%` }}
                        />
                      </div>

                      <div className="mt-2.5 flex items-center justify-between text-xs">
                        <span className="font-bold text-brand-700">
                          {formatRupiah(program.collected)}
                        </span>

                        <span className="text-gray-500">
                          Target {formatRupiah(program.target)}
                        </span>
                      </div>

                      <div className="mt-3 flex items-center justify-between border-t border-gray-50 pt-2 text-[11px] text-gray-500">
                        <div className="flex items-center gap-1.5">
                          <Users size={13} className="text-brand-600" />
                          <span>
                            {program.jumlah_donatur.toLocaleString("id-ID")}{" "}
                            Donatur
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <Heart size={13} className="text-brand-600" />
                          <span>{formatRupiah(program.nominal_terkumpul)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-2">
                      <Link
                        to={`/program/${program.slug || program.id}`}
                        className="flex items-center justify-center gap-1.5 rounded-xl border border-brand-300 bg-brand-50/70 px-3 py-2 text-xs font-semibold text-brand-700 transition hover:bg-brand-100 active:scale-[0.98]"
                      >
                        <FileText size={14} />
                        Detail Program
                      </Link>

                      <Link
                        to={`/donasi?program=${program.slug || program.id}`}
                        state={{ programId: program.id }}
                        className="flex items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-3 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-brand-700 active:scale-[0.98]"
                      >
                        <Heart size={14} />
                        Donasi
                      </Link>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
