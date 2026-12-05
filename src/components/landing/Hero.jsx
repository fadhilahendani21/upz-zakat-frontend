
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck, Wallet, FileSearch } from "lucide-react";
import Button from "../common/Button";
import IslamicPattern from "./IslamicPattern";
import gedungUnsil from "../../assets/images/gedung-unsil.jpeg";
import { useSettings } from "../../services/settingService";
import { getPublicPengaturan } from "../../services/pengaturanService";
import { getStoredJson } from "../../utils/storage";

export default function Hero() {
  const navigate = useNavigate();
  const settings = useSettings();

  const [berandaCustom, setBerandaCustom] = useState(() =>
    getStoredJson("upz_beranda_settings", null)
  );

  useEffect(() => {
    // Ambil data terbaru dari backend database
    getPublicPengaturan("beranda").then((data) => {
      if (data) setBerandaCustom(data);
    });

    const handleUpdate = (e) => {
      if (e?.detail) {
        setBerandaCustom(e.detail);
      } else {
        const saved = getStoredJson("upz_beranda_settings", null);
        if (saved) setBerandaCustom(saved);
      }
    };
    window.addEventListener("upz_beranda_updated", handleUpdate);
    window.addEventListener("storage", handleUpdate);
    return () => {
      window.removeEventListener("upz_beranda_updated", handleUpdate);
      window.removeEventListener("storage", handleUpdate);
    };
  }, []);

  const orgName =
    settings?.profil?.namaLembaga ||
    "UPZ Zakat Universitas Siliwangi";

  const badgeText =
    berandaCustom?.hero?.badge || "Transparan • Amanah • Profesional";

  const judulText =
    berandaCustom?.hero?.judul || "Menunaikan Zakat, Membersamai Umat";

  const deskripsiText =
    berandaCustom?.hero?.deskripsi ||
    `${orgName} hadir untuk memudahkan sivitas akademika dan masyarakat dalam menunaikan zakat, infak, dan sedekah secara aman, transparan, dan terpercaya.`;

  const fotoHero = berandaCustom?.hero?.foto || gedungUnsil;
  const kutipanIsi =
    berandaCustom?.kutipan?.isi ||
    "Ambillah zakat dari sebagian harta mereka, dengan zakat itu kamu membersihkan dan mensucikan mereka.";
  const kutipanSumber =
    berandaCustom?.kutipan?.sumber || "QS. At-Taubah: 103";

  return (
    <section className="relative z-[1] flex w-full flex-1 flex-col overflow-hidden">
      {/* ======================================================
          GRADASI LANGIT BIRU LEMBUT & LEBAR (DESKTOP - LAPISAN LATAR)
      ====================================================== */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden sm:block absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 92% 72% at 64% 0%, rgba(186, 224, 255, 0.72) 0%, rgba(210, 235, 255, 0.48) 38%, rgba(232, 245, 255, 0.2) 64%, rgba(255, 255, 255, 0) 86%)",
        }}
      />

      {/* ======================================================
          FOTO LATAR KHUSUS HP (SEPERTI MASJID KASSITI)
      ====================================================== */}
      <div className="absolute inset-0 sm:hidden">
        <img
          src={fotoHero}
          alt="Gedung Universitas Siliwangi"
          className="h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-brand-900/80 via-brand-800/68 to-brand-900/88" />
      </div>

      <div className="relative mx-auto flex w-full max-w-none flex-1 flex-col justify-center px-4 py-8 sm:px-5 sm:py-10 lg:px-6 xl:px-8 lg:py-12">

        {/* ======================================================
            FOTO LATAR DESKTOP
        ====================================================== */}
        <div className="absolute inset-y-0 right-0 hidden sm:block sm:w-[60%] lg:w-[62%] xl:w-[64%]">
          <img
            src={fotoHero}
            alt="Gedung Universitas Siliwangi"
            className="h-full w-full object-cover object-[56%_bottom]"
            style={{
              WebkitMaskImage:
                "linear-gradient(to right, transparent 0%, rgba(0,0,0,0.12) 7%, rgba(0,0,0,0.55) 15%, black 24%)",
              maskImage:
                "linear-gradient(to right, transparent 0%, rgba(0,0,0,0.12) 7%, rgba(0,0,0,0.55) 15%, black 24%)",
            }}
          />
        </div>

        {/* ======================================================
            TINT LANGIT BIRU MENYATU DI ATAS AREA LANGIT GEDUNG (DESKTOP)
        ====================================================== */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden sm:block absolute inset-x-0 top-0 z-[1] h-[58%] mix-blend-multiply"
          style={{
            background:
              "linear-gradient(172deg, rgba(178, 220, 255, 0.68) 0%, rgba(204, 232, 255, 0.42) 34%, rgba(226, 243, 255, 0.14) 62%, rgba(255, 255, 255, 0) 88%)",
            WebkitMaskImage:
              "linear-gradient(to right, transparent 10%, rgba(0,0,0,0.45) 26%, black 46%, rgba(0,0,0,0.9) 88%, rgba(0,0,0,0.6) 100%)",
            maskImage:
              "linear-gradient(to right, transparent 10%, rgba(0,0,0,0.45) 26%, black 46%, rgba(0,0,0,0.9) 88%, rgba(0,0,0,0.6) 100%)",
          }}
        />

        {/* ======================================================
            POLA GEOMETRIS ISLAMI POJOK KANAN ATAS (ABU-ABU, DESKTOP)
        ====================================================== */}
        <IslamicPattern
          className="pointer-events-none select-none hidden sm:block absolute top-0 right-0 z-[1] h-[210px] w-[240px] text-gray-400/35 lg:h-[240px] lg:w-[290px] xl:h-[270px] xl:w-[340px]"
          style={{
            WebkitMaskImage:
              "radial-gradient(ellipse 88% 85% at 100% 0%, black 0%, rgba(0,0,0,0.65) 40%, transparent 76%)",
            maskImage:
              "radial-gradient(ellipse 88% 85% at 100% 0%, black 0%, rgba(0,0,0,0.65) 40%, transparent 76%)",
          }}
        />

        {/* ======================================================
            SCRIM UNTUK LAYAR TABLET
        ====================================================== */}
        <div
          className="hidden sm:block lg:hidden absolute inset-y-0 left-0 w-full pointer-events-none"
          style={{
            background:
              "linear-gradient(to right, rgba(255,255,255,0.96) 0%, rgba(255,255,255,0.85) 36%, rgba(255,255,255,0.28) 48%, transparent 58%)",
          }}
        />

        {/* ======================================================
            KOLOM TEKS
        ====================================================== */}
        <div className="relative z-[2] w-full max-w-full sm:max-w-[44%] md:max-w-[43%] lg:max-w-[42%] xl:max-w-[40%]">

          {/* BADGE */}
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-300/30 bg-brand-900/75 px-3 py-1 text-[11px] font-semibold text-brand-100 backdrop-blur-sm sm:border-0 sm:bg-brand-50 sm:text-brand-700 sm:text-xs">
            <ShieldCheck size={14} className="text-brand-300 sm:text-brand-600" />
            {badgeText}
          </span>

          {/* JUDUL */}
          <h1 className="mt-3 text-2xl font-extrabold leading-tight text-white drop-shadow-sm sm:mt-2.5 sm:text-3xl sm:text-gray-900 sm:drop-shadow-none md:text-3xl lg:mt-3 lg:text-4xl xl:text-[42px]">
            {judulText === "Menunaikan Zakat, Membersamai Umat" ? (
              <>
                Menunaikan Zakat,
                <br className="hidden sm:inline" />{" "}
                <span className="text-brand-200 sm:text-brand-700">
                  Membersamai Umat
                </span>
              </>
            ) : (
              judulText
            )}
          </h1>

          {/* GARIS AKSEN LENGKUNG KUNING-HIJAU */}
          <svg
            aria-hidden="true"
            viewBox="0 0 240 16"
            fill="none"
            className="mt-1.5 h-3 w-48 sm:mt-1.5 sm:h-3.5 sm:w-56 lg:w-64 xl:w-72"
          >
            <defs>
              <linearGradient
                id="hero-title-swoosh"
                x1="0%"
                y1="50%"
                x2="100%"
                y2="50%"
              >
                <stop offset="0%" stopColor="#d9f99d" stopOpacity="0.12" />
                <stop offset="26%" stopColor="#d9ec1e" stopOpacity="0.98" />
                <stop offset="66%" stopColor="#5ec42a" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#16a34a" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M2 12.5C64 1.5 150 2 238 11.5C152 6.8 68 7.6 2 12.5Z"
              fill="url(#hero-title-swoosh)"
            />
          </svg>

          {/* DESKRIPSI */}
          <p className="mt-2.5 max-w-md text-sm leading-relaxed text-brand-50 drop-shadow-sm sm:text-xs sm:text-gray-600 sm:drop-shadow-none md:text-sm lg:mt-3 lg:max-w-[460px]">
            {deskripsiText}
          </p>

          {/* ======================================================
              TOMBOL HERO
          ====================================================== */}
          <div className="mt-4 flex flex-wrap gap-2.5 sm:mt-4 lg:gap-3">

            {/* TUNAIKAN ZAKAT */}
            <button
              type="button"
              onClick={() => navigate("/zakat")}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-brand-950/40 transition-colors hover:bg-brand-500 sm:font-medium sm:shadow-sm sm:hover:bg-brand-700"
            >
              <Wallet size={18} />
              Tunaikan Zakat
            </button>

            {/* CEK PERHITUNGAN ZAKAT */}
            <Button
              variant="outline"
              icon={FileSearch}
              onClick={() => navigate("/hitung-zakat")}
              className="border-white/30 bg-white font-semibold text-brand-800 shadow-sm hover:bg-brand-50 sm:border-brand-600 sm:bg-transparent sm:font-medium sm:text-brand-700 sm:shadow-none sm:hover:bg-brand-50"
            >
              Cek Perhitungan Zakat
            </Button>

          </div>

          {/* KETERANGAN */}
          <p className="mt-3 flex items-center gap-2 text-[11px] text-brand-100 sm:mt-2.5 sm:text-xs sm:text-gray-500">
            <ShieldCheck size={14} className="text-brand-300 sm:text-brand-600 shrink-0" />
            Transaksi aman dan diawasi oleh Syariah
          </p>
        </div>

        {/* ======================================================
            KUTIPAN HP (FROSTED GLASS)
        ====================================================== */}
        <div className="relative z-[1] mt-5 rounded-2xl border border-brand-300/25 bg-brand-900/40 p-4 shadow-sm backdrop-blur-md sm:hidden">
          <p className="text-xs leading-relaxed text-white">
            &ldquo;{kutipanIsi}&rdquo;
          </p>

          <p className="mt-1.5 text-[11px] font-semibold text-brand-200">
            – {kutipanSumber}
          </p>
        </div>

        {/* ======================================================
            KARTU KUTIPAN DESKTOP
        ====================================================== */}
        <div className="absolute bottom-5 right-3 z-10 hidden w-44 sm:block md:bottom-6 md:right-4 md:w-48 lg:bottom-8 lg:right-5 lg:w-56 xl:bottom-10 xl:right-8 xl:w-64">
          <div className="relative rounded-xl border border-white/80 bg-white/92 p-3 pt-4 shadow-[0_14px_34px_rgba(15,23,42,0.12)] backdrop-blur-md lg:rounded-2xl lg:p-4 lg:pt-5">

            {/* ICON KUTIPAN */}
            <div className="absolute -top-2.5 left-3 flex h-6 w-6 items-center justify-center rounded-full bg-brand-600 text-[11px] font-serif text-white shadow-md lg:-top-3 lg:left-4 lg:h-7 lg:w-7 lg:text-base">
              &ldquo;
            </div>

            {/* ISI KUTIPAN */}
            <p className="text-[10px] font-semibold leading-snug text-gray-800 md:text-[11px] lg:text-xs lg:leading-relaxed">
              {kutipanIsi}
            </p>

            {/* SUMBER */}
            <p className="mt-1.5 text-[9px] font-semibold text-brand-700 lg:text-[10px]">
              — {kutipanSumber}
            </p>

          </div>
        </div>

      </div>
    </section>
  );
}
