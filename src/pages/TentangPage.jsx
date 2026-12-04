import { useState, useEffect, useCallback } from "react";
import { ArrowRight, Users } from "lucide-react";
import { Link } from "react-router-dom";

import { useSettings } from "../services/settingService";
import { getPublicPengurus } from "../services/pengurusService";
import { formatImageUrl } from "../services/beritaService";
import { getFriendlyErrorMessage } from "../services/apiClient";
import ErrorBanner from "../components/common/ErrorBanner";

import kepengurusanImage from "../assets/images/kepengurusan.jpeg";
import visiMisiImage from "../assets/images/visi-misi.jpeg";
import profilUnsilImage from "../assets/images/profil-unsil.jpeg";

export default function TentangPage() {
  const settings = useSettings();
  const [pengurusList, setPengurusList] = useState([]);
  const [loadingPengurus, setLoadingPengurus] = useState(true);
  const [pengurusError, setPengurusError] = useState("");
  const [brokenImages, setBrokenImages] = useState({});

  const loadPengurus = useCallback(async () => {
    setLoadingPengurus(true);
    setPengurusError("");
    try {
      const data = await getPublicPengurus();
      setPengurusList(Array.isArray(data) ? data : []);
    } catch (err) {
      setPengurusList([]);
      setPengurusError(
        getFriendlyErrorMessage(
          err,
          "Gagal memuat struktur pengurus dari server."
        )
      );
    } finally {
      setLoadingPengurus(false);
    }
  }, []);

  useEffect(() => {
    loadPengurus();
  }, [loadPengurus]);

  const orgName =
    settings?.profil?.namaLembaga || "UPZ Zakat Universitas Siliwangi";

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-[#f8fff8] to-[#dff5df]">
      {/* HEADER */}
      <section className="w-full bg-brand-700 text-white">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
          <div className="text-center">
            <h1 className="text-xl font-bold leading-tight sm:text-2xl">
              Tentang UPZ
            </h1>

            <p className="mx-auto mt-2 max-w-2xl text-xs leading-relaxed text-green-50 sm:text-sm">
              Mengenal lebih dekat {orgName} dan berbagai kegiatan yang
              dijalankan dalam pengelolaan zakat, infak, dan sedekah.
            </p>
          </div>
        </div>
      </section>

      {/* STRUKTUR PENGURUS */}
      <section className="w-full px-4 pb-8 pt-6 sm:px-6 sm:pb-12 sm:pt-9">
        <div className="mx-auto max-w-7xl">
          <div className="mb-5 text-center sm:mb-7">
            <h2 className="text-xl font-bold text-gray-900 sm:text-2xl">
              Struktur Pengurus
            </h2>

            <p className="mt-1 text-xs text-gray-500 sm:text-sm">
              Susunan pengurus {orgName}.
            </p>

            <span className="mt-2.5 inline-block rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
              Periode 2026/2029
            </span>
          </div>

          {loadingPengurus ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 sm:gap-4 lg:gap-5">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="rounded-2xl border border-gray-100 bg-white p-3 shadow-xs animate-pulse flex flex-col items-center"
                >
                  <div className="h-52 sm:h-56 w-full rounded-xl bg-gray-100 mb-2.5" />
                  <div className="h-3 w-3/4 bg-gray-200 rounded mb-1.5" />
                  <div className="h-2.5 w-1/2 bg-gray-100 rounded" />
                </div>
              ))}
            </div>
          ) : pengurusError ? (
            <ErrorBanner
              variant="card"
              title="Gagal Memuat Struktur Pengurus"
              message={pengurusError}
              onRetry={loadPengurus}
              retrying={loadingPengurus}
            />
          ) : pengurusList.length === 0 ? (
            <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-xs">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <Users size={22} />
              </div>
              <p className="text-sm font-semibold text-gray-800">
                Data Struktur Pengurus Belum Tersedia
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Informasi susunan pengurus akan tampil di sini setelah diperbarui oleh pengelola UPZ.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 sm:gap-4 lg:gap-5">
              {pengurusList.map((p, idx) => {
                const key = p.id || p.nama || idx;
                const fotoSrc =
                  p.foto && !brokenImages[key] ? formatImageUrl(p.foto) : null;
                const isLast =
                  idx === pengurusList.length - 1 &&
                  pengurusList.length % 2 !== 0;
                const initial = (p.nama || "P").charAt(0).toUpperCase();

                return (
                  <div
                    key={key}
                    className={`group flex min-w-0 flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xs transition duration-300 hover:-translate-y-1 hover:shadow-md sm:rounded-2xl ${
                      isLast
                        ? "col-span-2 sm:col-span-1 max-w-[240px] sm:max-w-none mx-auto w-full"
                        : ""
                    }`}
                  >
                    <div className="flex h-52 sm:h-56 w-full shrink-0 items-center justify-center overflow-hidden bg-gray-50">
                      {fotoSrc ? (
                        <img
                          src={fotoSrc}
                          alt={`Foto ${p.nama}`}
                          onError={() =>
                            setBrokenImages((prev) => ({ ...prev, [key]: true }))
                          }
                          className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-brand-50 to-emerald-50 text-brand-700">
                          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-2xl font-bold shadow-xs">
                            {initial}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col items-center justify-center px-2.5 py-2 text-center sm:px-3 sm:py-2.5">
                      <p className="w-full text-xs font-bold leading-snug text-gray-900 line-clamp-2">
                        {p.nama}
                      </p>
                      <p className="mt-0.5 text-[11px] font-semibold leading-tight text-brand-600 sm:text-xs">
                        {p.jabatan}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* KENALI LEBIH JAUH */}
      <section className="w-full px-4 pb-12 pt-2 sm:px-6 sm:pb-14">
        <div className="mx-auto max-w-7xl">
          <div className="mb-6 text-center sm:mb-8">
            <h2 className="text-xl font-bold text-gray-900 sm:text-2xl">
              Kenali Lebih Jauh
            </h2>

            <p className="mx-auto mt-1 max-w-2xl text-xs text-gray-500 sm:text-sm">
              Pelajari lebih lanjut mengenai kepengurusan, visi misi, dan profil
              institusi kami.
            </p>
          </div>

          <div className="grid gap-4 sm:gap-6 md:grid-cols-3">
            <Link
              to="/tentang/kepengurusan"
              className="group overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md"
            >
              <div className="h-36 sm:h-48 w-full overflow-hidden bg-gray-100">
                <img
                  src={kepengurusanImage}
                  alt="Kepengurusan UPZ Zakat Universitas Siliwangi"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
              </div>

              <div className="p-4 sm:p-5">
                <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-brand-600">
                  KEPENGURUSAN
                </p>
                <h3 className="mt-1 text-base sm:text-lg font-bold text-gray-900">
                  Kepengurusan
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-gray-500">
                  Mengenal susunan pengurus UPZ Zakat Universitas Siliwangi
                  beserta peran dan tanggung jawabnya.
                </p>
                <div className="mt-3.5 sm:mt-4 flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-brand-700">
                  Lihat selengkapnya
                  <ArrowRight
                    size={14}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </div>
              </div>
            </Link>

            <Link
              to="/tentang/visi-misi"
              className="group overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md"
            >
              <div className="h-36 sm:h-48 w-full overflow-hidden bg-gray-100">
                <img
                  src={visiMisiImage}
                  alt="Visi dan Misi UPZ Zakat Universitas Siliwangi"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
              </div>

              <div className="p-4 sm:p-5">
                <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-brand-600">
                  VISI &amp; MISI
                </p>
                <h3 className="mt-1 text-base sm:text-lg font-bold text-gray-900">
                  Visi &amp; Misi
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-gray-500">
                  Mengetahui visi dan misi UPZ dalam mewujudkan pengelolaan
                  zakat yang amanah dan terpercaya.
                </p>
                <div className="mt-3.5 sm:mt-4 flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-brand-700">
                  Lihat selengkapnya
                  <ArrowRight
                    size={14}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </div>
              </div>
            </Link>

            <Link
              to="/tentang/profil-unsil"
              className="group overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md"
            >
              <div className="h-36 sm:h-48 w-full overflow-hidden bg-gray-100">
                <img
                  src={profilUnsilImage}
                  alt="Profil Lembaga Universitas Siliwangi"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
              </div>

              <div className="p-4 sm:p-5">
                <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-brand-600">
                  PROFIL LEMBAGA
                </p>
                <h3 className="mt-1 text-base sm:text-lg font-bold text-gray-900">
                  Profil Lembaga UNSIL
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-gray-500">
                  Mengenal Universitas Siliwangi sebagai lembaga pendidikan
                  tempat UPZ Zakat Universitas Siliwangi berada.
                </p>
                <div className="mt-3.5 sm:mt-4 flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-brand-700">
                  Lihat selengkapnya
                  <ArrowRight
                    size={14}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </div>
              </div>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
