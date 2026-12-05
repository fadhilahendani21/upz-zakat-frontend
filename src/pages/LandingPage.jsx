import { useState, useEffect, useCallback } from "react";
import {
  ArrowRight,
  CalendarDays,
  Newspaper,
} from "lucide-react";

import { Link } from "react-router-dom";

import Hero from "../components/landing/Hero";
import FeatureCard from "../components/landing/FeatureCard";
import StatsBar from "../components/landing/StatsBar";
import IslamicPattern from "../components/landing/IslamicPattern";
import ErrorBanner from "../components/common/ErrorBanner";
import { getPublicBerita, formatImageUrl } from "../services/beritaService";
import { getFriendlyErrorMessage } from "../services/apiClient";

export default function LandingPage() {
  const [beritaList, setBeritaList] = useState([]);
  const [loadingBerita, setLoadingBerita] = useState(true);
  const [beritaError, setBeritaError] = useState("");

  const loadNews = useCallback(async () => {
    setLoadingBerita(true);
    setBeritaError("");
    try {
      const res = await getPublicBerita({
        page: 1,
        perPage: 5,
      });

      const items = Array.isArray(res?.data) ? res.data : [];
      const mapped = items.map((item) => ({
        id: item.id,
        judul: item.judul,
        deskripsi:
          item.ringkasan ||
          (item.konten
            ? item.konten.replace(/<[^>]*>?/gm, "").slice(0, 120)
            : "Berita seputar UPZ Unsil."),
        tanggal: item.published_at
          ? new Date(item.published_at).toLocaleDateString("id-ID", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })
          : "Terbaru",
        image: formatImageUrl(item.gambar) || null,
      }));

      setBeritaList(mapped.slice(0, 5));
    } catch (err) {
      setBeritaList([]);
      setBeritaError(
        getFriendlyErrorMessage(err, "Gagal memuat berita dan informasi terbaru.")
      );
    } finally {
      setLoadingBerita(false);
    }
  }, []);

  useEffect(() => {
    loadNews();
  }, [loadNews]);

  const beritaUtama = beritaList[0] || null;
  const beritaLainnya = beritaList.slice(1, 5);

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-white via-[#f8fff8] to-[#dff5df]">
      {/* ABOVE THE FOLD: HERO + STATS BAR (1 LAYAR PENUH AWAL) */}
      <div className="relative flex min-h-[calc(100svh-4rem-1px)] sm:min-h-[calc(100svh-5rem-1px)] flex-col overflow-hidden">
        {/* Pola geometris Islami abu-abu tipis di area bawah (belakang & sekitar StatsBar + kiri bawah Hero) */}
        <IslamicPattern
          className="pointer-events-none select-none hidden sm:block absolute inset-x-0 bottom-0 z-0 h-[250px] w-full text-gray-400/30 lg:h-[280px]"
          style={{
            WebkitMaskImage:
              "linear-gradient(to top, black 0%, rgba(0,0,0,0.85) 38%, rgba(0,0,0,0.35) 70%, transparent 100%)",
            maskImage:
              "linear-gradient(to top, black 0%, rgba(0,0,0,0.85) 38%, rgba(0,0,0,0.35) 70%, transparent 100%)",
          }}
        />
        <Hero />
        <StatsBar />
      </div>

      {/* FEATURE - KARTU LAYANAN DI BAWAH */}
      <FeatureCard />

      {/* BERITA & INFORMASI */}
      <section className="w-full bg-white px-4 pt-5 pb-7 sm:px-6 sm:pt-6 sm:pb-8 lg:px-8 lg:pt-8 lg:pb-10 xl:px-8">
        <div className="mx-auto w-full max-w-none">
          {/* HEADER */}
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 className="text-2xl font-bold leading-tight text-gray-900 sm:text-3xl">
              Berita &amp; Informasi
            </h2>

            <Link
              to="/berita"
              className="hidden sm:inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-brand-200 px-3.5 py-2 text-xs font-semibold text-brand-700 transition hover:bg-brand-50 sm:px-4"
            >
              Lihat Semua
              <ArrowRight size={14} />
            </Link>
          </div>

          {loadingBerita ? (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.05fr_0.95fr]">
              <div className="h-[280px] rounded-xl border border-gray-100 bg-gray-100 animate-pulse" />
              <div className="flex flex-col gap-2">
                {[1, 2, 3, 4].map((n) => (
                  <div
                    key={n}
                    className="h-[68px] rounded-lg border border-gray-100 bg-gray-100 animate-pulse"
                  />
                ))}
              </div>
            </div>
          ) : beritaError ? (
            <ErrorBanner
              variant="card"
              title="Berita Tidak Dapat Dimuat"
              message={beritaError}
              onRetry={loadNews}
              retrying={loadingBerita}
            />
          ) : !beritaUtama ? (
            <div className="rounded-xl border border-gray-200 bg-gray-50/70 px-6 py-10 text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <Newspaper size={22} />
              </div>
              <p className="text-sm font-semibold text-gray-800">
                Belum Ada Berita Dipublikasikan
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Berita dan informasi kegiatan terbaru UPZ Unsil akan tampil di sini.
              </p>
            </div>
          ) : (
            <div
              className={`grid grid-cols-1 items-stretch gap-4 ${
                beritaLainnya.length > 0 ? "lg:grid-cols-[1.05fr_0.95fr]" : ""
              }`}
            >
              {/* BERITA UTAMA */}
              <Link
                to={`/berita/${beritaUtama.id}`}
                className="group flex min-w-0 flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-md"
              >
                {beritaUtama.image ? (
                  <div className="relative h-[170px] shrink-0 overflow-hidden bg-brand-800 sm:h-[190px]">
                    <img
                      src={formatImageUrl(beritaUtama.image)}
                      alt={beritaUtama.judul}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />

                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />

                    <span className="absolute left-4 top-4 z-10 rounded-full bg-red-500 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wide text-white">
                      Berita Terbaru
                    </span>

                    <div className="absolute inset-x-0 bottom-0 z-10 p-4">
                      <div className="mb-1.5 flex items-center gap-1.5 text-[10px] text-white/90">
                        <CalendarDays size={11} />
                        {beritaUtama.tanggal}
                      </div>

                      <h3 className="text-lg font-bold leading-tight text-white sm:text-xl">
                        {beritaUtama.judul}
                      </h3>
                    </div>
                  </div>
                ) : (
                  <div className="relative flex h-[170px] shrink-0 flex-col justify-between bg-gradient-to-br from-brand-700 via-brand-800 to-emerald-900 p-4 sm:h-[190px]">
                    <div className="flex items-center justify-between">
                      <span className="rounded-full bg-white/20 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wide text-white">
                        Berita Terbaru
                      </span>
                      <Newspaper size={24} className="text-white/40" />
                    </div>

                    <div>
                      <div className="mb-1.5 flex items-center gap-1.5 text-[10px] text-white/80">
                        <CalendarDays size={11} />
                        {beritaUtama.tanggal}
                      </div>

                      <h3 className="line-clamp-2 text-lg font-bold leading-tight text-white sm:text-xl">
                        {beritaUtama.judul}
                      </h3>
                    </div>
                  </div>
                )}

                <div className="p-3">
                  <p className="line-clamp-2 text-xs leading-5 text-gray-600 sm:text-sm">
                    {beritaUtama.deskripsi}
                  </p>

                  <div className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-brand-700">
                    Baca Selengkapnya
                    <ArrowRight
                      size={13}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  </div>
                </div>
              </Link>

              {/* BERITA LAINNYA */}
              {beritaLainnya.length > 0 && (
                <div className="flex min-w-0 flex-col gap-2">
                  {beritaLainnya.map((berita) => (
                    <Link
                      key={berita.id}
                      to={`/berita/${berita.id}`}
                      className="group flex items-center gap-2.5 rounded-lg border border-gray-200 bg-white p-2 shadow-sm transition duration-300 hover:border-brand-200 hover:bg-brand-50/30 hover:shadow-sm"
                    >
                      <div className="relative h-[52px] w-[68px] shrink-0 overflow-hidden rounded-md bg-gray-100 sm:h-[58px] sm:w-[76px]">
                        {berita.image ? (
                          <>
                            <img
                              src={formatImageUrl(berita.image)}
                              alt={berita.judul}
                              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                                const fallback =
                                  e.currentTarget.parentElement?.querySelector(
                                    ".side-fallback"
                                  );
                                if (fallback) {
                                  fallback.classList.remove("hidden");
                                  fallback.classList.add("flex");
                                }
                              }}
                            />

                            <div className="side-fallback absolute inset-0 hidden items-center justify-center bg-brand-50 text-brand-600">
                              <Newspaper size={20} className="opacity-60" />
                            </div>
                          </>
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-brand-50 text-brand-600">
                            <Newspaper size={20} className="opacity-60" />
                          </div>
                        )}
                      </div>

                      <div className="flex min-w-0 flex-1 flex-col justify-center">
                        <div className="flex items-center gap-1 text-[9px] text-gray-400">
                          <CalendarDays size={9} />
                          {berita.tanggal}
                        </div>

                        <h4 className="mt-0.5 line-clamp-2 text-[11px] font-bold leading-4 text-gray-900 transition-colors group-hover:text-brand-700 sm:text-xs sm:leading-4">
                          {berita.judul}
                        </h4>
                      </div>

                      <ArrowRight
                        size={13}
                        className="shrink-0 text-brand-700 transition-transform group-hover:translate-x-1"
                      />
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* MOBILE - LIHAT SEMUA */}
          <div className="mt-5 sm:hidden">
            <Link
              to="/berita"
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-brand-200 px-4 py-2.5 text-xs font-semibold text-brand-700 transition hover:bg-brand-50"
            >
              Lihat Semua Berita
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
