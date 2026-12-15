import { useState, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  UserRound,
  ShieldCheck,
  Clock3,
  Building2,
  Calculator,
  X,
  UserPlus,
  CheckCircle2,
  Sparkles,
  Loader2,
  WalletCards,
  Landmark,
  Sprout,
  ChevronDown,
  GraduationCap,
  AlertCircle,
  Heart,
  Search,
} from "lucide-react";

import { FAKULTAS_JURUSAN_UNSIL } from "./dashboard/MuzakkiMustahik";
import {
  hitungZakatPenghasilan,
  hitungZakatMaal,
  hitungZakatFitrah,
  getZakatConfig,
} from "../services/zakatService";
import { registerPublicMuzakki, lookupPublicPegawai } from "../services/muzakkiService";
import { getFriendlyErrorMessage } from "../services/apiClient";

const FAKULTAS_LIST = Object.keys(FAKULTAS_JURUSAN_UNSIL);

const INCOME_COMPONENTS = [
  { id: "gajiPokok", label: "Gaji Pokok" },
  { id: "tunjanganFungsional", label: "Tunjangan Fungsional" },
  { id: "tunjanganProfesi", label: "Tunjangan Profesi" },
  { id: "tunjanganJabatanStruktural", label: "Tunjangan Jabatan Struktural" },
  { id: "tunjanganDosenTugasTambahan", label: "Tunjangan Dosen Tugas Tambahan" },
  { id: "tunjanganKinerja", label: "Tunjangan Kinerja (Tukin)" },
];

export default function DaftarMuzakkiUnsilPage() {
  const formErrorRef = useRef(null);

  const [pegawaiTerpilih, setPegawaiTerpilih] = useState(null);
  const [nipSearch, setNipSearch] = useState("");
  const [tglLahirSearch, setTglLahirSearch] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [dataPegawai, setDataPegawai] = useState({
    nama: "",
    nip: "",
    nik: "",
    unit: FAKULTAS_LIST[0] || "",
    jurusan: FAKULTAS_JURUSAN_UNSIL[FAKULTAS_LIST[0]]?.[0] || "",
    jabatan: "",
    email: "",
    noHp: "",
    golongan: "",
    jenisKelamin: "",
    tempatLahir: "",
    tanggalLahir: "",
    alamatLengkap: "",
  });

  const [selectedFakultas, setSelectedFakultas] = useState(FAKULTAS_LIST[0]);
  const [selectedJurusan, setSelectedJurusan] = useState(
    FAKULTAS_JURUSAN_UNSIL[FAKULTAS_LIST[0]][0]
  );

  // Handler untuk perubahan fakultas
  const handleFakultasChange = (e) => {
    const newFakultas = e.target.value;
    setSelectedFakultas(newFakultas);
    const jurusanList = FAKULTAS_JURUSAN_UNSIL[newFakultas] || [];
    setSelectedJurusan(jurusanList[0] || "");
    setDataPegawai({
      ...dataPegawai,
      unit: newFakultas,
      jurusan: jurusanList[0] || "",
    });
  };

  const handleJurusanChange = (e) => {
    const newJurusan = e.target.value;
    setSelectedJurusan(newJurusan);
    setDataPegawai({
      ...dataPegawai,
      jurusan: newJurusan,
    });
  };

  // =========================================================
  // FUNGSI PENCARIAN PEGAWAI BERDASARKAN KOMBINASI NIP & TGL LAHIR
  // =========================================================

  const handleCariPegawai = async () => {
    setSearchError("");
    const cleanNip = nipSearch.trim().replace(/\D/g, "");
    const cleanDate = tglLahirSearch.trim();

    if (!cleanNip) {
      setSearchError("Nomor Induk Pegawai (NIP) wajib diisi.");
      return;
    }

    if (!cleanDate) {
      setSearchError("Tanggal lahir wajib diisi.");
      return;
    }

    setIsSearching(true);

    try {
      const res = await lookupPublicPegawai({
        nip: cleanNip,
        tanggalLahir: cleanDate,
      });

      if (!res?.found || !res.data) {
        setSearchError(
          res?.message ||
            "Kombinasi NIP dan Tanggal Lahir tidak ditemukan dalam sistem kepegawaian UNSIL. Pastikan data yang dimasukkan sudah sesuai."
        );
        setPegawaiTerpilih(null);
        return;
      }

      const found = res.data;

      // Perbarui fakultas dan jurusan terpilih (mendukung fakultas standar maupun unit/penempatan Tendik & Pascasarjana)
      const matchedFakultas = found.unit
        ? FAKULTAS_LIST.find(
            (f) =>
              f.toLowerCase() === found.unit.toLowerCase() ||
              f.toLowerCase().includes(found.unit.toLowerCase()) ||
              found.unit.toLowerCase().includes(f.toLowerCase())
          ) || found.unit
        : FAKULTAS_LIST[0];

      const jurusanListForFak = FAKULTAS_JURUSAN_UNSIL[matchedFakultas] || [];
      const matchedJurusan = found.jurusan
        ? jurusanListForFak.find(
            (j) =>
              j.toLowerCase() === found.jurusan.toLowerCase() ||
              j.toLowerCase().includes(found.jurusan.toLowerCase()) ||
              found.jurusan.toLowerCase().includes(j.toLowerCase())
          ) || found.jurusan
        : (jurusanListForFak[0] || "");

      setSelectedFakultas(matchedFakultas);
      setSelectedJurusan(matchedJurusan);

      // Set pegawai terpilih
      setPegawaiTerpilih(found);

      // Otomatis isi data diri kepegawaian
      setDataPegawai({
        nama: found.nama || "",
        nip: found.nip || "",
        nik: found.nik || "",
        unit: matchedFakultas,
        jurusan: matchedJurusan,
        jabatan: found.jabatan || "",
        email: found.email || "",
        noHp: found.noHp || "",
        golongan: found.golongan || "",
        jenisKelamin: found.jenisKelamin || "",
        tempatLahir: found.tempatLahir || "",
        tanggalLahir: found.tanggalLahir || cleanDate,
        alamatLengkap: found.alamatLengkap || "",
      });

      // Otomatis isi komponen penghasilan & kalkulasi zakat
      setIncomeComponents((prev) =>
        prev.map((comp) => {
          const val = Number(found[comp.id] || 0);
          return {
            ...comp,
            nominal: val,
            zakat: Math.round(val * 0.025),
            selected: val > 0,
          };
        })
      );

      setFormError("");
    } catch (err) {
      setSearchError(
        getFriendlyErrorMessage(
          err,
          "Gagal mencari data pegawai. Silakan coba lagi."
        )
      );
      setPegawaiTerpilih(null);
    } finally {
      setIsSearching(false);
    }
  };

  const handleResetPencarian = () => {
    setNipSearch("");
    setTglLahirSearch("");
    setPegawaiTerpilih(null);
    setSearchError("");
    setDataPegawai({
      nama: "",
      nip: "",
      nik: "",
      unit: FAKULTAS_LIST[0] || "",
      jurusan: FAKULTAS_JURUSAN_UNSIL[FAKULTAS_LIST[0]]?.[0] || "",
      jabatan: "",
      email: "",
      noHp: "",
      golongan: "",
      jenisKelamin: "",
      tempatLahir: "",
      tanggalLahir: "",
      alamatLengkap: "",
    });
    setIncomeComponents(
      INCOME_COMPONENTS.map((comp) => ({
        ...comp,
        selected: false,
        nominal: 0,
        zakat: 0,
      }))
    );
    setSelectedFakultas(FAKULTAS_LIST[0]);
    setSelectedJurusan(FAKULTAS_JURUSAN_UNSIL[FAKULTAS_LIST[0]][0]);
  };

  const [incomeComponents, setIncomeComponents] = useState(
    INCOME_COMPONENTS.map((comp) => ({
      ...comp,
      selected: false,
      nominal: 0,
      zakat: 0,
    }))
  );

  const toggleIncomeComponent = (id) => {
    setIncomeComponents((prev) =>
      prev.map((comp) =>
        comp.id === id ? { ...comp, selected: !comp.selected } : comp
      )
    );
    setFormError("");
  };

  const handleIncomeNominalChange = (id, rawValue) => {
    const digits = String(rawValue || "").replace(/\D/g, "");
    const nominal = digits ? Number(digits) : 0;
    const zakat = Math.round(nominal * 0.025);
    setIncomeComponents((prev) =>
      prev.map((comp) => {
        if (comp.id !== id) return comp;
        const selected = nominal > 0 ? (comp.nominal === 0 ? true : comp.selected) : false;
        return { ...comp, nominal, zakat, selected };
      })
    );
    setFormError("");
  };

  // =========================================================
  // PREFERENSI PENYALURAN (HANYA TRANSFER BANK & E-WALLET)
  // =========================================================

  // Metode penyaluran tetap "Potong Gaji" – tidak perlu state
  const metodePenyaluran = "Potong Gaji";

  // =========================================================
  // STATE PERSETUJUAN & ERROR BANNER
  // =========================================================

  const [setuju, setSetuju] = useState(false);
  const [formError, setFormError] = useState("");
  const [showAgreementAlert, setShowAgreementAlert] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);

  // =========================================================
  // STATE SUCCESS MODAL
  // =========================================================

  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [registeredSummary, setRegisteredSummary] = useState(null);

  // =========================================================
  // STATE KALKULATOR
  // =========================================================

  const [showKalkulator, setShowKalkulator] = useState(false);
  const [jenisKalkulator, setJenisKalkulator] = useState("penghasilan");
  const [nilaiKalkulator, setNilaiKalkulator] = useState("");
  const [jumlahJiwaCalc, setJumlahJiwaCalc] = useState("1");
  const [nominalPerJiwaCalc, setNominalPerJiwaCalc] = useState("45000");
  const [hasilKalkulator, setHasilKalkulator] = useState(null);
  const [kalkulatorError, setKalkulatorError] = useState("");

  // =========================================================
  // FORMAT NOMINAL
  // =========================================================

  const formatNominal = (value) => {
    if (value === null || value === undefined || value === "") return "";
    const num = typeof value === "number" ? value : Number(String(value).replace(/\D/g, ""));
    if (isNaN(num)) return "";
    return new Intl.NumberFormat("id-ID").format(num);
  };

  // =========================================================
  // KALKULASI TOTAL ZAKAT
  // =========================================================

  const getTotalZakat = () => {
    return incomeComponents.reduce((sum, c) => sum + (c.selected ? c.zakat : 0), 0);
  };

  const getSelectedComponents = () => {
    return incomeComponents.filter(c => c.selected && c.nominal > 0);
  };

  // =========================================================
  // HANDLER KALKULATOR
  // =========================================================

  const openKalkulator = (jenis = "penghasilan") => {
    const config = getZakatConfig();
    setShowKalkulator(true);
    setJenisKalkulator(jenis);
    setNilaiKalkulator("");
    setJumlahJiwaCalc("1");
    setNominalPerJiwaCalc(String(Math.round(2.5 * config.hargaBerasPerKg)));
    setHasilKalkulator(null);
    setKalkulatorError("");
  };

  const handleHitungKalkulator = () => {
    setKalkulatorError("");
    if (jenisKalkulator === "penghasilan") {
      const penghasilan = Number(String(nilaiKalkulator || "").replace(/\D/g, ""));
      if (!penghasilan || penghasilan <= 0) {
        setKalkulatorError("Silakan masukkan penghasilan per bulan.");
        return;
      }
      const hasil = hitungZakatPenghasilan(penghasilan);
      setHasilKalkulator({
        label: "Estimasi Zakat Penghasilan",
        value: hasil.jumlahZakat,
        wajib: hasil.wajibZakat,
        detail: `Zakat penghasilan ${hasil.kadarZakatPersen}% per bulan dari Rp ${formatNominal(penghasilan)}.`,
      });
      return;
    }

    if (jenisKalkulator === "maal") {
      const harta = Number(String(nilaiKalkulator || "").replace(/\D/g, ""));
      if (!harta || harta <= 0) {
        setKalkulatorError("Silakan masukkan total harta.");
        return;
      }
      const hasil = hitungZakatMaal(harta);
      const voluntaryInfak = Math.round(harta * (hasil.kadarZakatPersen / 100));
      setHasilKalkulator({
        label: "Estimasi Zakat Maal",
        value: hasil.jumlahZakat,
        wajib: hasil.wajibZakat,
        voluntary: voluntaryInfak,
        nisabTahun: hasil.nisab,
        detail: hasil.wajibZakat
          ? `Wajib zakat ${hasil.kadarZakatPersen}% dari total harta bersih (Nisab 85g emas: Rp ${formatNominal(hasil.nisab)}).`
          : `Harta Anda (Rp ${formatNominal(harta)}) belum mencapai batas nisab 85 gram emas (Rp ${formatNominal(hasil.nisab)}).`,
      });
      return;
    }

    if (jenisKalkulator === "fitrah") {
      const jiwa = Number(String(jumlahJiwaCalc || "").replace(/\D/g, ""));
      if (!jiwa || jiwa <= 0) {
        setKalkulatorError("Jumlah jiwa harus lebih dari 0.");
        return;
      }
      const hasil = hitungZakatFitrah(jiwa);
      setHasilKalkulator({
        label: "Estimasi Zakat Fitrah",
        value: hasil.jumlahZakat,
        wajib: true,
        detail: `${jiwa} jiwa × Rp ${formatNominal(hasil.perJiwa)} (Setara 2,5 kg beras @ Rp ${formatNominal(hasil.hargaBeras)}/kg).`,
      });
    }
  };

  // =========================================================
  // SUBMIT FORM
  // =========================================================

  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const showValidationError = (msg) => {
    setFormError(msg);
    setTimeout(() => {
      formErrorRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }, 50);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    // Prioritas 1: Validasi data pegawai wajib
    if (!dataPegawai.nama.trim()) {
      showValidationError("Nama lengkap wajib diisi. Silakan cari data pegawai terlebih dahulu.");
      return;
    }
    if (!dataPegawai.nip.trim()) {
      showValidationError("NIP wajib diisi.");
      return;
    }
    const cleanNik = dataPegawai.nik.replace(/\D/g, "");
    if (cleanNik && cleanNik.length !== 16) {
      showValidationError("Jika diisi, NIK harus terdiri dari 16 digit angka.");
      return;
    }
    if (!dataPegawai.unit.trim()) {
      showValidationError("Fakultas / Unit Kerja wajib dipilih.");
      return;
    }
    if (!dataPegawai.jabatan.trim()) {
      showValidationError("Jabatan wajib diisi.");
      return;
    }
    if (!dataPegawai.jenisKelamin) {
      showValidationError("Jenis Kelamin wajib dipilih.");
      return;
    }
    if (!dataPegawai.alamatLengkap.trim()) {
      showValidationError("Alamat Lengkap Domisili wajib diisi.");
      return;
    }
    if (!dataPegawai.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(dataPegawai.email.trim())) {
      showValidationError("Email aktif wajib diisi dengan format yang valid.");
      return;
    }
    const cleanHp = dataPegawai.noHp.replace(/\D/g, "");
    if (cleanHp.length < 8) {
      showValidationError("Nomor WhatsApp / HP aktif wajib diisi (minimal 8 digit).");
      return;
    }

    // Prioritas 2: Validasi komponen penghasilan
    const selected = getSelectedComponents();
    if (selected.length === 0) {
      showValidationError(
        pegawaiTerpilih
          ? "Pilih minimal satu komponen penghasilan yang memiliki nominal untuk dihitung zakatnya."
          : "Silakan cari data kepegawaian Anda menggunakan NIP dan Tanggal Lahir di bagian 1 terlebih dahulu agar nominal penghasilan terisi otomatis."
      );
      return;
    }

    for (const comp of selected) {
      if (!comp.nominal || comp.nominal < 10000) {
        showValidationError(`Nominal untuk ${comp.label} minimal Rp10.000.`);
        return;
      }
    }

    // Prioritas 3: Validasi persetujuan (terakhir)
    if (!setuju) {
      setShowAgreementAlert(true);
      return;
    }

    setSubmitting(true);
    try {
      const totalZakat = getTotalZakat();
      const selectedComps = getSelectedComponents();

      const payload = {
        nama: dataPegawai.nama.trim(),
        nik: cleanNik || null,
        nip: dataPegawai.nip.trim(),
        kategori: "Dosen & Staf UNSIL",
        pekerjaan: dataPegawai.jabatan.trim() || "Dosen / Tenaga Kependidikan",
        unit_kerja: `${dataPegawai.unit}${dataPegawai.jurusan ? ` · ${dataPegawai.jurusan}` : ""}`,
        jenis_kelamin: dataPegawai.jenisKelamin,
        tempat_lahir: dataPegawai.tempatLahir,
        tanggal_lahir: dataPegawai.tanggalLahir,
        alamat_lengkap: dataPegawai.alamatLengkap.trim(),
        email: dataPegawai.email.trim() || null,
        no_hp: dataPegawai.noHp.trim() || null,
        jenis_zakat: "Zakat Penghasilan",
        frekuensi: "bulanan",
        nominal: totalZakat,
        metode_pembayaran: "Potong Gaji",
        pilihan_bank: null,
        pilihan_ewallet: null,
        kesepakatan_zakat: selectedComps.map((c) => ({
          komponen: c.label,
          nominal: c.nominal,
          zakat: c.zakat,
        })),
      };

      const res = await registerPublicMuzakki(payload);

      setRegisteredSummary({
        nama: dataPegawai.nama,
        nip: dataPegawai.nip,
        noHp: dataPegawai.noHp,
        unit: dataPegawai.unit,
        jabatan: dataPegawai.jabatan,
        selectedComponents: selectedComps,
        totalZakat,
        metodePenyaluran: "Potong Gaji",
        serverMessage: res?.message || "",
        accountCreated: Boolean(res?.account_created),
        whatsappSent: res?.whatsapp_sent,
        emailSent: res?.email_sent,
      });

      setShowSuccessModal(true);

      // Reset form setelah sukses
      resetForm();
    } catch (err) {
      const msg = getFriendlyErrorMessage(
        err,
        "Gagal mengirim pendaftaran. Silakan coba lagi."
      );
      showValidationError(msg);
      if (
        err?.status === 422 ||
        (msg && msg.toLowerCase().includes("sudah terdaftar"))
      ) {
        setShowErrorModal(true);
      }
    } finally {
      setSubmitting(false);
    }
  };

  // Fungsi reset form lengkap
  const resetForm = () => {
    setNipSearch("");
    setTglLahirSearch("");
    setPegawaiTerpilih(null);
    setSearchError("");
    setSelectedFakultas(FAKULTAS_LIST[0]);
    setSelectedJurusan(FAKULTAS_JURUSAN_UNSIL[FAKULTAS_LIST[0]][0]);
    setDataPegawai({
      nama: "",
      nip: "",
      nik: "",
      unit: FAKULTAS_LIST[0] || "",
      jurusan: FAKULTAS_JURUSAN_UNSIL[FAKULTAS_LIST[0]]?.[0] || "",
      jabatan: "",
      email: "",
      noHp: "",
      golongan: "",
      jenisKelamin: "",
      tempatLahir: "",
      tanggalLahir: "",
      alamatLengkap: "",
    });
    setIncomeComponents(
      INCOME_COMPONENTS.map((comp) => ({
        ...comp,
        selected: false,
        nominal: 0,
        zakat: 0,
      }))
    );
    setSetuju(false);
    setFormError("");
  };

  return (
    <div className="min-h-screen bg-[#f8faf9]">
      {/* =====================================================
          HERO BANNER
      ====================================================== */}
      <section className="relative overflow-hidden bg-gradient-to-r from-[#064f35] via-[#08613d] to-[#0b7548] text-white">
        {/* DEKORASI */}
        <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full border-[24px] border-white/10 pointer-events-none" />
        <div className="absolute -bottom-24 right-1/4 h-64 w-64 rounded-full border-[18px] border-white/10 pointer-events-none" />

        <div className="relative mx-auto max-w-7xl px-6 py-10 lg:px-8">
          <h1 className="text-2xl font-bold text-white md:text-3xl">
            Pendaftaran Muzakki
          </h1>
          <p className="mt-1 text-base text-green-100 font-medium">
            Dosen &amp; Staff Universitas Siliwangi
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-white/80">
            <Link to="/" className="hover:underline">Beranda</Link>
            <span>›</span>
            <Link to="/daftar-muzakki" className="hover:underline">Daftar Muzakki</Link>
            <span>›</span>
            <span className="text-white font-medium">Dosen &amp; Staff UNSIL</span>
          </div>
        </div>
      </section>

      {/* =====================================================
          MAIN CONTENT (2-COLUMN GRID)
      ====================================================== */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 md:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* ===================================================
              SIDEBAR INFO KIRI
          ==================================================== */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm text-center">
              {/* BIG CIRCLE ICON */}
              <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-[#e6f4ea]">
                <Building2 className="h-12 w-12 text-[#08734f]" />
              </div>

              {/* TITLE & DESCRIPTION */}
              <h2 className="mt-5 text-lg font-bold text-[#08734f]">
                Pendaftaran Khusus Dosen &amp; Staff UNSIL
              </h2>
              <p className="mt-3 text-xs sm:text-sm leading-relaxed text-slate-600 text-left">
                Formulir ini khusus untuk Dosen dan Tenaga Kependidikan Universitas Siliwangi. Masukkan NIP dan Tanggal Lahir untuk memuat data kepegawaian serta komponen penghasilan secara otomatis.
              </p>

              {/* 3 BULLET POINTS */}
              <div className="mt-6 space-y-4 text-left border-t border-slate-100 pt-6">
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-green-50 text-[#08734f]">
                    <ShieldCheck size={18} />
                  </div>
                  <div>
                    <h3 className="text-xs sm:text-sm font-semibold text-slate-800">
                      Data Terverifikasi
                    </h3>
                    <p className="text-[11px] sm:text-xs text-slate-500 leading-relaxed">
                      Nominal komponen penghasilan terisi otomatis dari data kepegawaian UNSIL dan dapat diperbarui jika terdapat penyesuaian.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-green-50 text-[#08734f]">
                    <Clock3 size={18} />
                  </div>
                  <div>
                    <h3 className="text-xs sm:text-sm font-semibold text-slate-800">
                      Lebih Cepat &amp; Mudah
                    </h3>
                    <p className="text-[11px] sm:text-xs text-slate-500 leading-relaxed">
                      Cukup masukkan NIP dan Tanggal Lahir, profil dan rincian penghasilan muncul otomatis.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-green-50 text-[#08734f]">
                    <ShieldCheck size={18} />
                  </div>
                  <div>
                    <h3 className="text-xs sm:text-sm font-semibold text-slate-800">
                      Aman &amp; Terpercaya
                    </h3>
                    <p className="text-[11px] sm:text-xs text-slate-500 leading-relaxed">
                      Informasi Anda aman dan hanya digunakan untuk keperluan zakat.
                    </p>
                  </div>
                </div>
              </div>

              {/* AYAT QUOTE BOX */}
              <div className="mt-6 rounded-xl bg-emerald-50/80 border border-emerald-100 p-4 text-left">
                <span className="text-2xl font-serif text-[#08734f] leading-none block select-none">
                  “
                </span>
                <p className="text-xs italic text-slate-700 leading-relaxed mt-1">
                  Ambillah zakat dari sebagian harta mereka, dengan zakat itu kamu membersihkan dan mensucikan mereka dan berdoalah untuk mereka. Sesungguhnya doa kamu itu (menjadi) ketenteraman jiwa bagi mereka.
                </p>
                <p className="mt-2 text-[11px] font-bold text-[#08734f]">
                  (QS. At-Taubah: 103)
                </p>
              </div>

              {/* BUTTON VIEW KALKULATOR ZAKAT */}
              <div className="mt-6">
                <button
                  type="button"
                  onClick={() => openKalkulator("penghasilan")}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-[#08734f]/30 bg-white py-3 px-4 text-xs sm:text-sm font-bold text-[#08734f] shadow-xs transition hover:bg-green-50/80 hover:border-[#08734f]"
                >
                  <Calculator size={18} />
                  View Kalkulator Zakat
                </button>
                <p className="mt-2 text-center text-[11px] text-slate-500">
                  Hitung zakat Anda dengan mudah menggunakan kalkulator kami.
                </p>
              </div>
            </div>
          </aside>

          {/* ===================================================
              FORM UTAMA KANAN
          ==================================================== */}
          <div className="lg:col-span-8 overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* =================================================
                  1. PENCARIAN DATA KEPEGAWAIAN (NIP & TANGGAL LAHIR)
              ================================================== */}
              <div>
                <SectionTitle
                  number="1."
                  icon={<UserRound size={21} />}
                  title="Cari Data Kepegawaian"
                />
                <p className="mt-1 text-xs text-slate-500">
                  Masukkan kombinasi NIP dan Tanggal Lahir untuk memverifikasi dan mengisi data kepegawaian Anda secara otomatis.
                </p>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {/* INPUT NIP */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                      Nomor Induk Pegawai (NIP) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={nipSearch}
                      onChange={(e) => {
                        setNipSearch(e.target.value.replace(/\D/g, ""));
                        setSearchError("");
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleCariPegawai();
                        }
                      }}
                      placeholder="Contoh: 196805151993031001"
                      className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-xs sm:text-sm outline-none transition focus:border-[#08734f] focus:ring-1 focus:ring-[#08734f]"
                      maxLength={18}
                    />
                  </div>

                  {/* INPUT TANGGAL LAHIR */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                      Tanggal Lahir <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      value={tglLahirSearch}
                      onChange={(e) => {
                        setTglLahirSearch(e.target.value);
                        setSearchError("");
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleCariPegawai();
                        }
                      }}
                      className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-xs sm:text-sm outline-none transition focus:border-[#08734f] focus:ring-1 focus:ring-[#08734f]"
                    />
                  </div>
                </div>

                {/* TOMBOL AKSI CARI & RESET */}
                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleCariPegawai}
                    disabled={isSearching || !nipSearch || !tglLahirSearch}
                    className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-xs transition hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSearching ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <Search size={16} />
                    )}
                    <span>Cari Data Pegawai</span>
                  </button>

                  {pegawaiTerpilih && (
                    <button
                      type="button"
                      onClick={handleResetPencarian}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 transition"
                    >
                      <X size={14} />
                      <span>Hapus / Cari Ulang</span>
                    </button>
                  )}
                </div>

                {/* ALERT FEEDBACK ERROR */}
                {searchError && (
                  <div className="mt-3.5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700 animate-in fade-in duration-200">
                    <AlertCircle size={16} className="shrink-0 mt-0.5 text-red-600" />
                    <p>{searchError}</p>
                  </div>
                )}

                {/* ALERT FEEDBACK SUCCESS */}
                {pegawaiTerpilih && !searchError && (
                  <div className="mt-3.5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/80 p-3.5 text-xs text-emerald-800 animate-in fade-in duration-200">
                    <CheckCircle2 size={18} className="shrink-0 mt-0.5 text-emerald-600" />
                    <div>
                      <p className="font-bold text-sm text-emerald-950">
                        Data Terverifikasi: {pegawaiTerpilih.nama}
                      </p>
                      <p className="mt-0.5 text-emerald-700">
                        {pegawaiTerpilih.jurusan} · {pegawaiTerpilih.unit} ({pegawaiTerpilih.golongan || pegawaiTerpilih.jabatan})
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="border-t border-slate-100" />

              {/* =================================================
                  2. DATA DIRI KEPGAWAIAN
              ================================================== */}
              <div>
                <SectionTitle
                  number="2."
                  icon={<UserRound size={21} />}
                  title="Data Diri Kepegawaian"
                />
                <p className="mt-1 text-xs text-slate-500">
                  Data kepegawaian Anda telah terisi secara otomatis dari data kepegawaian UNSIL.
                </p>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {/* NAMA LENGKAP */}
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                      Nama Lengkap <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={dataPegawai.nama}
                      onChange={(e) => setDataPegawai({ ...dataPegawai, nama: e.target.value })}
                      placeholder="Contoh: Dr. Budi Santoso, M.Kom."
                      className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-xs sm:text-sm outline-none focus:border-[#08734f]"
                    />
                  </div>

                  {/* NIP */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                      NIP <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={dataPegawai.nip}
                      onChange={(e) => setDataPegawai({ ...dataPegawai, nip: e.target.value })}
                      placeholder="Contoh: 197503122001121001"
                      className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-xs sm:text-sm outline-none focus:border-[#08734f]"
                    />
                  </div>

                  {/* NIK */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                      NIK (Nomor Induk Kependudukan){" "}
                      <span className="font-normal text-slate-400">(Opsional · 16 Digit)</span>
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={16}
                      value={dataPegawai.nik}
                      onChange={(e) => setDataPegawai({ ...dataPegawai, nik: e.target.value.replace(/\D/g, "") })}
                      placeholder="Opsional, bisa dilengkapi nanti di Profil"
                      className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-xs sm:text-sm outline-none focus:border-[#08734f]"
                    />
                  </div>

                  {/* FAKULTAS / UNIT KERJA */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                      Fakultas / Unit Kerja <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Building2 size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                      <select
                        value={selectedFakultas}
                        onChange={handleFakultasChange}
                        className="h-11 w-full rounded-xl border border-slate-200 pl-10 pr-3 text-xs sm:text-sm outline-none focus:border-[#08734f] appearance-none bg-white"
                      >
                        {FAKULTAS_LIST.map((f) => (
                          <option key={f} value={f}>{f}</option>
                        ))}
                        {selectedFakultas && !FAKULTAS_LIST.includes(selectedFakultas) && (
                          <option value={selectedFakultas}>{selectedFakultas}</option>
                        )}
                      </select>
                      <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                    </div>
                  </div>

                  {/* JURUSAN / PROGRAM STUDI */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">Jurusan / Program Studi</label>
                    <div className="relative">
                      <GraduationCap size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                      <select
                        value={selectedJurusan}
                        onChange={handleJurusanChange}
                        className="h-11 w-full rounded-xl border border-slate-200 pl-10 pr-3 text-xs sm:text-sm outline-none focus:border-[#08734f] appearance-none bg-white"
                      >
                        {(FAKULTAS_JURUSAN_UNSIL[selectedFakultas] || []).map((j) => (
                          <option key={j} value={j}>{j}</option>
                        ))}
                        {selectedJurusan &&
                          !(FAKULTAS_JURUSAN_UNSIL[selectedFakultas] || []).includes(selectedJurusan) && (
                            <option value={selectedJurusan}>{selectedJurusan}</option>
                          )}
                      </select>
                      <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                    </div>
                  </div>

                  {/* JABATAN & JENIS KELAMIN */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                      Jabatan <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={dataPegawai.jabatan}
                      onChange={(e) => setDataPegawai({ ...dataPegawai, jabatan: e.target.value })}
                      placeholder="Contoh: Dosen / Lektor Kepala"
                      className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-xs sm:text-sm outline-none focus:border-[#08734f]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                      Jenis Kelamin <span className="text-red-500">*</span>
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {["Laki-laki", "Perempuan"].map((jk) => (
                        <button
                          key={jk}
                          type="button"
                          onClick={() => setDataPegawai({ ...dataPegawai, jenisKelamin: jk })}
                          className={`h-11 rounded-xl border text-xs font-semibold transition ${
                            dataPegawai.jenisKelamin === jk
                              ? "bg-[#08734f] text-white border-[#08734f]"
                              : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                          }`}
                        >
                          {jk}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* TEMPAT & TANGGAL LAHIR */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">Tempat Lahir</label>
                    <input
                      type="text"
                      value={dataPegawai.tempatLahir}
                      onChange={(e) => setDataPegawai({ ...dataPegawai, tempatLahir: e.target.value })}
                      placeholder="Contoh: Tasikmalaya"
                      className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-xs sm:text-sm outline-none focus:border-[#08734f]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">Tanggal Lahir</label>
                    <input
                      type="date"
                      value={dataPegawai.tanggalLahir}
                      onChange={(e) => setDataPegawai({ ...dataPegawai, tanggalLahir: e.target.value })}
                      className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-xs sm:text-sm outline-none focus:border-[#08734f]"
                    />
                  </div>

                  {/* ALAMAT LENGKAP */}
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                      Alamat Lengkap Domisili <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      rows={2}
                      value={dataPegawai.alamatLengkap}
                      onChange={(e) => setDataPegawai({ ...dataPegawai, alamatLengkap: e.target.value })}
                      placeholder="Contoh: Jl. Siliwangi No. 24, Kec. Tawang, Kota Tasikmalaya"
                      className="w-full rounded-xl border border-slate-200 p-3 text-xs sm:text-sm outline-none focus:border-[#08734f] resize-none"
                    />
                  </div>

                  {/* EMAIL */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">Email <span className="text-red-500">*</span></label>
                    <input
                      type="email"
                      value={dataPegawai.email || ""}
                      onChange={(e) => setDataPegawai({ ...dataPegawai, email: e.target.value })}
                      placeholder="email@domain.com"
                      className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-xs sm:text-sm outline-none focus:border-[#08734f]"
                    />
                  </div>

                  {/* NO HP */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                      Nomor WhatsApp / HP <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={dataPegawai.noHp || ""}
                      onChange={(e) => setDataPegawai({ ...dataPegawai, noHp: e.target.value })}
                      placeholder="08xxxxxxxxxx"
                      className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-xs sm:text-sm outline-none focus:border-[#08734f]"
                    />
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-100" />

              {/* =================================================
                  3. ZAKAT PENGHASILAN – KOMPONEN PENGHASILAN
              ================================================== */}
              <div>
                <SectionTitle
                  number="3."
                  icon={<WalletCards size={21} />}
                  title="Informasi Zakat Penghasilan"
                />
                <p className="mt-1 text-xs text-slate-500">
                  Centang satu atau lebih komponen penghasilan yang akan dihitung zakatnya (2,5%). Apabila data tidak sesuai, silakan lakukan pembaruan.
                </p>

                <div className="mt-4 overflow-hidden rounded-xl border border-slate-200">
                  <table className="w-full text-xs sm:text-sm">
                    <thead className="bg-slate-50/80 border-b border-slate-200">
                      <tr>
                        <th className="px-3 py-2.5 text-left font-semibold text-slate-700 w-[60px]">Pilih</th>
                        <th className="px-3 py-2.5 text-left font-semibold text-slate-700">Komponen Penghasilan</th>
                        <th className="px-3 py-2.5 text-left font-semibold text-slate-700">Nominal (Rp) per Bulan</th>
                        <th className="px-3 py-2.5 text-right font-semibold text-slate-700">Zakat 2,5% (Rp)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {incomeComponents.map((comp, idx) => (
                        <tr key={comp.id} className="hover:bg-slate-50/50 transition">
                          <td className="px-3 py-2.5">
                            <input
                              type="checkbox"
                              checked={comp.selected}
                              onChange={() => toggleIncomeComponent(comp.id)}
                              className="h-4 w-4 accent-[#08734f] rounded border-slate-300"
                            />
                          </td>
                          <td className="px-3 py-2.5 font-medium text-slate-800">
                            {idx+1}. {comp.label}
                          </td>
                          <td className="px-3 py-2.5">
                            <div className="flex items-center rounded-lg border border-slate-200 bg-white overflow-hidden transition focus-within:border-[#08734f] focus-within:ring-1 focus-within:ring-[#08734f]">
                              <span className="px-2.5 py-1.5 bg-slate-50 text-slate-500 border-r border-slate-200 text-xs font-medium">Rp</span>
                              <input
                                type="text"
                                inputMode="numeric"
                                value={comp.nominal > 0 ? formatNominal(comp.nominal) : ""}
                                onChange={(e) => handleIncomeNominalChange(comp.id, e.target.value)}
                                placeholder="0"
                                aria-label={`Nominal ${comp.label}`}
                                className="w-full px-2.5 py-1.5 text-xs sm:text-sm outline-none bg-transparent text-slate-800"
                              />
                            </div>
                          </td>
                          <td className="px-3 py-2.5 text-right font-mono font-bold text-[#08734f]">
                            {comp.selected ? formatNominal(comp.zakat) : '0'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Ringkasan total zakat */}
                {incomeComponents.some(c => c.selected && c.nominal > 0) && (
                  <>
                    <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/90 p-4 flex justify-between items-center">
                      <span className="text-sm font-semibold text-slate-700">Total Zakat Penghasilan (2,5%)</span>
                      <span className="text-lg font-extrabold text-[#08734f]">
                        Rp {formatNominal(
                          incomeComponents.reduce((sum, c) => sum + (c.selected ? c.zakat : 0), 0)
                        )}
                      </span>
                    </div>
                    <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3 flex items-start gap-3 text-xs leading-relaxed text-slate-600">
                      <AlertCircle size={16} className="mt-0.5 text-[#08734f] shrink-0" />
                      <span>
                        Total zakat penghasilan sebesar{" "}
                        <strong className="font-semibold text-slate-800">
                          Rp {formatNominal(getTotalZakat())}
                        </strong>{" "}
                        akan dipotong secara otomatis setiap bulan melalui sistem payroll. Apabila terdapat perubahan nominal zakat di kemudian hari, silakan menghubungi pengurus Unit Pengumpul Zakat (UPZ) Universitas Siliwangi untuk melakukan penyesuaian.
                      </span>
                    </div>
                  </>
                )}
              </div>

              <div className="border-t border-slate-100" />

              {/* =================================================
                  5. PERSETUJUAN & SUBMIT
              ================================================== */}
              <div>
                <SectionTitle
                  number="4."
                  icon={<ShieldCheck size={21} />}
                  title="Persetujuan &amp; Akad Kesepakatan"
                />

                <label className="mt-4 flex cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    checked={setuju}
                    onChange={(e) => {
                      setSetuju(e.target.checked);
                      setFormError("");
                    }}
                    className="mt-1 h-4 w-4 accent-[#08734f] rounded"
                  />
                  <span className="text-xs sm:text-sm leading-relaxed text-slate-600">
                    Saya menyatakan bahwa data yang dipilih adalah benar milik saya. Dengan penuh kesadaran, saya menyetujui komitmen pembayaran zakat penghasilan dan bersedia terdaftar sebagai muzakki pada Unit Pengumpul Zakat (UPZ) Universitas Siliwangi.
                  </span>
                </label>

                {/* INLINE FORM ERROR BANNER */}
                {formError && (
                  <div
                    ref={formErrorRef}
                    role="alert"
                    className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs sm:text-sm text-red-700"
                  >
                    <AlertCircle size={18} className="shrink-0 mt-0.5 text-red-600" />
                    <span className="flex-1">{formError}</span>
                    <button
                      type="button"
                      onClick={() => setFormError("")}
                      className="text-red-500 hover:text-red-700"
                      aria-label="Tutup pesan error"
                    >
                      <X size={15} />
                    </button>
                  </div>
                )}

                {/* BUTTON SUBMIT */}
                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#08734f] text-sm font-semibold text-white shadow-xs transition hover:bg-[#065d40] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitting ? (
                    <>
                      <Loader2 size={19} className="animate-spin" />
                      Menyimpan Kesepakatan...
                    </>
                  ) : (
                    <>
                      <UserPlus size={19} />
                      Daftar sebagai Muzakki
                    </>
                  )}
                </button>

                <div className="mt-3 flex items-center justify-center gap-1.5 text-xs text-slate-400">
                  <ShieldCheck size={13} />
                  <span>Data Anda aman dan akan digunakan sesuai kebijakan UPZ Zakat UNSIL.</span>
                </div>
              </div>
            </form>
          </div>
        </div>
      </main>

      {/* =====================================================
          MODAL ALERT PERSETUJUAN
      ====================================================== */}
      {showAgreementAlert && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm animate-fade-in">
          <div
            className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 text-amber-600 mb-4">
                <AlertCircle size={36} className="stroke-[2.5]" />
              </div>
              <h3 className="text-lg font-bold text-gray-900">
                Persetujuan Diperlukan
              </h3>
              <p className="mt-2 text-sm text-gray-600 leading-relaxed">
                Anda belum menyetujui pernyataan akad kesepakatan zakat. Silakan centang kotak persetujuan di bagian bawah formulir sebelum melanjutkan pendaftaran.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAgreementAlert(false)}
              className="mt-6 w-full rounded-xl bg-[#08734f] py-3 text-sm font-semibold text-white hover:bg-[#065d40] transition"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}

      {/* =====================================================
          MODAL ERROR (DATA DUPLIKAT)
      ====================================================== */}
      {showErrorModal && formError && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 px-4 backdrop-blur-sm animate-fade-in">
          <div className="max-w-md w-full rounded-2xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-red-600 mb-4">
                <AlertCircle size={36} className="stroke-[2.5]" />
              </div>
              <h3 className="text-lg font-bold text-gray-900">
                Mohon Periksa Kembali
              </h3>
              <p className="mt-2 text-sm text-gray-600 leading-relaxed">
                {formError}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setShowErrorModal(false);
                setFormError("");
              }}
              className="mt-6 w-full rounded-xl bg-red-600 py-3 text-sm font-semibold text-white hover:bg-red-700 transition"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}

      {/* =====================================================
          MODAL SUKSES PENDAFTARAN MUZAKKI
      ====================================================== */}
      {showSuccessModal && registeredSummary && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm animate-fade-in">
          <div
            className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 sm:p-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* CLOSE BUTTON */}
            <button
              type="button"
              onClick={() => setShowSuccessModal(false)}
              className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-gray-500 hover:bg-gray-200 hover:text-gray-700 transition"
            >
              <X size={18} />
            </button>

            {/* ICON & TITLE */}
            <div className="text-center">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-[#08734f] shadow-inner mb-4">
                <CheckCircle2 size={44} className="stroke-[2.5]" />
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#08734f] bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                <Sparkles size={13} /> Pendaftaran Berhasil
              </span>
              <h2 className="mt-2.5 text-2xl font-bold text-gray-900">
                Alhamdulillah, Anda Terdaftar!
              </h2>
              <p className="mt-1.5 text-xs sm:text-sm text-gray-600 leading-relaxed max-w-md mx-auto">
                Terima kasih, <strong>{registeredSummary.nama}</strong>. Data komitmen kesepakatan zakat Anda telah berhasil tersimpan di sistem UPZ Zakat Universitas Siliwangi.
              </p>
            </div>

            {/* RINGKASAN KARTU */}
            <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 text-left">
              <div className="flex items-center justify-between border-b border-emerald-200/70 pb-3">
                <span className="text-xs text-gray-500">Profil Muzakki</span>
                <span className="text-xs font-bold text-gray-800">Dosen &amp; Staf UNSIL</span>
              </div>
              <div className="mt-3 space-y-2 text-xs sm:text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">NIP</span>
                  <span className="font-mono font-semibold text-gray-800">{registeredSummary.nip}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Unit / Fakultas</span>
                  <span className="font-semibold text-gray-800 text-right">{registeredSummary.unit}</span>
                </div>

                <div className="border-t border-emerald-200/70 pt-2 mt-2">
                  <p className="text-[11px] font-semibold text-emerald-800 mb-1">Rincian Kesepakatan Zakat:</p>
                  {registeredSummary.selectedComponents.map((item, idx) => (
                    <div key={idx} className="flex justify-between py-1 text-xs">
                      <span className="text-gray-600">{item.label || item.komponen}</span>
                      <span className="font-bold text-[#08734f]">Rp {formatNominal(item.zakat)}</span>
                    </div>
                  ))}
                </div>

                <div className="flex justify-between items-center border-t border-emerald-200/70 pt-2.5 font-bold">
                  <span className="text-gray-700">Total Zakat Penghasilan:</span>
                  <span className="text-base text-[#08734f]">
                    Rp {formatNominal(registeredSummary.totalZakat)}
                  </span>
                </div>

                <div className="flex justify-between text-xs pt-1">
                  <span className="text-gray-500">Metode Penyaluran:</span>
                  <span className="font-semibold text-gray-800">Potong Gaji</span>
                </div>
              </div>
            </div>

            {registeredSummary.accountCreated &&
              registeredSummary.whatsappSent === false &&
              registeredSummary.emailSent === false && (
                <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-left text-xs text-amber-800">
                  <AlertCircle size={16} className="shrink-0 mt-0.5 text-amber-600" />
                  <p>
                    Akun Portal Muzakki Anda berhasil dibuat, namun pengiriman kredensial otomatis melalui WhatsApp/Email sedang terkendala. Silakan hubungi admin UPZ UNSIL untuk mendapatkan password awal Anda.
                  </p>
                </div>
              )}

            {/* ACTION BUTTONS */}
            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => navigate("/zakat")}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#08734f] text-sm font-semibold text-white shadow-md transition hover:bg-[#065d40]"
              >
                <Heart size={18} />
                Tunaikan Zakat Sekarang
              </button>

              <button
                type="button"
                onClick={() => navigate("/daftar-muzakki")}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
              >
                Lihat Daftar Muzakki Terdaftar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================
          POPUP KALKULATOR ZAKAT
      ====================================================== */}
      {showKalkulator && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 px-4 backdrop-blur-sm"
          onClick={() => setShowKalkulator(false)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowKalkulator(false)}
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100"
            >
              <X size={20} />
            </button>

            <div className="flex items-center gap-3 pr-8">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-[#08734f]">
                <Calculator size={23} />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Kalkulator Zakat</h2>
                <p className="text-xs text-gray-500">Hitung estimasi zakat sebelum disimpan ke formulir.</p>
              </div>
            </div>

            {/* TAB JENIS KALKULATOR */}
            <div className="mt-5 grid grid-cols-3 gap-2">
              {[
                { id: "penghasilan", label: "Penghasilan", icon: WalletCards },
                { id: "maal", label: "Maal (Harta)", icon: Landmark },
                { id: "fitrah", label: "Fitrah", icon: Sprout },
              ].map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setJenisKalkulator(t.id);
                      setHasilKalkulator(null);
                      setKalkulatorError("");
                    }}
                    className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl border text-xs font-semibold transition ${
                      jenisKalkulator === t.id
                        ? "bg-[#08734f] text-white border-[#08734f]"
                        : "border-slate-200 text-slate-700 bg-white hover:bg-slate-50"
                    }`}
                  >
                    <Icon size={14} />
                    {t.label}
                  </button>
                );
              })}
            </div>

            {/* INPUT KALKULATOR */}
            <div className="mt-4">
              {kalkulatorError && (
                <div className="mb-3 p-2.5 rounded-lg bg-red-50 text-red-700 text-xs flex items-center gap-1.5 border border-red-200">
                  <AlertCircle size={14} />
                  {kalkulatorError}
                </div>
              )}

              {jenisKalkulator === "penghasilan" && (
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Penghasilan per Bulan (Gaji + Tunjangan/Honor)
                  </label>
                  <div className="flex overflow-hidden rounded-lg border border-gray-200">
                    <span className="flex items-center border-r border-gray-200 bg-gray-50 px-3 text-xs text-gray-500">
                      Rp
                    </span>
                    <input
                      type="text"
                      value={formatNominal(nilaiKalkulator)}
                      onChange={(e) => {
                        setNilaiKalkulator(e.target.value.replace(/\D/g, ""));
                        setKalkulatorError("");
                      }}
                      placeholder="5.000.000"
                      className="h-10 w-full px-3 text-xs outline-none"
                    />
                  </div>
                </div>
              )}

              {jenisKalkulator === "maal" && (
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Total Harta Bersih (Tabungan/Emas/Investasi)
                  </label>
                  <div className="flex overflow-hidden rounded-lg border border-gray-200">
                    <span className="flex items-center border-r border-gray-200 bg-gray-50 px-3 text-xs text-gray-500">
                      Rp
                    </span>
                    <input
                      type="text"
                      value={formatNominal(nilaiKalkulator)}
                      onChange={(e) => {
                        setNilaiKalkulator(e.target.value.replace(/\D/g, ""));
                        setKalkulatorError("");
                      }}
                      placeholder="100.000.000"
                      className="h-10 w-full px-3 text-xs outline-none"
                    />
                  </div>
                </div>
              )}

              {jenisKalkulator === "fitrah" && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Jumlah Jiwa</label>
                    <input
                      type="number"
                      min="1"
                      value={jumlahJiwaCalc}
                      onChange={(e) => {
                        setJumlahJiwaCalc(e.target.value);
                        setKalkulatorError("");
                      }}
                      className="h-10 w-full rounded-lg border border-gray-200 px-3 text-xs outline-none"
                    />
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={handleHitungKalkulator}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#08734f] py-2.5 text-xs font-semibold text-white hover:bg-[#065d40] transition"
              >
                <Calculator size={15} />
                Hitung Estimasi
              </button>
            </div>

            {/* HASIL */}
            {hasilKalkulator && (
              <div
                className={`mt-4 rounded-xl border p-4 ${
                  hasilKalkulator.wajib
                    ? "border-emerald-200 bg-emerald-50"
                    : "border-amber-200 bg-amber-50"
                }`}
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-gray-600">{hasilKalkulator.label}</p>
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                      hasilKalkulator.wajib
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {hasilKalkulator.wajib ? "Wajib Zakat" : "Belum Wajib Zakat"}
                  </span>
                </div>

                <p
                  className={`mt-1.5 text-xl font-bold ${
                    hasilKalkulator.wajib ? "text-[#08734f]" : "text-amber-800"
                  }`}
                >
                  Rp {formatNominal(hasilKalkulator.value)}
                </p>

                <p className="mt-1 text-[11px] text-gray-600 leading-relaxed">
                  {hasilKalkulator.detail}
                </p>

                <p className="mt-2.5 text-[11px] text-slate-500 italic">
                  * Hasil di atas merupakan simulasi perhitungan. Nominal resmi pada formulir diambil otomatis dari data kepegawaian UNSIL.
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowKalkulator(false)}
              className="mt-4 w-full rounded-xl border border-gray-200 bg-white py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition"
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* =========================================================
   HELPER COMPONENTS
========================================================= */

function SectionTitle({ number, icon, title }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="text-[#08734f]">{icon}</div>
      <h2 className="text-sm sm:text-base font-bold text-[#08734f]">
        {number} {title}
      </h2>
    </div>
  );
}