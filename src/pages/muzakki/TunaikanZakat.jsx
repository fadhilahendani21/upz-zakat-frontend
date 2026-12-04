import { useState, useRef } from "react";
import {
  HandCoins,
  CreditCard,
  Smartphone,
  QrCode,
  Building2,
  CheckCircle,
  Copy,
  Check,
  Phone,
  AlertCircle,
} from "lucide-react";
import { submitMuzakkiBayar } from "../../services/muzakkiPortalService";
import { getFriendlyErrorMessage } from "../../services/apiClient";
import { useSettings } from "../../services/settingService";
import { useToast } from "../../contexts/ToastContext";
import { formatWhatsAppPhone, getStoredJson, setStoredJson } from "../../utils/storage";

export default function TunaikanZakat() {
  const settings = useSettings();
  const toast = useToast();
  const errorRef = useRef(null);
  const [activeMethod, setActiveMethod] = useState("potong-gaji");
  const [amount, setAmount] = useState("");
  const [jenisZakat, setJenisZakat] = useState("Zakat Penghasilan");
  const [catatan, setCatatan] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState(null);
  const [submitError, setSubmitError] = useState("");
  const [copiedNorek, setCopiedNorek] = useState("");
  const [qrisImgBroken, setQrisImgBroken] = useState(false);

  // =====================================================
  // METODE PEMBAYARAN
  // =====================================================
  const methods = [
    {
      id: "potong-gaji",
      icon: Building2,
      label: "Potong Gaji",
      desc: "Otomatis dipotong dari gaji bulanan",
      available: true,
    },
    {
      id: "transfer",
      icon: CreditCard,
      label: "Transfer Bank",
      desc: "Transfer manual ke rekening UPZ",
      available: true,
    },
    {
      id: "ewallet",
      icon: Smartphone,
      label: "E-Wallet",
      desc: "Bayar melalui OVO, GoPay, Dana",
      available: true,
    },
    {
      id: "qris",
      icon: QrCode,
      label: "QRIS",
      desc: "Scan QR Code untuk pembayaran",
      available: true,
    },
  ];

  // =====================================================
  // REKENING BANK (DARI PENGATURAN LEMBAGA)
  // =====================================================
  const bankAccounts = [
    {
      bank: settings?.profil?.rekeningUtamaBank || "Bank Syariah Indonesia (BSI)",
      norek: settings?.profil?.rekeningUtamaNo || "7123456789",
      atas: settings?.profil?.rekeningUtamaAn || "UPZ Universitas Siliwangi",
    },
    ...(settings?.profil?.rekeningInfaqNo
      ? [{
          bank: settings.profil.rekeningInfaqBank || "Bank Syariah Indonesia (BSI)",
          norek: settings.profil.rekeningInfaqNo,
          atas: settings.profil.rekeningInfaqAn || "Infaq UPZ Unsil",
        }]
      : []),
  ];

  // =====================================================
  // FORMAT RUPIAH
  // =====================================================
  const formatRupiah = (value) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(Number(value) || 0);
  };

  const handleCopyRek = async (norek) => {
    try {
      await navigator.clipboard.writeText(norek);
      setCopiedNorek(norek);
      toast.success("Nomor rekening berhasil disalin.");
      setTimeout(() => setCopiedNorek(""), 2000);
    } catch {
      toast.error("Gagal menyalin nomor rekening. Silakan salin secara manual.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError("");
    setSubmitResult(null);

    const numericAmount = Number(amount);
    if (!numericAmount || numericAmount < 10000) {
      setSubmitError("Minimal nominal penunaian zakat adalah Rp 10.000.");
      setTimeout(() => {
        errorRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 50);
      return;
    }

    const selectedMethod = methods.find(
      (method) => method.id === activeMethod
    );

    setSubmitting(true);
    try {
      const res = await submitMuzakkiBayar({
        kategori: jenisZakat,
        nominal: numericAmount,
        metode: selectedMethod?.label || activeMethod,
        keterangan: catatan,
      });
      const kode = res.data?.kode || "-";
      setSubmitResult({
        kode,
        jenis: jenisZakat,
        nominal: numericAmount,
        metode: selectedMethod?.label || activeMethod,
        message: res.message,
      });
      toast.success("Permohonan pembayaran zakat berhasil dicatat.");

      // Catat notifikasi aktivitas nyata untuk lonceng Portal Muzakki
      const existingNotifs = getStoredJson("muzakki_notifs", []);
      const nextNotifs = [
        {
          id: `muz-trx-${Date.now()}`,
          title: "Pembayaran Zakat Dicatat",
          desc: `${jenisZakat} ${formatRupiah(numericAmount)} (${kode}) menunggu verifikasi admin UPZ.`,
          time: "Baru saja",
          unread: true,
          link: "/muzakki/riwayat",
        },
        ...(Array.isArray(existingNotifs) ? existingNotifs : []),
      ].slice(0, 20);
      setStoredJson("muzakki_notifs", nextNotifs);
      window.dispatchEvent(new CustomEvent("muzakki_notifs_updated"));

      setAmount("");
      setCatatan("");
    } catch (err) {
      setSubmitError(
        getFriendlyErrorMessage(err, "Gagal memproses pembayaran zakat.")
      );
      setTimeout(() => {
        errorRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 50);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full">
      {/* =====================================================
          HEADER
      ===================================================== */}
      <section className="w-full bg-brand-700 text-white">
        <div className="mx-auto max-w-7xl px-6 py-8 sm:py-9">
          <div className="text-center">
            <h1 className="text-xl font-bold leading-tight sm:text-2xl">
              Tunaikan Zakat
            </h1>

            <p className="mx-auto mt-3 max-w-3xl text-xs leading-relaxed text-green-50 sm:text-sm">
              Tunaikan zakat Anda melalui UPZ Zakat Universitas Siliwangi
              dengan metode pembayaran yang tersedia. Bersama kita wujudkan
              pengelolaan zakat yang amanah, transparan, dan tepat sasaran.
            </p>
          </div>
        </div>
      </section>

      {/* =====================================================
          MAIN CONTENT
      ===================================================== */}
      <div className="w-full space-y-5 p-4 sm:p-6">
        {/* =====================================================
            INFO BANNER
        ===================================================== */}
        <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 sm:p-4">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-100">
            <CheckCircle size={17} className="text-emerald-600" />
          </div>

          <div className="min-w-0">
            <p className="text-sm font-semibold text-emerald-900">
              Untuk Dosen &amp; Staf UNSIL
            </p>

            <p className="mt-1 text-xs leading-relaxed text-emerald-800 sm:text-sm">
              Pembayaran zakat penghasilan dapat dilakukan melalui
              potong gaji setiap bulan. Gunakan metode lain untuk
              pembayaran zakat tambahan seperti zakat maal atau
              zakat fitrah.
            </p>
          </div>
        </div>

        {/* =====================================================
            MAIN CONTENT
        ===================================================== */}
        <div className="grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-3">
          {/* ===================================================
              LEFT CONTENT
          =================================================== */}
          <div className="space-y-4 sm:space-y-5 lg:col-span-2">
            {/* =================================================
                PAYMENT METHOD
            ================================================= */}
            <div className="rounded-xl border border-gray-200 bg-white p-4 sm:p-5">
              <div className="mb-4">
                <h3 className="text-sm font-semibold text-gray-900 sm:text-base">
                  Pilih Metode Pembayaran
                </h3>

                <p className="mt-1 text-xs text-gray-500">
                  Pilih metode pembayaran zakat yang tersedia.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {methods.map((method) => {
                  const Icon = method.icon;
                  const isActive = activeMethod === method.id;

                  return (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => setActiveMethod(method.id)}
                      className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition ${
                        isActive
                          ? "border-emerald-500 bg-emerald-50"
                          : "border-gray-200 bg-white hover:border-emerald-300 hover:bg-gray-50"
                      }`}
                    >
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                          isActive
                            ? "bg-emerald-600 text-white"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        <Icon size={17} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-gray-900">
                          {method.label}
                        </p>

                        <p className="mt-0.5 text-xs leading-relaxed text-gray-500">
                          {method.desc}
                        </p>
                      </div>

                      {isActive && (
                        <CheckCircle
                          size={17}
                          className="mt-0.5 shrink-0 text-emerald-600"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* =================================================
                PAYMENT DETAIL
            ================================================= */}
            <div className="rounded-xl border border-gray-200 bg-white p-4 sm:p-5">
              <div className="mb-4">
                <h3 className="text-sm font-semibold text-gray-900 sm:text-base">
                  Detail Pembayaran
                </h3>

                <p className="mt-1 text-xs text-gray-500">
                  Lengkapi informasi pembayaran zakat Anda.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {submitError && (
                  <div
                    ref={errorRef}
                    role="alert"
                    className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs sm:text-sm text-red-700"
                  >
                    <AlertCircle size={16} className="shrink-0 mt-0.5 text-red-600" />
                    <span>{submitError}</span>
                  </div>
                )}

                {submitResult && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs sm:text-sm text-emerald-800 space-y-2">
                    <p className="font-semibold">
                      {submitResult.message || "Permohonan pembayaran berhasil dicatat."}
                    </p>
                    <p>
                      Kode Transaksi: <span className="font-mono font-bold">{submitResult.kode}</span> · {submitResult.jenis} ({formatRupiah(submitResult.nominal)})
                    </p>
                    {formatWhatsAppPhone(settings?.profil?.whatsapp) && (
                      <a
                        href={`https://wa.me/${formatWhatsAppPhone(settings.profil.whatsapp)}?text=${encodeURIComponent(
                          `Assalamu'alaikum, saya ingin konfirmasi pembayaran ${submitResult.jenis} sebesar ${formatRupiah(submitResult.nominal)} dengan kode ${submitResult.kode}.`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 transition"
                      >
                        <Phone size={13} />
                        Konfirmasi via WhatsApp
                      </a>
                    )}
                  </div>
                )}

                {/* JENIS ZAKAT */}
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-gray-700 sm:text-sm">
                    Jenis Zakat
                  </label>

                  <select
                    value={jenisZakat}
                    onChange={(e) => {
                      setJenisZakat(e.target.value);
                      setSubmitError("");
                      setSubmitResult(null);
                    }}
                    className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500"
                  >
                    <option>Zakat Penghasilan</option>
                    <option>Zakat Maal</option>
                    <option>Zakat Fitrah</option>
                  </select>
                </div>

                {/* NOMINAL */}
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-gray-700 sm:text-sm">
                    Nominal Zakat
                  </label>

                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-gray-500">
                      Rp
                    </span>

                    <input
                      type="number"
                      min="10000"
                      placeholder="Minimal 10000"
                      value={amount}
                      onChange={(e) => {
                        setAmount(e.target.value);
                        setSubmitError("");
                        setSubmitResult(null);
                      }}
                      className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-3.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500"
                      required
                    />
                  </div>

                  {amount && Number(amount) > 0 && (
                    <p className="mt-1.5 text-xs font-medium text-emerald-600">
                      {formatRupiah(amount)}
                    </p>
                  )}
                </div>

                {/* TRANSFER BANK */}
                {activeMethod === "transfer" && (
                  <div className="rounded-xl border border-blue-200 bg-blue-50 p-3.5">
                    <p className="mb-3 text-sm font-semibold text-blue-900">
                      Transfer ke Rekening UPZ
                    </p>

                    <div className="space-y-2">
                      {bankAccounts.map((account, index) => (
                        <div
                          key={index}
                          className="rounded-lg border border-blue-100 bg-white p-3 flex items-center justify-between gap-2"
                        >
                          <div>
                            <p className="text-[11px] text-gray-500">{account.bank}</p>
                            <p className="mt-0.5 text-base font-bold tracking-wide text-gray-900 sm:text-lg">
                              {account.norek}
                            </p>
                            <p className="mt-0.5 text-[11px] text-gray-500">
                              a.n. {account.atas}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleCopyRek(account.norek)}
                            className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100 transition cursor-pointer shrink-0"
                          >
                            {copiedNorek === account.norek ? <Check size={14} /> : <Copy size={14} />}
                            {copiedNorek === account.norek ? "Tersalin" : "Salin"}
                          </button>
                        </div>
                      ))}
                    </div>

                    <p className="mt-3 text-[11px] leading-relaxed text-blue-700">
                      Setelah melakukan transfer, simpan bukti pembayaran untuk proses verifikasi.
                    </p>
                  </div>
                )}

                {/* E-WALLET */}
                {activeMethod === "ewallet" && (
                  <div className="rounded-xl border border-purple-200 bg-purple-50 p-3.5">
                    <div className="mb-3 flex items-center gap-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-100">
                        <Smartphone size={17} className="text-purple-600" />
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-purple-900">
                          Pembayaran via E-Wallet (GoPay / OVO / DANA)
                        </p>
                        <p className="text-[11px] text-purple-700">
                          Transfer dari aplikasi e-wallet Anda ke rekening resmi UPZ berikut
                        </p>
                      </div>
                    </div>

                    <div className="rounded-lg border border-purple-100 bg-white p-3 flex items-center justify-between gap-2">
                      <div>
                        <p className="text-[11px] text-gray-500">
                          {bankAccounts[0]?.bank}
                        </p>
                        <p className="mt-0.5 text-base font-bold text-gray-900 font-mono">
                          {bankAccounts[0]?.norek}
                        </p>
                        <p className="mt-0.5 text-[11px] text-gray-500">
                          a.n. {bankAccounts[0]?.atas}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopyRek(bankAccounts[0]?.norek)}
                        className="inline-flex items-center gap-1 rounded-lg bg-purple-50 px-2.5 py-1.5 text-xs font-semibold text-purple-700 hover:bg-purple-100 transition cursor-pointer shrink-0"
                      >
                        {copiedNorek === bankAccounts[0]?.norek ? <Check size={14} /> : <Copy size={14} />}
                        {copiedNorek === bankAccounts[0]?.norek ? "Tersalin" : "Salin"}
                      </button>
                    </div>

                    <p className="mt-3 text-[11px] leading-relaxed text-purple-700">
                      Setelah melakukan pembayaran, klik Proses Pembayaran di bawah lalu simpan bukti transaksi untuk verifikasi admin UPZ.
                    </p>
                  </div>
                )}

                {/* QRIS */}
                {activeMethod === "qris" && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5">
                    <div className="mb-3 flex items-center gap-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100">
                        <QrCode size={17} className="text-emerald-600" />
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-emerald-900">
                          Pembayaran QRIS
                        </p>
                        <p className="text-[11px] text-emerald-700">
                          Scan QR Code resmi untuk melakukan pembayaran
                        </p>
                      </div>
                    </div>

                    {!qrisImgBroken ? (
                      <div className="flex flex-col items-center justify-center rounded-lg border border-emerald-100 bg-white p-5">
                        <img
                          src="/dummy-qris.png"
                          alt="QRIS UPZ Universitas Siliwangi"
                          onError={() => setQrisImgBroken(true)}
                          className="h-44 w-44 object-contain"
                        />
                        <p className="mt-3 text-xs font-semibold text-gray-700">
                          QRIS UPZ Universitas Siliwangi
                        </p>
                      </div>
                    ) : (
                      <div className="rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-800 leading-relaxed">
                        Gambar QRIS belum tersedia saat ini. Silakan gunakan metode{" "}
                        <strong>Transfer Bank</strong> ke rekening{" "}
                        <strong>{bankAccounts[0]?.bank} {bankAccounts[0]?.norek}</strong>{" "}
                        atau hubungi admin UPZ untuk memperoleh kode QRIS resmi.
                      </div>
                    )}

                    <p className="mt-3 text-[11px] leading-relaxed text-emerald-700">
                      Setelah melakukan pembayaran, simpan bukti pembayaran untuk proses verifikasi.
                    </p>
                  </div>
                )}

                {/* POTONG GAJI */}
                {activeMethod === "potong-gaji" && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5">
                    <div className="flex items-center gap-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100">
                        <Building2 size={17} className="text-emerald-600" />
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-emerald-900">
                          Potong Gaji
                        </p>

                        <p className="text-[11px] text-emerald-700">
                          Zakat akan dipotong dari gaji bulanan.
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 rounded-lg border border-emerald-100 bg-white p-3">
                      <p className="text-xs leading-relaxed text-gray-600">
                        Metode ini dapat digunakan oleh dosen dan
                        staf UNSIL yang telah terdaftar dalam program
                        potong gaji zakat.
                      </p>
                    </div>
                  </div>
                )}

                {/* CATATAN */}
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-gray-700 sm:text-sm">
                    Catatan{" "}
                    <span className="font-normal text-gray-400">
                      (Opsional)
                    </span>
                  </label>

                  <textarea
                    rows={3}
                    value={catatan}
                    onChange={(e) => setCatatan(e.target.value)}
                    placeholder="Tambahkan catatan jika diperlukan..."
                    className="w-full resize-none rounded-lg border border-gray-300 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                {/* SUBMIT */}
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-700 active:scale-[0.99] disabled:opacity-60"
                >
                  <HandCoins size={17} />
                  {submitting ? "Memproses..." : "Proses Pembayaran"}
                </button>
              </form>
            </div>
          </div>

          {/* ===================================================
              RIGHT SIDEBAR
          =================================================== */}
          <div className="space-y-4 sm:space-y-5">
            {/* QUICK CALCULATION */}
            <div className="rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 p-4 text-white sm:p-5">
              <div className="mb-3 flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15">
                  <HandCoins size={17} />
                </div>

                <div>
                  <h3 className="text-sm font-semibold sm:text-base">
                    Kalkulator Cepat
                  </h3>

                  <p className="text-[11px] text-emerald-100">
                    Perkiraan nominal zakat
                  </p>
                </div>
              </div>

              <div className="rounded-lg bg-white/10 p-3">
                <p className="text-xs text-emerald-100">
                  Nominal Zakat
                </p>

                <p className="mt-1 text-xl font-bold sm:text-2xl">
                  {amount ? formatRupiah(amount) : "Rp 0"}
                </p>
              </div>

              <p className="mt-3 text-[11px] leading-relaxed text-emerald-100">
                Masukkan nominal zakat pada formulir untuk melihat
                nominal pembayaran.
              </p>
            </div>

            {/* PAYMENT TIPS */}
            <div className="rounded-xl border border-gray-200 bg-white p-4 sm:p-5">
              <div className="mb-3 flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50">
                  <span className="text-base">💡</span>
                </div>

                <h3 className="text-sm font-semibold text-gray-900 sm:text-base">
                  Tips Pembayaran
                </h3>
              </div>

              <ul className="space-y-2.5">
                <li className="flex items-start gap-2 text-xs text-gray-600 sm:text-sm">
                  <span className="font-bold text-emerald-600">•</span>

                  <span>
                    Simpan bukti transfer untuk proses verifikasi.
                  </span>
                </li>

                <li className="flex items-start gap-2 text-xs text-gray-600 sm:text-sm">
                  <span className="font-bold text-emerald-600">•</span>

                  <span>
                    Pembayaran akan diproses maksimal 1×24 jam.
                  </span>
                </li>

                <li className="flex items-start gap-2 text-xs text-gray-600 sm:text-sm">
                  <span className="font-bold text-emerald-600">•</span>

                  <span>
                    Bukti pembayaran dapat dilihat di menu Riwayat
                    Pembayaran.
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}