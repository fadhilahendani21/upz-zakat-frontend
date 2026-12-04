import { useState, useEffect } from "react";
import { MapPin, LogIn, Phone, Mail } from "lucide-react";
import { Link } from "react-router-dom";
import logoUpz from "../../assets/img/logo-upz.png";
import { useSettings } from "../../services/settingService";
import { getPublicPengaturan } from "../../services/pengaturanService";

const navigasi = [
  { label: "Beranda", to: "/" },
  { label: "Tentang UPZ", to: "/tentang" },
  { label: "Program", to: "/program" },
  { label: "Berita", to: "/berita" },
  { label: "Laporan", to: "/laporan" },
  { label: "Kontak", to: "/kontak" },
];

const layanan = [
  { label: "Kalkulator Zakat", to: "/hitung-zakat" },
  { label: "Tunaikan Zakat", to: "/donasi" },
  { label: "Program Penyaluran", to: "/program" },
  { label: "Transparansi Dana", to: "/laporan" },
];

export default function Footer() {
  const settings = useSettings();

  const [footerCustom, setFooterCustom] = useState(() => {
    try {
      const saved = localStorage.getItem("upz_footer_settings");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    // Ambil data dinamis terbaru dari backend database
    getPublicPengaturan("footer").then((data) => {
      if (data) setFooterCustom(data);
    });

    const handleFooterUpdate = (e) => {
      if (e?.detail) {
        setFooterCustom(e.detail);
      } else {
        try {
          const saved = localStorage.getItem("upz_footer_settings");
          if (saved) setFooterCustom(JSON.parse(saved));
        } catch {
          // ignore
        }
      }
    };

    window.addEventListener("upz_footer_updated", handleFooterUpdate);
    window.addEventListener("storage", handleFooterUpdate);

    return () => {
      window.removeEventListener("upz_footer_updated", handleFooterUpdate);
      window.removeEventListener("storage", handleFooterUpdate);
    };
  }, []);

  const brandName =
    footerCustom?.brand?.nama || settings?.profil?.namaSingkat || "UPZ Unsil";

  const subbrandName =
    footerCustom?.brand?.subnama || "Universitas Siliwangi";

  const orgName =
    settings?.profil?.namaLembaga || "UPZ Zakat Universitas Siliwangi";

  const deskripsi =
    footerCustom?.deskripsi ||
    `${orgName} berkomitmen dalam mengelola dan menyalurkan zakat, infak, dan sedekah secara amanah, transparan, dan tepat sasaran.`;

  const instagramHref = footerCustom?.sosialMedia?.instagram || "#";
  const facebookHref = footerCustom?.sosialMedia?.facebook || "#";
  const youtubeHref = footerCustom?.sosialMedia?.youtube || "#";

  const alamat =
    footerCustom?.kontak?.alamat ||
    settings?.profil?.alamat ||
    "Jl. Siliwangi No. 24, Kahuripan, Kec. Tawang, Kota Tasikmalaya, Jawa Barat 46115";

  const whatsapp =
    footerCustom?.kontak?.whatsapp ||
    footerCustom?.kontak?.telepon ||
    settings?.profil?.whatsapp ||
    "081992300590";

  const whatsappClean = whatsapp.replace(/\D/g, "");
  const whatsappHref = `https://wa.me/${whatsappClean.startsWith("0") ? "62" + whatsappClean.slice(1) : whatsappClean}`;

  const email =
    footerCustom?.kontak?.email ||
    settings?.profil?.email ||
    "upz@unsil.ac.id";

  const tagline =
    footerCustom?.tagline || "Amanah • Transparan • Tepat Sasaran";

  return (
    <footer className="w-full max-w-full overflow-hidden bg-[#175621] text-white">

      {/* =====================================================
          MAIN FOOTER
      ====================================================== */}
      <div className="mx-auto max-w-7xl px-4 pb-4 pt-6 sm:px-6 lg:px-10">

        <div className="grid grid-cols-3 gap-x-3 gap-y-6 sm:gap-x-4 lg:grid-cols-12 lg:gap-7">

          {/* ================= BRAND ================= */}
          <div className="col-span-3 lg:col-span-5 min-w-0">

            <div className="flex items-center gap-3">
              <div className="h-9 w-9 shrink-0 rounded-lg bg-white p-1 shadow-sm">
                <img
                  src={logoUpz}
                  alt={brandName}
                  className="h-full w-full rounded-md object-contain"
                />
              </div>

              <div>
                <h3 className="text-base font-bold text-white">
                  {brandName}
                </h3>
                <p className="mt-0.5 text-xs font-medium text-green-300">
                  {subbrandName}
                </p>
              </div>
            </div>

            <p className="mt-3 max-w-md text-xs leading-5 text-green-100">
              {deskripsi}
            </p>

            {/* ================= SOCIAL MEDIA ================= */}
            <div className="mt-3 flex items-center gap-2">
              {/* Instagram */}
              <a
                href={instagramHref}
                target={instagramHref !== "#" ? "_blank" : undefined}
                rel={instagramHref !== "#" ? "noopener noreferrer" : undefined}
                aria-label="Instagram"
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 transition-all duration-300 hover:bg-white hover:text-green-800"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect width="20" height="20" x="2" y="2" rx="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>

              {/* Facebook */}
              <a
                href={facebookHref}
                target={facebookHref !== "#" ? "_blank" : undefined}
                rel={facebookHref !== "#" ? "noopener noreferrer" : undefined}
                aria-label="Facebook"
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 transition-all duration-300 hover:bg-white hover:text-green-800"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                </svg>
              </a>

              {/* YouTube */}
              <a
                href={youtubeHref}
                target={youtubeHref !== "#" ? "_blank" : undefined}
                rel={youtubeHref !== "#" ? "noopener noreferrer" : undefined}
                aria-label="YouTube"
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 transition-all duration-300 hover:bg-white hover:text-green-800"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
                  <path d="m10 15 5-3-5-3z" />
                </svg>
              </a>
            </div>

          </div>

          {/* ================= NAVIGASI ================= */}
          <div className="col-span-1 lg:col-span-2 min-w-0">

            <h4 className="text-sm font-semibold text-white">
              Navigasi
            </h4>

            <div className="mb-2.5 mt-1.5 h-0.5 w-7 rounded-full bg-green-400" />

            <ul className="space-y-1.5">
              {navigasi.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="inline-block text-xs text-green-100 transition-all duration-200 hover:translate-x-1 hover:text-white"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>

          </div>

          {/* ================= LAYANAN ================= */}
          <div className="col-span-1 lg:col-span-2 min-w-0">

            <h4 className="text-sm font-semibold text-white">
              Layanan
            </h4>

            <div className="mb-2.5 mt-1.5 h-0.5 w-7 rounded-full bg-green-400" />

            <ul className="space-y-1.5">
              {layanan.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="inline-block text-xs text-green-100 transition-all duration-200 hover:translate-x-1 hover:text-white"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>

          </div>

          {/* ================= HUBUNGI KAMI ================= */}
          <div className="col-span-1 lg:col-span-3 min-w-0">

            <h4 className="text-sm font-semibold text-white">
              Hubungi Kami
            </h4>

            <div className="mb-3 mt-1.5 h-0.5 w-7 rounded-full bg-green-400" />

            <div className="space-y-3">

              {/* ALAMAT */}
              <div className="flex items-start gap-2.5">
                {/* Icon hanya muncul di desktop, di mobile dihilangkan */}
                <div className="hidden lg:flex mt-0.5 h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white">
                  <MapPin size={14} />
                </div>

                <div className="flex flex-col gap-1 min-w-0 flex-1">
                  <p className="text-[11px] font-medium leading-none text-green-300">
                    Alamat
                  </p>
                  <p className="text-xs leading-5 text-green-100 break-words">
                    {alamat}
                  </p>
                </div>
              </div>

              {/* WHATSAPP */}
              <div className="flex items-start gap-2.5">
                {/* Icon hanya muncul di desktop, di mobile dihilangkan */}
                <div className="hidden lg:flex mt-0.5 h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white">
                  <Phone size={14} />
                </div>

                <div className="flex flex-col gap-1 min-w-0 flex-1">
                  <p className="text-[11px] font-medium leading-none text-green-300">
                    WhatsApp / Telepon
                  </p>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block text-xs leading-5 text-green-100 transition-colors hover:text-white break-all sm:break-normal"
                  >
                    {whatsapp}
                  </a>
                </div>
              </div>

              {/* EMAIL */}
              <div className="flex items-start gap-2.5">
                {/* Icon hanya muncul di desktop, di mobile dihilangkan */}
                <div className="hidden lg:flex mt-0.5 h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white">
                  <Mail size={14} />
                </div>

                <div className="flex flex-col gap-0.5 min-w-0 flex-1">
                  <p className="text-[11px] font-medium leading-none text-green-300">
                    Email
                  </p>
                  <a
                    href={`mailto:${email}`}
                    className="block break-all text-xs leading-5 text-green-100 transition-colors hover:text-white -mt-0.5"
                  >
                    {email}
                  </a>
                </div>
              </div>

            </div>

          </div>

        </div>

      </div>

      {/* ================= BOTTOM ================= */}
      <div className="border-t border-white/10">

        <div className="mx-auto max-w-7xl px-4 py-2.5 sm:px-6 lg:px-10">

          <div className="flex flex-col items-center justify-between gap-2 md:flex-row">

            {/* COPYRIGHT + LOGIN */}
            <div className="flex items-center gap-2 text-center md:text-left">
              <p className="text-[11px] text-green-200">
                &copy; {new Date().getFullYear()} {orgName}. All rights reserved.
              </p>

              <Link
                to="/masuk"
                aria-label="Masuk"
                title="Masuk"
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-green-200/40 transition-all duration-200 hover:bg-white/10 hover:text-green-100"
              >
                <LogIn size={13} strokeWidth={1.8} />
              </Link>
            </div>

            {/* TAGLINE */}
            <p className="text-[11px] font-medium text-green-200">
              {tagline}
            </p>

          </div>

        </div>

      </div>

    </footer>
  );
}
