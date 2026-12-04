import { useState, useEffect, useCallback } from "react";
import { ArrowLeft, Users, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import { getPublicPengurus } from "../services/pengurusService";
import { getFriendlyErrorMessage } from "../services/apiClient";
import { useSettings } from "../services/settingService";
import ErrorBanner from "../components/common/ErrorBanner";

export default function KepengurusanPage() {
  const settings = useSettings();
  const [pengurusList, setPengurusList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadPengurus = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getPublicPengurus();
      setPengurusList(Array.isArray(data) ? data : []);
    } catch (err) {
      setPengurusList([]);
      setError(
        getFriendlyErrorMessage(
          err,
          "Gagal memuat data susunan pengurus dari server."
        )
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPengurus();
  }, [loadPengurus]);

  const alamatKantor =
    settings?.profil?.alamat ||
    "Jl. Siliwangi No. 24 Kel. Kahuripan Kec. Tawang Kota Tasikmalaya 46115";

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-[#f8fff8] to-[#dff5df]">
      {/* HERO */}
      <section className="w-full bg-brand-700 text-white">
        <div className="flex min-h-[220px] w-full items-center justify-center px-6 py-10 text-center sm:min-h-[240px] lg:min-h-[260px]">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-green-200">
              Tentang Kami
            </p>
            <h1 className="mt-2 text-2xl font-bold sm:text-3xl lg:text-4xl">
              Kepengurusan
            </h1>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-green-50">
              Susunan pengurus Unit Pengumpul Zakat Universitas Siliwangi.
            </p>
          </div>
        </div>
      </section>

      {/* CONTENT */}
      <main className="w-full px-6 py-8 sm:px-8 sm:py-10 lg:px-12 xl:px-16">
        <Link
          to="/tentang"
          className="inline-flex items-center gap-2 text-sm font-semibold text-brand-700 transition-colors hover:text-brand-800"
        >
          <ArrowLeft size={16} />
          Kembali ke Tentang Kami
        </Link>

        <div className="mb-7 mt-7">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
              <Users size={20} />
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
                Struktur Organisasi
              </p>
              <h2 className="mt-1 text-xl font-bold text-gray-900 sm:text-2xl">
                Kepengurusan UPZ Zakat
              </h2>
            </div>
          </div>
        </div>

        <div className="w-full rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <h3 className="text-lg font-bold text-gray-900">1. Kepengurusan</h3>

          {/* PENASEHAT */}
          <div className="mt-7">
            <h4 className="text-base font-bold text-gray-900">Penasehat</h4>
            <ol className="mt-4 list-decimal space-y-2 pl-6 text-sm leading-6 text-gray-700">
              <li>Rektor Universitas Siliwangi</li>
              <li>Kepala Biro Umum dan Keuangan (BUK)</li>
              <li>
                Kepala Biro Akademik, Kemahasiswaan, Perencanaan dan Kerjasama
                (BAKPK)
              </li>
              <li>Dekan Fakultas di Lingkungan Universitas Siliwangi</li>
              <li>
                Ketua Lembaga Penelitian dan Pengabdian kepada Masyarakat dan
                Penjamin Mutu (LP2M-PM)
              </li>
              <li>Ketua DKM Al-Muhajirin Universitas Siliwangi</li>
            </ol>
          </div>

          {/* PENGURUS UTAMA (DINAMIS DARI DATABASE) */}
          <div className="mt-9">
            <h4 className="text-base font-bold text-gray-900">Pengurus</h4>

            {loading ? (
              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3, 4, 5].map((n) => (
                  <div
                    key={n}
                    className="rounded-xl border border-gray-100 bg-gray-50 p-4 animate-pulse space-y-2"
                  >
                    <div className="h-3.5 w-24 bg-gray-200 rounded" />
                    <div className="h-4 w-44 bg-gray-200 rounded" />
                  </div>
                ))}
              </div>
            ) : error ? (
              <div className="mt-5">
                <ErrorBanner
                  title="Gagal Memuat Susunan Pengurus"
                  message={error}
                  onRetry={loadPengurus}
                  retrying={loading}
                />
              </div>
            ) : pengurusList.length === 0 ? (
              <p className="mt-4 text-sm text-gray-500">
                Data pengurus inti belum tersedia di sistem.
              </p>
            ) : (
              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {pengurusList.map((p, idx) => (
                  <div
                    key={p.id || `${p.nama}-${idx}`}
                    className="rounded-xl border border-gray-100 bg-gray-50 p-4"
                  >
                    <p className="text-sm font-semibold text-brand-700">
                      {p.jabatan}
                    </p>
                    <p className="mt-1 text-sm leading-6 text-gray-700">
                      {p.nama}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* LEGAL FORMAL */}
          <div className="mt-9 border-t border-gray-100 pt-7">
            <h4 className="text-base font-bold text-gray-900">Legal Formal</h4>
            <p className="mt-3 text-sm leading-6 text-gray-700">
              SK Pengurus UPZ Universitas Siliwangi
            </p>
          </div>

          {/* ALAMAT KANTOR */}
          <div className="mt-7 border-t border-gray-100 pt-7">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                <MapPin size={19} />
              </div>

              <div>
                <h4 className="text-base font-bold text-gray-900">
                  Alamat Kantor
                </h4>
                <p className="mt-2 text-sm leading-6 text-gray-700">
                  Masjid Kampus Al-Muhajirin Universitas Siliwangi.
                </p>
                <p className="mt-1 text-sm leading-6 text-gray-700">
                  {alamatKantor}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-7 text-center">
          <Link
            to="/tentang"
            className="inline-flex items-center gap-2 rounded-xl bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-800"
          >
            <ArrowLeft size={16} />
            Kembali ke Tentang Kami
          </Link>
        </div>
      </main>
    </div>
  );
}
