import { useState, useEffect, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import {
  Calendar,
  ArrowLeft,
  ArrowRight,
  User,
  Newspaper,
} from "lucide-react";

import {
  getPublicBerita,
  getPublicBeritaDetail,
  formatImageUrl,
} from "../services/beritaService";
import { getFriendlyErrorMessage } from "../services/apiClient";
import { sanitizeHtml } from "../utils/sanitizeHtml";
import ErrorBanner from "../components/common/ErrorBanner";

export default function BeritaDetailPage() {
  const { id } = useParams();

  const [news, setNews] = useState(null);
  const [otherNews, setOtherNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);

  const fetchDetail = useCallback(async () => {
    setLoading(true);
    setError("");
    setNotFound(false);

    try {
      const resDetail = await getPublicBeritaDetail(id);
      const d = resDetail?.data;

      if (d) {
        setNews({
          id: d.id,
          category: d.kategori || "Kegiatan",
          title: d.judul,
          date: d.published_at
            ? new Date(d.published_at).toLocaleDateString("id-ID", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })
            : "Terbaru",
          image: formatImageUrl(d.gambar) || null,
          content: d.konten,
          author: d.author?.name || null,
        });
      } else {
        setNews(null);
        setNotFound(true);
      }
    } catch (err) {
      setNews(null);
      if (err?.status === 404) {
        setNotFound(true);
      } else {
        setError(
          getFriendlyErrorMessage(err, "Gagal memuat detail berita dari server.")
        );
      }
    } finally {
      setLoading(false);
    }

    // Ambil berita lainnya secara independen agar kegagalannya tidak menutupi artikel utama
    try {
      const resList = await getPublicBerita({ perPage: 6 });
      const items = Array.isArray(resList?.data) ? resList.data : [];
      const others = items
        .filter((item) => String(item.id) !== String(id))
        .slice(0, 3)
        .map((item) => ({
          id: item.id,
          category: item.kategori || "Kegiatan",
          title: item.judul,
          excerpt:
            item.ringkasan ||
            (item.konten
              ? item.konten.replace(/<[^>]*>?/gm, "").slice(0, 100)
              : ""),
          date: item.published_at
            ? new Date(item.published_at).toLocaleDateString("id-ID", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })
            : "Terbaru",
          image: formatImageUrl(item.gambar) || null,
        }));
      setOtherNews(others);
    } catch {
      setOtherNews([]);
    }
  }, [id]);

  useEffect(() => {
    fetchDetail();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [fetchDetail]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f8faf9]">
        <div className="text-center">
          <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-brand-200 border-t-brand-600" />
          <p className="text-sm text-gray-500">Memuat detail berita...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#f8faf9] px-6 py-12">
        <div className="w-full max-w-md space-y-4 text-center">
          <ErrorBanner
            variant="card"
            title="Gagal Memuat Berita"
            message={error}
            onRetry={fetchDetail}
            retrying={loading}
          />
          <Link
            to="/berita"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700 hover:underline"
          >
            <ArrowLeft size={14} />
            Kembali ke Daftar Berita
          </Link>
        </div>
      </div>
    );
  }

  if (notFound || !news) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#f8faf9] px-6">
        <div className="text-center max-w-md bg-white rounded-2xl border border-gray-100 shadow-sm p-8">
          <h1 className="text-xl font-bold text-gray-900">
            Berita tidak ditemukan
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Berita yang Anda cari belum tersedia atau telah dihapus.
          </p>
          <Link
            to="/berita"
            className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-brand-700"
          >
            <ArrowLeft size={14} />
            Kembali ke Daftar Berita
          </Link>
        </div>
      </div>
    );
  }

  const isHtml = news.content && news.content.includes("<");

  return (
    <div className="min-h-screen bg-[#f8faf9]">
      <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <Link
          to="/berita"
          className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700 hover:underline"
        >
          <ArrowLeft size={14} />
          Kembali ke Daftar Berita
        </Link>

        <article className="w-full rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:rounded-3xl sm:p-8 lg:p-10">
          <span className="inline-flex rounded-full bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700">
            {news.category}
          </span>

          <h1 className="mt-4 max-w-6xl text-2xl font-extrabold leading-tight text-gray-900 sm:text-3xl lg:text-4xl">
            {news.title}
          </h1>

          <div className="mt-4 flex flex-wrap items-center gap-4 border-b border-gray-100 pb-5 text-xs text-gray-500 sm:text-sm">
            <div className="flex items-center gap-1.5">
              <Calendar size={15} />
              <span>{news.date}</span>
            </div>

            {news.author && (
              <div className="flex items-center gap-1.5">
                <User size={15} />
                <span>Oleh: {news.author}</span>
              </div>
            )}
          </div>

          {news.image && (
            <div className="mt-7 flex w-full items-center justify-center overflow-hidden rounded-2xl border border-gray-100 bg-gray-50">
              <img
                src={formatImageUrl(news.image)}
                alt={news.title}
                className="block h-auto max-h-[480px] w-full object-contain"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                  e.currentTarget.parentElement?.classList.add("hidden");
                }}
              />
            </div>
          )}

          <div className="mt-8 w-full text-sm leading-relaxed text-gray-800 sm:text-base">
            {isHtml ? (
              <div
                className="prose prose-brand max-w-none text-justify leading-7 text-gray-800 sm:leading-8"
                dangerouslySetInnerHTML={{
                  __html: sanitizeHtml(news.content),
                }}
              />
            ) : (
              <div className="w-full whitespace-pre-line text-justify leading-7 sm:leading-8">
                {news.content}
              </div>
            )}
          </div>
        </article>

        {otherNews.length > 0 && (
          <section className="mt-10 lg:mt-12">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900 sm:text-2xl">
                Berita Lainnya
              </h2>

              <Link
                to="/berita"
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 transition-all hover:gap-1.5"
              >
                Lihat Semua
                <ArrowRight size={13} />
              </Link>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {otherNews.map((item) => (
                <Link
                  key={item.id}
                  to={`/berita/${item.id}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="relative flex h-36 w-full items-center justify-center overflow-hidden bg-gray-100">
                    {item.image ? (
                      <>
                        <img
                          src={formatImageUrl(item.image)}
                          alt={item.title}
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                            const fallback =
                              e.currentTarget.parentElement?.querySelector(
                                ".other-fallback"
                              );
                            if (fallback) {
                              fallback.classList.remove("hidden");
                            }
                          }}
                        />

                        <div className="other-fallback hidden h-full w-full items-center justify-center bg-gradient-to-br from-emerald-50 via-brand-50 to-brand-100 text-brand-600">
                          <Newspaper size={28} className="opacity-60" />
                        </div>
                      </>
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-emerald-50 via-brand-50 to-brand-100 text-brand-600">
                        <Newspaper size={28} className="opacity-60" />
                      </div>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col p-4">
                    <span className="mb-2 inline-flex w-fit items-center rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-semibold text-brand-700">
                      {item.category}
                    </span>

                    <h3 className="line-clamp-2 text-sm font-bold text-gray-900 transition group-hover:text-brand-700">
                      {item.title}
                    </h3>

                    <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-2 text-[11px] text-gray-400">
                      <span className="flex items-center gap-1">
                        <Calendar size={11} />
                        {item.date}
                      </span>

                      <span className="flex items-center gap-0.5 font-semibold text-brand-700">
                        Baca
                        <ArrowRight size={11} />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
