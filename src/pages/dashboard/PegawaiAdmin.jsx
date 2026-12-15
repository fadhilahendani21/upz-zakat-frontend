import { useState, useEffect, useCallback, useMemo } from "react";
import {
  Briefcase,
  GraduationCap,
  Users,
  UserCheck,
  Plus,
  Upload,
  Download,
  Eye,
  Pencil,
  Trash2,
  X,
  AlertCircle,
  CheckCircle2,
  FileSpreadsheet,
  Info,
  Wallet,
} from "lucide-react";
import Card from "../../components/common/Card";
import Button from "../../components/common/Button";
import HighlightText from "../../components/common/HighlightText";
import ErrorBanner from "../../components/common/ErrorBanner";
import ConfirmModal from "../../components/common/ConfirmModal";
import StatCard from "../../components/dashboard/StatCard";
import { Pagination, SearchInput, inputCls } from "../../components/dashboard/ui";
import { FAKULTAS_JURUSAN_UNSIL } from "./MuzakkiMustahik";
import {
  getPegawai,
  createPegawai,
  updatePegawai,
  deletePegawai,
  importPegawaiExcel,
  downloadPegawaiTemplate,
} from "../../services/pegawaiService";
import { useToast } from "../../contexts/ToastContext";

const FAKULTAS_OPTIONS = [
  ...Object.keys(FAKULTAS_JURUSAN_UNSIL),
  "Pascasarjana",
  "Rektorat / Biro / Unit Kerja Pusat",
];

const INCOME_FIELDS = [
  { key: "gaji_pokok", label: "Gaji Pokok" },
  { key: "tunjangan_fungsional", label: "Tunjangan Fungsional" },
  { key: "tunjangan_profesi", label: "Tunjangan Profesi" },
  { key: "tunjangan_jabatan_struktural", label: "Tunjangan Jabatan Struktural" },
  { key: "tunjangan_dosen_tugas_tambahan", label: "Tunjangan Dosen Tugas Tambahan" },
  { key: "tunjangan_kinerja", label: "Tunjangan Kinerja (Tukin)" },
];

const EMPTY_FORM = {
  nip: "",
  nik: "",
  nama: "",
  tanggal_lahir: "",
  tempat_lahir: "",
  jenis_kelamin: "",
  kategori: "Dosen",
  status_kepegawaian: "PNS",
  fakultas: "",
  unit_kerja: "",
  jabatan: "",
  pangkat: "",
  golongan: "",
  nidn: "",
  no_hp: "",
  email: "",
  alamat_lengkap: "",
  gaji_pokok: "",
  tunjangan_fungsional: "",
  tunjangan_profesi: "",
  tunjangan_jabatan_struktural: "",
  tunjangan_dosen_tugas_tambahan: "",
  tunjangan_kinerja: "",
};

function formatRp(val) {
  const num = Number(val || 0);
  if (!Number.isFinite(num)) return "Rp 0";
  return `Rp ${new Intl.NumberFormat("id-ID").format(Math.round(num))}`;
}

function formatInputNumber(val) {
  const digits = String(val ?? "").replace(/\D/g, "");
  if (!digits) return "";
  return new Intl.NumberFormat("id-ID").format(Number(digits));
}

function parseInputNumber(val) {
  const digits = String(val ?? "").replace(/\D/g, "");
  return digits ? Number(digits) : 0;
}

// Ekstrak tanggal lahir & jenis kelamin otomatis dari 18 digit NIP ASN Indonesia
function inferFromAsnNip(nipDigits) {
  if (!/^\d{18}$/.test(nipDigits)) return {};
  const result = {};
  const y = Number(nipDigits.slice(0, 4));
  const m = Number(nipDigits.slice(4, 6));
  const d = Number(nipDigits.slice(6, 8));
  if (y >= 1940 && y <= 2010 && m >= 1 && m <= 12 && d >= 1 && d <= 31) {
    const check = new Date(y, m - 1, d);
    if (check.getFullYear() === y && check.getMonth() === m - 1 && check.getDate() === d) {
      result.tanggal_lahir = `${String(y).padStart(4, "0")}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    }
  }
  if (nipDigits[14] === "1") result.jenis_kelamin = "Laki-laki";
  if (nipDigits[14] === "2") result.jenis_kelamin = "Perempuan";
  return result;
}

function formatTanggalId(isoDate) {
  if (!isoDate) return "-";
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function PegawaiFormModal({ isOpen, onClose, onSaved, editData = null }) {
  const isEdit = Boolean(editData);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    setError("");
    if (editData) {
      setForm({
        nip: editData.nip || "",
        nik: editData.nik || "",
        nama: editData.nama || "",
        tanggal_lahir: editData.tanggal_lahir || "",
        tempat_lahir: editData.tempat_lahir || "",
        jenis_kelamin: editData.jenis_kelamin || "",
        kategori: editData.kategori || "Dosen",
        status_kepegawaian: editData.status_kepegawaian || "PNS",
        fakultas: editData.fakultas || "",
        unit_kerja: editData.unit_kerja || "",
        jabatan: editData.jabatan || "",
        pangkat: editData.pangkat || "",
        golongan: editData.golongan || "",
        nidn: editData.nidn || "",
        no_hp: editData.no_hp || "",
        email: editData.email || "",
        alamat_lengkap: editData.alamat_lengkap || "",
        gaji_pokok: editData.gaji_pokok ? String(editData.gaji_pokok) : "",
        tunjangan_fungsional: editData.tunjangan_fungsional ? String(editData.tunjangan_fungsional) : "",
        tunjangan_profesi: editData.tunjangan_profesi ? String(editData.tunjangan_profesi) : "",
        tunjangan_jabatan_struktural: editData.tunjangan_jabatan_struktural ? String(editData.tunjangan_jabatan_struktural) : "",
        tunjangan_dosen_tugas_tambahan: editData.tunjangan_dosen_tugas_tambahan ? String(editData.tunjangan_dosen_tugas_tambahan) : "",
        tunjangan_kinerja: editData.tunjangan_kinerja ? String(editData.tunjangan_kinerja) : "",
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [isOpen, editData]);

  const unitSuggestions = useMemo(() => {
    return FAKULTAS_JURUSAN_UNSIL[form.fakultas] || [];
  }, [form.fakultas]);

  const totalPenghasilan = useMemo(() => {
    return INCOME_FIELDS.reduce((sum, f) => sum + parseInputNumber(form[f.key]), 0);
  }, [form]);

  const handleNipChange = (e) => {
    const cleanNip = e.target.value.replace(/\D/g, "");
    const inferred = inferFromAsnNip(cleanNip);
    setForm((prev) => ({
      ...prev,
      nip: cleanNip,
      tanggal_lahir: prev.tanggal_lahir || inferred.tanggal_lahir || "",
      jenis_kelamin: prev.jenis_kelamin || inferred.jenis_kelamin || "",
    }));
    setError("");
  };

  const handleFieldChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const cleanNip = form.nip.replace(/\D/g, "");
    const cleanNik = form.nik.replace(/\D/g, "");

    if (cleanNip.length < 8) {
      setError("NIP wajib diisi minimal 8 digit angka.");
      return;
    }
    if (!form.nama.trim()) {
      setError("Nama lengkap pegawai wajib diisi.");
      return;
    }
    if (!form.tanggal_lahir) {
      setError("Tanggal lahir wajib diisi agar pegawai dapat dicari saat pendaftaran.");
      return;
    }
    if (cleanNik && cleanNik.length !== 16) {
      setError("Jika diisi, NIK harus terdiri dari 16 digit angka.");
      return;
    }

    const payload = {
      nip: cleanNip,
      nik: cleanNik || null,
      nama: form.nama.trim(),
      tanggal_lahir: form.tanggal_lahir,
      tempat_lahir: form.tempat_lahir.trim() || null,
      jenis_kelamin: form.jenis_kelamin || null,
      kategori: form.kategori || "Dosen",
      status_kepegawaian: form.status_kepegawaian.trim() || null,
      fakultas: form.fakultas.trim() || null,
      unit_kerja: form.unit_kerja.trim() || null,
      jabatan: form.jabatan.trim() || null,
      pangkat: form.pangkat.trim() || null,
      golongan: form.golongan.trim() || null,
      nidn: form.nidn.trim() || null,
      no_hp: form.no_hp.trim() || null,
      email: form.email.trim() || null,
      alamat_lengkap: form.alamat_lengkap.trim() || null,
      gaji_pokok: parseInputNumber(form.gaji_pokok),
      tunjangan_fungsional: parseInputNumber(form.tunjangan_fungsional),
      tunjangan_profesi: parseInputNumber(form.tunjangan_profesi),
      tunjangan_jabatan_struktural: parseInputNumber(form.tunjangan_jabatan_struktural),
      tunjangan_dosen_tugas_tambahan: parseInputNumber(form.tunjangan_dosen_tugas_tambahan),
      tunjangan_kinerja: parseInputNumber(form.tunjangan_kinerja),
    };

    setSaving(true);
    try {
      if (isEdit) {
        await updatePegawai(editData.id, payload);
      } else {
        await createPegawai(payload);
      }
      onSaved(isEdit ? "Data pegawai berhasil diperbarui." : "Data pegawai berhasil ditambahkan.");
      onClose();
    } catch (err) {
      setError(err?.message || "Gagal menyimpan data pegawai.");
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-3xl max-h-[90vh] flex flex-col z-10 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isEdit ? "bg-blue-50 text-blue-600" : "bg-brand-50 text-brand-600"}`}>
              {isEdit ? <Pencil size={18} /> : <Plus size={18} />}
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900">
                {isEdit ? "Edit Data Awal Pegawai" : "Tambah Data Awal Pegawai"}
              </h2>
              <p className="text-xs text-gray-500">
                Data ini langsung dapat dicari pada formulir Pendaftaran Muzakki Dosen &amp; Staf UNSIL.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="overflow-y-auto px-6 py-5 space-y-6">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-xs text-red-700">
              <AlertCircle size={15} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Bagian 1: Identitas & Kepegawaian */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-brand-700 mb-3">
              1. Identitas &amp; Data Kepegawaian
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  NIP <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={30}
                  required
                  value={form.nip}
                  onChange={handleNipChange}
                  placeholder="Contoh: 199005152019031001"
                  className={inputCls}
                />
                <p className="text-[10px] text-gray-400 mt-1">
                  NIP 18 digit ASN otomatis mengisi Tanggal Lahir &amp; Jenis Kelamin jika masih kosong.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  Tanggal Lahir <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={form.tanggal_lahir}
                  onChange={(e) => handleFieldChange("tanggal_lahir", e.target.value)}
                  className={inputCls}
                />
                <p className="text-[10px] text-gray-400 mt-1">
                  Wajib diisi sebagai kunci verifikasi pencarian pegawai.
                </p>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  Nama Lengkap (beserta gelar) <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={form.nama}
                  onChange={(e) => handleFieldChange("nama", e.target.value)}
                  placeholder="Contoh: Dr. Ahmad Fauzi, M.Kom."
                  className={inputCls}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  Kategori
                </label>
                <select
                  value={form.kategori}
                  onChange={(e) => handleFieldChange("kategori", e.target.value)}
                  className={inputCls}
                >
                  <option value="Dosen">Dosen</option>
                  <option value="Tendik">Tendik (Tenaga Kependidikan)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  Status Kepegawaian
                </label>
                <select
                  value={form.status_kepegawaian}
                  onChange={(e) => handleFieldChange("status_kepegawaian", e.target.value)}
                  className={inputCls}
                >
                  <option value="PNS">PNS</option>
                  <option value="PPPK">PPPK</option>
                  <option value="CPNS">CPNS</option>
                  <option value="Non-ASN">Non-ASN / BLU</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  Fakultas / Unit Utama
                </label>
                <input
                  type="text"
                  list="pegawai-fakultas-options"
                  value={form.fakultas}
                  onChange={(e) => handleFieldChange("fakultas", e.target.value)}
                  placeholder="Pilih atau ketik fakultas/unit"
                  className={inputCls}
                />
                <datalist id="pegawai-fakultas-options">
                  {FAKULTAS_OPTIONS.map((f) => (
                    <option key={f} value={f} />
                  ))}
                </datalist>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  Jurusan / Prodi / Penempatan
                </label>
                <input
                  type="text"
                  list="pegawai-unit-options"
                  value={form.unit_kerja}
                  onChange={(e) => handleFieldChange("unit_kerja", e.target.value)}
                  placeholder="Contoh: Informatika / Bagian Keuangan"
                  className={inputCls}
                />
                <datalist id="pegawai-unit-options">
                  {unitSuggestions.map((j) => (
                    <option key={j} value={j} />
                  ))}
                </datalist>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  Jabatan
                </label>
                <input
                  type="text"
                  value={form.jabatan}
                  onChange={(e) => handleFieldChange("jabatan", e.target.value)}
                  placeholder="Contoh: Lektor / Staf Administrasi"
                  className={inputCls}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  Golongan / Ruang
                </label>
                <input
                  type="text"
                  value={form.golongan}
                  onChange={(e) => handleFieldChange("golongan", e.target.value)}
                  placeholder="Contoh: III/c"
                  className={inputCls}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  Jenis Kelamin
                </label>
                <select
                  value={form.jenis_kelamin}
                  onChange={(e) => handleFieldChange("jenis_kelamin", e.target.value)}
                  className={inputCls}
                >
                  <option value="">-- Pilih --</option>
                  <option value="Laki-laki">Laki-laki</option>
                  <option value="Perempuan">Perempuan</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  NIK (Opsional · 16 Digit)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={16}
                  value={form.nik}
                  onChange={(e) => handleFieldChange("nik", e.target.value.replace(/\D/g, ""))}
                  placeholder="3278xxxxxxxxxxxx"
                  className={inputCls}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  Tempat Lahir
                </label>
                <input
                  type="text"
                  value={form.tempat_lahir}
                  onChange={(e) => handleFieldChange("tempat_lahir", e.target.value)}
                  placeholder="Contoh: Tasikmalaya"
                  className={inputCls}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  No. HP / WhatsApp
                </label>
                <input
                  type="text"
                  value={form.no_hp}
                  onChange={(e) => handleFieldChange("no_hp", e.target.value)}
                  placeholder="08xxxxxxxxxx"
                  className={inputCls}
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => handleFieldChange("email", e.target.value)}
                  placeholder="nama@unsil.ac.id"
                  className={inputCls}
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  Alamat Lengkap
                </label>
                <textarea
                  rows={2}
                  value={form.alamat_lengkap}
                  onChange={(e) => handleFieldChange("alamat_lengkap", e.target.value)}
                  placeholder="Alamat domisili pegawai (opsional)"
                  className={`${inputCls} resize-none`}
                />
              </div>
            </div>
          </div>

          {/* Bagian 2: Komponen Penghasilan */}
          <div className="border-t border-gray-100 pt-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-brand-700 mb-1">
              2. Komponen Penghasilan Bulanan (Rp)
            </h3>
            <p className="text-[11px] text-gray-500 mb-3">
              Nominal ini otomatis tampil sebagai referensi perhitungan zakat penghasilan (2,5%) saat pegawai mendaftar.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {INCOME_FIELDS.map((field) => (
                <div key={field.key}>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">
                    {field.label}
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-gray-400">
                      Rp
                    </span>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={formatInputNumber(form[field.key])}
                      onChange={(e) =>
                        handleFieldChange(field.key, e.target.value.replace(/\D/g, ""))
                      }
                      placeholder="0"
                      className={`${inputCls} pl-9`}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 rounded-xl bg-brand-50 border border-brand-100 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs text-brand-800">
                <Wallet size={15} className="text-brand-600 shrink-0" />
                <span>Total Penghasilan Terhitung:</span>
                <strong className="text-sm font-bold text-brand-900">
                  {formatRp(totalPenghasilan)}
                </strong>
              </div>
              <span className="text-xs text-brand-700">
                Estimasi Zakat 2,5%:{" "}
                <strong>{formatRp(Math.round(totalPenghasilan * 0.025))}</strong>/bln
              </span>
            </div>
          </div>

          {/* Footer Buttons */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-medium text-gray-600 hover:bg-gray-50 transition"
            >
              Batal
            </button>
            <Button type="submit" disabled={saving}>
              {saving ? "Menyimpan..." : isEdit ? "Simpan Perubahan" : "Simpan Data Pegawai"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

function PegawaiDetailModal({ pegawai, onClose, onEdit }) {
  if (!pegawai) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[88vh] flex flex-col z-10 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div>
            <h2 className="text-base font-bold text-gray-900">{pegawai.nama}</h2>
            <p className="text-xs text-gray-500 mt-0.5 font-mono">
              NIP: {pegawai.nip || "-"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition"
          >
            <X size={18} />
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-5 space-y-5 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <DetailItem label="Kategori" value={pegawai.kategori || "-"} />
            <DetailItem label="Status Kepegawaian" value={pegawai.status_kepegawaian || "-"} />
            <DetailItem label="Tanggal Lahir" value={formatTanggalId(pegawai.tanggal_lahir)} />
            <DetailItem label="Tempat Lahir" value={pegawai.tempat_lahir || "-"} />
            <DetailItem label="Jenis Kelamin" value={pegawai.jenis_kelamin || "-"} />
            <DetailItem label="NIK" value={pegawai.nik || "-"} mono />
            <DetailItem label="Fakultas / Unit Utama" value={pegawai.fakultas || "-"} />
            <DetailItem label="Jurusan / Penempatan" value={pegawai.unit_kerja || "-"} />
            <DetailItem label="Jabatan" value={pegawai.jabatan || "-"} />
            <DetailItem
              label="Golongan / Pangkat"
              value={[pegawai.golongan, pegawai.pangkat].filter(Boolean).join(" · ") || "-"}
            />
            <DetailItem label="No. HP / WhatsApp" value={pegawai.no_hp || "-"} />
            <DetailItem label="Email" value={pegawai.email || "-"} />
            <div className="sm:col-span-2">
              <DetailItem label="Alamat Lengkap" value={pegawai.alamat_lengkap || "-"} />
            </div>
          </div>

          <div className="border-t border-gray-100 pt-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-3">
              Rincian Komponen Penghasilan
            </h3>
            <div className="rounded-xl border border-gray-100 divide-y divide-gray-100">
              {INCOME_FIELDS.map((f) => (
                <div key={f.key} className="flex justify-between px-4 py-2.5">
                  <span className="text-gray-600">{f.label}</span>
                  <span className="font-mono font-medium text-gray-900">
                    {formatRp(pegawai[f.key])}
                  </span>
                </div>
              ))}
              <div className="flex justify-between px-4 py-3 bg-brand-50/70 font-bold">
                <span className="text-brand-900">Total Penghasilan</span>
                <span className="font-mono text-brand-700">
                  {formatRp(pegawai.total_penghasilan)}
                </span>
              </div>
              <div className="flex justify-between px-4 py-2.5 bg-gray-50 text-gray-600">
                <span>Estimasi Zakat Penghasilan (2,5%)</span>
                <span className="font-mono font-semibold text-brand-700">
                  {formatRp(Math.round((pegawai.total_penghasilan || 0) * 0.025))}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 px-6 py-3.5 border-t border-gray-100 bg-gray-50/60">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-gray-200 bg-white text-xs font-medium text-gray-600 hover:bg-gray-50 transition"
          >
            Tutup
          </button>
          <Button
            icon={Pencil}
            onClick={() => {
              onClose();
              onEdit(pegawai);
            }}
          >
            Edit Pegawai
          </Button>
        </div>
      </div>
    </div>
  );
}

function DetailItem({ label, value, mono = false }) {
  return (
    <div className="rounded-lg bg-gray-50/80 border border-gray-100 px-3 py-2">
      <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">
        {label}
      </p>
      <p className={`text-xs text-gray-800 mt-0.5 break-words ${mono ? "font-mono" : "font-medium"}`}>
        {value}
      </p>
    </div>
  );
}

function ImportExcelModal({ isOpen, onClose, onImported }) {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [downloadingTemplate, setDownloadingTemplate] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (isOpen) {
      setFile(null);
      setError("");
      setResult(null);
    }
  }, [isOpen]);

  const handleDownloadTemplate = async () => {
    setDownloadingTemplate(true);
    setError("");
    try {
      await downloadPegawaiTemplate();
    } catch (err) {
      setError(err?.message || "Gagal mengunduh template Excel.");
    } finally {
      setDownloadingTemplate(false);
    }
  };

  const handleImport = async (e) => {
    e.preventDefault();
    if (!file) {
      setError("Pilih file Excel (.xlsx atau .xls) terlebih dahulu.");
      return;
    }
    setUploading(true);
    setError("");
    setResult(null);
    try {
      const res = await importPegawaiExcel(file);
      setResult(res);
      onImported(res?.message || "Impor data pegawai berhasil.");
    } catch (err) {
      setError(err?.message || "Gagal mengimpor file Excel.");
    } finally {
      setUploading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 z-10">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <FileSpreadsheet size={18} />
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900">Impor Excel Data Pegawai</h2>
              <p className="text-xs text-gray-500">
                Tambah atau perbarui massal data dosen &amp; tendik (upsert berdasarkan NIP).
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          >
            <X size={18} />
          </button>
        </div>

        <div className="mb-4 rounded-xl border border-blue-100 bg-blue-50/70 p-3.5 text-xs text-blue-800 space-y-2">
          <p>
            Mendukung file <strong>pegawai.xlsx</strong> (sheet <code>GABUNGAN</code>) maupun file berdasarkan template standar berikut.
          </p>
          <button
            type="button"
            onClick={handleDownloadTemplate}
            disabled={downloadingTemplate}
            className="inline-flex items-center gap-1.5 font-semibold text-blue-700 hover:text-blue-900 underline cursor-pointer disabled:opacity-50"
          >
            <Download size={13} />
            {downloadingTemplate ? "Mengunduh template..." : "Unduh Template Excel (.xlsx)"}
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-xs text-red-700">
            <AlertCircle size={15} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {result && (
          <div className="mb-4 p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 space-y-1">
            <div className="flex items-center gap-2 font-semibold">
              <CheckCircle2 size={15} className="text-emerald-600 shrink-0" />
              <span>{result.message}</span>
            </div>
            {result.summary && (
              <p className="text-[11px] text-emerald-700 pl-5">
                Baru: {result.summary.created} · Diperbarui: {result.summary.updated} · Dilewati: {result.summary.skipped}
              </p>
            )}
          </div>
        )}

        <form onSubmit={handleImport} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">
              Pilih File Excel (.xlsx / .xls, maks. 10 MB)
            </label>
            <input
              type="file"
              accept=".xlsx,.xls"
              onChange={(e) => {
                setFile(e.target.files?.[0] || null);
                setError("");
              }}
              className="block w-full text-xs text-gray-600 file:mr-3 file:py-2 file:px-3.5 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-brand-50 file:text-brand-700 hover:file:bg-brand-100 border border-gray-200 rounded-xl p-1.5"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-medium text-gray-600 hover:bg-gray-50 transition"
            >
              Tutup
            </button>
            <Button type="submit" icon={Upload} disabled={uploading || !file}>
              {uploading ? "Mengimpor..." : "Mulai Impor"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function PegawaiAdmin() {
  const toast = useToast();
  const [data, setData] = useState([]);
  const [meta, setMeta] = useState({
    current_page: 1,
    last_page: 1,
    per_page: 15,
    total: 0,
    total_pegawai: 0,
    total_dosen: 0,
    total_tendik: 0,
    total_terdaftar_muzakki: 0,
  });
  const [fakultasList, setFakultasList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [search, setSearch] = useState("");
  const [kategori, setKategori] = useState("");
  const [fakultas, setFakultas] = useState("");
  const [page, setPage] = useState(1);

  const [showFormModal, setShowFormModal] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [detailTarget, setDetailTarget] = useState(null);
  const [showImportModal, setShowImportModal] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const fetchData = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const res = await getPegawai({ search, kategori, fakultas, page, per_page: 15 });
      setData(res.data || []);
      if (res.meta) setMeta(res.meta);
      if (Array.isArray(res.filters?.fakultas_list)) {
        setFakultasList(res.filters.fakultas_list);
      }
    } catch (err) {
      setData([]);
      setLoadError(err?.message || "Gagal memuat data awal pegawai.");
    } finally {
      setLoading(false);
    }
  }, [search, kategori, fakultas, page]);

  useEffect(() => {
    const t = setTimeout(fetchData, search ? 350 : 0);
    return () => clearTimeout(t);
  }, [fetchData, search]);

  const handleSaved = (msg) => {
    toast.success(msg);
    fetchData();
  };

  const handleDelete = async () => {
    if (!deleteTarget?.id) return;
    setDeleting(true);
    setDeleteError("");
    try {
      const name = deleteTarget.nama;
      await deletePegawai(deleteTarget.id);
      toast.success(`Data pegawai "${name}" berhasil dihapus.`);
      setDeleteTarget(null);
      fetchData();
    } catch (err) {
      setDeleteError(err?.message || "Gagal menghapus data pegawai.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Briefcase}
          label="Total Data Pegawai"
          value={meta.total_pegawai}
          color="brand"
          loading={loading}
        />
        <StatCard
          icon={GraduationCap}
          label="Dosen"
          value={meta.total_dosen}
          color="blue"
          loading={loading}
        />
        <StatCard
          icon={Users}
          label="Tenaga Kependidikan"
          value={meta.total_tendik}
          color="amber"
          loading={loading}
        />
        <StatCard
          icon={UserCheck}
          label="Sudah Terdaftar Muzakki"
          value={meta.total_terdaftar_muzakki}
          color="emerald"
          loading={loading}
        />
      </div>

      {/* Info Banner */}
      <div className="rounded-xl border border-brand-100 bg-brand-50/60 px-4 py-3 flex items-start gap-3 text-xs text-brand-900">
        <Info size={16} className="text-brand-600 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          Data pegawai di halaman ini menjadi referensi pencarian otomatis (berdasarkan <strong>NIP</strong> &amp; <strong>Tanggal Lahir</strong>) saat Dosen/Staf mendaftar muzakki. Tambahkan data baru di sini jika ada pegawai yang belum ditemukan saat pencarian.
        </p>
      </div>

      {loadError && <ErrorBanner message={loadError} onRetry={fetchData} />}

      {/* Toolbar */}
      <div className="flex flex-col lg:flex-row gap-3 lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <SearchInput
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Cari nama, NIP, unit, jabatan..."
          />
          <select
            value={kategori}
            onChange={(e) => {
              setKategori(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 text-xs border border-gray-200 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/30"
          >
            <option value="">Semua Kategori</option>
            <option value="Dosen">Dosen</option>
            <option value="Tendik">Tendik</option>
          </select>
          <select
            value={fakultas}
            onChange={(e) => {
              setFakultas(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 text-xs border border-gray-200 bg-white rounded-xl max-w-[230px] focus:outline-none focus:ring-2 focus:ring-brand-500/30"
          >
            <option value="">Semua Fakultas / Unit</option>
            {fakultasList.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            icon={Upload}
            onClick={() => setShowImportModal(true)}
          >
            Impor Excel
          </Button>
          <Button
            icon={Plus}
            onClick={() => {
              setEditTarget(null);
              setShowFormModal(true);
            }}
          >
            Tambah Pegawai
          </Button>
        </div>
      </div>

      {/* Table */}
      <Card className="!p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100 text-left">
                <th className="px-4 py-3 font-semibold text-gray-500 uppercase tracking-wide">
                  Pegawai &amp; NIP
                </th>
                <th className="px-4 py-3 font-semibold text-gray-500 uppercase tracking-wide">
                  Kategori &amp; Unit
                </th>
                <th className="px-4 py-3 font-semibold text-gray-500 uppercase tracking-wide">
                  Tgl Lahir &amp; Kontak
                </th>
                <th className="px-4 py-3 font-semibold text-gray-500 uppercase tracking-wide text-right">
                  Total Penghasilan
                </th>
                <th className="px-4 py-3 font-semibold text-gray-500 uppercase tracking-wide text-right">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="text-center py-12 text-gray-400">
                    Memuat data pegawai...
                  </td>
                </tr>
              ) : loadError ? (
                <tr>
                  <td colSpan={5} className="text-center py-10 text-gray-500">
                    Data pegawai tidak dapat dimuat. Klik <strong>Coba Lagi</strong> di atas.
                  </td>
                </tr>
              ) : data.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-12 text-gray-400">
                    Belum ada data pegawai yang cocok. Klik <strong>Tambah Pegawai</strong> atau <strong>Impor Excel</strong> untuk menambahkan data awal.
                  </td>
                </tr>
              ) : (
                data.map((p) => (
                  <tr
                    key={p.id}
                    className="border-b border-gray-50 hover:bg-gray-50/50 transition"
                  >
                    <td className="px-4 py-3">
                      <p className="font-semibold text-gray-900">
                        <HighlightText text={p.nama} query={search} />
                      </p>
                      <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-[11px] text-gray-500">
                          <HighlightText text={p.nip || "Tanpa NIP"} query={search} />
                        </span>
                        {p.status_kepegawaian && (
                          <span className="px-1.5 py-0.5 rounded bg-gray-100 text-gray-600 text-[10px] font-medium">
                            {p.status_kepegawaian}
                          </span>
                        )}
                        {p.sudah_muzakki && (
                          <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-semibold">
                            Sudah Muzakki
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          (p.kategori || "").toLowerCase().includes("dosen")
                            ? "bg-blue-50 text-blue-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {p.kategori || "-"}
                      </span>
                      <p className="text-gray-800 font-medium mt-1 truncate max-w-[230px]" title={p.fakultas || ""}>
                        {p.fakultas || "-"}
                      </p>
                      <p className="text-[11px] text-gray-500 truncate max-w-[230px]" title={p.unit_kerja || ""}>
                        {[p.unit_kerja, p.jabatan].filter(Boolean).join(" · ") || "-"}
                      </p>
                    </td>

                    <td className="px-4 py-3">
                      <p className="text-gray-800 font-medium">
                        {formatTanggalId(p.tanggal_lahir)}
                      </p>
                      <p className="text-[11px] text-gray-500 mt-0.5">
                        {p.no_hp || p.email || "-"}
                      </p>
                    </td>

                    <td className="px-4 py-3 text-right">
                      <p className="font-mono font-bold text-gray-900">
                        {formatRp(p.total_penghasilan)}
                      </p>
                      <p className="text-[10px] text-brand-700 mt-0.5">
                        Zakat 2,5%: {formatRp(Math.round((p.total_penghasilan || 0) * 0.025))}
                      </p>
                    </td>

                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => setDetailTarget(p)}
                          className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-800 transition"
                          title="Lihat Detail"
                        >
                          <Eye size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditTarget(p);
                            setShowFormModal(true);
                          }}
                          className="p-1.5 rounded-lg text-gray-500 hover:bg-blue-50 hover:text-blue-600 transition"
                          title="Edit"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setDeleteError("");
                            setDeleteTarget(p);
                          }}
                          className="p-1.5 rounded-lg text-gray-500 hover:bg-red-50 hover:text-red-600 transition"
                          title="Hapus"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          page={meta.current_page}
          lastPage={meta.last_page}
          total={meta.total}
          onPageChange={setPage}
          label="pegawai"
        />
      </Card>

      <PegawaiFormModal
        isOpen={showFormModal}
        onClose={() => setShowFormModal(false)}
        onSaved={handleSaved}
        editData={editTarget}
      />

      <PegawaiDetailModal
        pegawai={detailTarget}
        onClose={() => setDetailTarget(null)}
        onEdit={(p) => {
          setEditTarget(p);
          setShowFormModal(true);
        }}
      />

      <ImportExcelModal
        isOpen={showImportModal}
        onClose={() => setShowImportModal(false)}
        onImported={(msg) => {
          toast.success(msg);
          fetchData();
        }}
      />

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => {
          if (deleting) return;
          setDeleteTarget(null);
          setDeleteError("");
        }}
        onConfirm={handleDelete}
        title="Hapus Data Pegawai?"
        message={
          deleteTarget
            ? `Data awal pegawai "${deleteTarget.nama}" (NIP: ${deleteTarget.nip || "-"}) akan dihapus dari tabel kepegawaian. Data muzakki yang sudah terdaftar tidak akan terpengaruh.`
            : ""
        }
        confirmText={deleting ? "Menghapus..." : "Ya, Hapus"}
        cancelText="Batal"
        variant="danger"
        loading={deleting}
        errorMessage={deleteError}
      />
    </div>
  );
}
