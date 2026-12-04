import { useEffect, useState } from "react";
import {
  HelpCircle,
  MessageCircle,
  Phone,
  Mail,
  FileText,
  Calculator,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useSettings } from "../../services/settingService";
import { getPublicPengaturan } from "../../services/pengaturanService";
import { formatWhatsAppPhone } from "../../utils/storage";
import { useToast } from "../../contexts/ToastContext";

const formatRp = (val) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(val);

export default function BantuanMuzakki() {
  const navigate = useNavigate();
  const toast = useToast();
  const settings = useSettings();
  const [kontakSetting, setKontakSetting] = useState(null);

  useEffect(() => {
    getPublicPengaturan("kontak")
      .then((data) => {
        if (data) setKontakSetting(data);
      })
      .catch(() => {});
  }, []);

  const hargaEmas = Number(settings?.zakat?.hargaEmasPerGram) || 1350000;
  const nisabGram = Number(settings?.zakat?.nisabZakatMaalGram) || 85;
  const kadarPersen = Number(settings?.zakat?.kadarZakatPersen) || 2.5;
  const nisabTahunan = nisabGram * hargaEmas;
  const nisabBulanan = Math.round(nisabTahunan / 12);

  const teleponRaw =
    kontakSetting?.telepon || settings?.profil?.telepon || "(0265) 330634";
  const waRaw =
    kontakSetting?.whatsapp || settings?.profil?.whatsapp || "";
  const waPhone = formatWhatsAppPhone(waRaw);
  const emailRaw =
    kontakSetting?.email || settings?.profil?.email || "upz@unsil.ac.id";

  const waLink = waPhone
    ? `https://wa.me/${waPhone}?text=${encodeURIComponent(
        "Assalamu'alaikum Admin UPZ Universitas Siliwangi, saya membutuhkan bantuan terkait Portal Muzakki."
      )}`
    : "";

  const handleOpenChat = () => {
    if (waLink) {
      window.open(waLink, "_blank", "noopener,noreferrer");
    } else if (emailRaw) {
      window.location.href = `mailto:${emailRaw}?subject=${encodeURIComponent(
        "Bantuan Portal Muzakki UPZ UNSIL"
      )}`;
    } else {
      toast.info("Nomor WhatsApp admin belum tersedia. Silakan hubungi kantor UPZ.");
    }
  };

  const handleScrollToFaq = () => {
    const el = document.getElementById("faq-muzakki");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const faqs = [
    {
      q: "Bagaimana cara membayar zakat?",
      a: "Anda dapat membayar zakat melalui menu 'Tunaikan Zakat'. Untuk Dosen & Staf UNSIL yang menyetujui pemotongan gaji, pembayaran dapat dilakukan otomatis melalui potong gaji setiap bulan.",
    },
    {
      q: "Berapa nisab zakat penghasilan?",
      a: `Nisab zakat penghasilan setara dengan ${nisabGram} gram emas (${formatRp(
        nisabTahunan
      )}/tahun atau sekitar ${formatRp(
        nisabBulanan
      )}/bulan mengikuti acuan harga emas sistem). Kadar zakatnya adalah ${kadarPersen}% dari penghasilan.`,
    },
    {
      q: "Bagaimana cara mengubah data profil?",
      a: "Buka menu 'Profil Saya', klik tombol 'Edit Profil', ubah data yang diperlukan, lalu klik 'Simpan'.",
    },
    {
      q: "Apa itu NPWZ?",
      a: "NPWZ (Nomor Pokok Wajib Zakat) adalah nomor identitas wajib zakat terdaftar di UPZ Universitas Siliwangi yang memudahkan pencatatan administrasi dan laporan zakat Anda.",
    },
    {
      q: "Bagaimana cara melihat riwayat pembayaran?",
      a: "Buka menu 'Riwayat Pembayaran' untuk melihat seluruh transaksi zakat Anda. Anda juga dapat mencetak bukti pembayaran di halaman tersebut.",
    },
    {
      q: "Apakah saya bisa membatalkan pembayaran zakat?",
      a: "Pembayaran zakat yang sudah diverifikasi tidak dapat dibatalkan secara mandiri. Silakan hubungi admin UPZ UNSIL melalui kontak di halaman ini untuk penanganan lebih lanjut.",
    },
  ];

  const contacts = [
    {
      icon: Phone,
      label: "Telepon",
      value: teleponRaw,
      href: teleponRaw ? `tel:${teleponRaw.replace(/[^0-9+]/g, "")}` : "",
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    ...(waRaw
      ? [
          {
            icon: MessageCircle,
            label: "WhatsApp",
            value: waRaw,
            href: waLink,
            external: true,
            color: "text-green-600",
            bg: "bg-green-50",
          },
        ]
      : []),
    {
      icon: Mail,
      label: "Email",
      value: emailRaw,
      href: emailRaw ? `mailto:${emailRaw}` : "",
      color: "text-red-600",
      bg: "bg-red-50",
    },
  ];

  return (
    <div className="p-4 sm:p-6 space-y-5">
      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <button
          type="button"
          onClick={handleScrollToFaq}
          className="flex items-center gap-3 p-4 bg-white border border-gray-200 rounded-xl hover:border-emerald-300 hover:shadow-md transition text-left"
        >
          <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
            <FileText size={19} className="text-emerald-600" />
          </div>

          <div className="min-w-0">
            <p className="font-semibold text-sm text-gray-900">
              Panduan & FAQ
            </p>
            <p className="text-xs text-gray-500 mt-0.5">
              Pelajari cara menggunakan portal
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => navigate("/muzakki/kalkulator")}
          className="flex items-center gap-3 p-4 bg-white border border-gray-200 rounded-xl hover:border-blue-300 hover:shadow-md transition text-left"
        >
          <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
            <Calculator size={19} className="text-blue-600" />
          </div>

          <div className="min-w-0">
            <p className="font-semibold text-sm text-gray-900">
              Kalkulator Zakat
            </p>
            <p className="text-xs text-gray-500 mt-0.5">
              Hitung nisab & kewajiban zakat
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={handleOpenChat}
          className="flex items-center gap-3 p-4 bg-white border border-gray-200 rounded-xl hover:border-purple-300 hover:shadow-md transition text-left"
        >
          <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center shrink-0">
            <MessageCircle size={19} className="text-purple-600" />
          </div>

          <div className="min-w-0">
            <p className="font-semibold text-sm text-gray-900">
              Chat Admin UPZ
            </p>
            <p className="text-xs text-gray-500 mt-0.5">
              Hubungi via WhatsApp / Email
            </p>
          </div>
        </button>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* FAQ */}
        <div
          id="faq-muzakki"
          className="lg:col-span-2 bg-white rounded-xl border border-gray-200 p-4 sm:p-5 scroll-mt-6"
        >
          <div className="flex items-center gap-2 mb-4">
            <HelpCircle size={19} className="text-emerald-600" />

            <h3 className="font-semibold text-sm sm:text-base text-gray-900">
              Pertanyaan yang Sering Diajukan (FAQ)
            </h3>
          </div>

          <div className="space-y-2.5">
            {faqs.map((faq, idx) => (
              <details
                key={idx}
                open={idx === 0}
                className="group border border-gray-200 rounded-lg overflow-hidden"
              >
                <summary className="px-3.5 py-3 bg-gray-50 cursor-pointer font-medium text-sm text-gray-900 hover:bg-gray-100 transition flex items-center justify-between gap-3">
                  <span>{faq.q}</span>

                  <span className="text-emerald-600 text-xs shrink-0 group-open:rotate-180 transition-transform">
                    ▼
                  </span>
                </summary>

                <div className="px-3.5 py-3 text-xs sm:text-sm text-gray-600 bg-white leading-relaxed">
                  {faq.a}
                </div>
              </details>
            ))}
          </div>
        </div>

        {/* Right Side */}
        <div className="space-y-4">
          {/* Contact */}
          <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5">
            <h3 className="font-semibold text-sm sm:text-base text-gray-900 mb-3">
              Hubungi Kami
            </h3>

            <div className="space-y-2.5">
              {contacts.map((contact, idx) => {
                const Icon = contact.icon;

                return (
                  <a
                    key={idx}
                    href={contact.href || undefined}
                    target={contact.external ? "_blank" : undefined}
                    rel={contact.external ? "noopener noreferrer" : undefined}
                    className={`flex items-center gap-3 p-3 ${contact.bg} rounded-lg hover:opacity-90 transition`}
                  >
                    <Icon
                      size={19}
                      className={`${contact.color} shrink-0`}
                    />

                    <div className="flex-1 min-w-0">
                      <p className="text-[11px] text-gray-600">
                        {contact.label}
                      </p>

                      <p className="text-sm font-medium text-gray-900 truncate">
                        {contact.value}
                      </p>
                    </div>
                  </a>
                );
              })}
            </div>
          </div>

          {/* More Help */}
          <div className="bg-gradient-to-br from-emerald-500 to-teal-600 text-white rounded-xl p-4 sm:p-5">
            <h3 className="font-semibold text-sm sm:text-base mb-1.5">
              Butuh Bantuan Lebih Lanjut?
            </h3>

            <p className="text-xs sm:text-sm text-emerald-100 mb-3 leading-relaxed">
              Tim kami siap membantu Anda. Hubungi kami melalui WhatsApp atau
              email resmi UPZ UNSIL.
            </p>

            <button
              type="button"
              onClick={handleOpenChat}
              className="w-full px-4 py-2 bg-white text-emerald-600 rounded-lg text-sm font-medium hover:bg-emerald-50 transition"
            >
              Hubungi Admin via WhatsApp
            </button>
          </div>

          {/* Tips */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-3.5">
            <p className="text-xs sm:text-sm text-blue-900 leading-relaxed">
              <strong>Tips:</strong> Gunakan fitur kalkulator zakat untuk
              menghitung estimasi zakat Anda secara otomatis sesuai acuan nisab
              terkini.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}