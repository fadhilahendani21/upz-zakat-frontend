import { useState, useEffect, useCallback } from "react";
import {
  Mail,
  Phone,
  Briefcase,
  MapPin,
  Edit2,
  Save,
  X,
  UserRound,
  ShieldCheck,
  CreditCard,
} from "lucide-react";
import {
  getMuzakkiProfile,
  getMuzakkiDashboard,
  updateMuzakkiProfile,
} from "../../services/muzakkiPortalService";
import { getFriendlyErrorMessage } from "../../services/apiClient";
import { getStoredJson } from "../../utils/storage";
import { useToast } from "../../contexts/ToastContext";
import ErrorBanner from "../../components/common/ErrorBanner";

export default function ProfilSaya() {
  const toast = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });
  const [stats, setStats] = useState({ registeredSince: "-", paymentCount: 0 });

  const [user, setUser] = useState(() => getStoredJson("muzakki_user", {}) || {});

  const [formData, setFormData] = useState({
    name: user.name || "",
    email: user.email || "",
    phone: user.phone || "",
    nip: user.nip || "",
    nik: user.nik || "",
    faculty: user.faculty || "",
    study_program: user.study_program || "",
  });

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const [profRes, dashRes] = await Promise.all([
        getMuzakkiProfile(),
        getMuzakkiDashboard().catch(() => null),
      ]);

      const freshUser =
        profRes?.mappedUser || getStoredJson("muzakki_user", {}) || {};
      setUser(freshUser);
      setFormData({
        name: freshUser.name || "",
        email: freshUser.email || "",
        phone: freshUser.phone || "",
        nip: freshUser.nip || "",
        nik: freshUser.nik || "",
        faculty: freshUser.faculty || "",
        study_program: freshUser.study_program || "",
      });

      const createdAt = profRes?.muzakki?.created_at || freshUser.created_at;
      const regText = createdAt
        ? new Date(createdAt).toLocaleDateString("id-ID", {
            month: "short",
            year: "numeric",
          })
        : "-";
      const payCount = dashRes?.data?.stats?.jumlah_pembayaran ?? 0;
      setStats({ registeredSince: regText, paymentCount: payCount });
    } catch (err) {
      setLoadError(
        getFriendlyErrorMessage(err, "Gagal memuat data profil muzakki.")
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleSave = async () => {
    setFeedback({ type: "", message: "" });

    if (!formData.name.trim()) {
      setFeedback({ type: "error", message: "Nama lengkap wajib diisi." });
      return;
    }
    if (
      !formData.email.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())
    ) {
      setFeedback({
        type: "error",
        message: "Alamat email wajib diisi dengan format yang valid.",
      });
      return;
    }

    const cleanNik = formData.nik.replace(/\D/g, "");
    if (cleanNik && cleanNik.length !== 16) {
      setFeedback({
        type: "error",
        message: "NIK harus terdiri dari 16 digit angka.",
      });
      return;
    }

    setSaving(true);
    try {
      const res = await updateMuzakkiProfile({
        name: formData.name.trim(),
        email: formData.email.trim(),
        no_hp: formData.phone.trim(),
        nik: cleanNik || null,
      });
      const updatedUser = res.mappedUser || {
        ...user,
        ...formData,
        nik: cleanNik,
      };
      setUser(updatedUser);
      setFormData({
        name: updatedUser.name || "",
        email: updatedUser.email || "",
        phone: updatedUser.phone || "",
        nip: updatedUser.nip || "",
        nik: updatedUser.nik || "",
        faculty: updatedUser.faculty || "",
        study_program: updatedUser.study_program || "",
      });
      setIsEditing(false);
      const msg = res.message || "Profil berhasil diperbarui.";
      setFeedback({ type: "success", message: msg });
      toast.success(msg);
    } catch (err) {
      const msg = getFriendlyErrorMessage(err, "Gagal memperbarui profil.");
      setFeedback({ type: "error", message: msg });
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      name: user.name || "",
      email: user.email || "",
      phone: user.phone || "",
      nip: user.nip || "",
      nik: user.nik || "",
      faculty: user.faculty || "",
      study_program: user.study_program || "",
    });
    setFeedback({ type: "", message: "" });
    setIsEditing(false);
  };

  const initial = user.name?.charAt(0)?.toUpperCase() || "M";

  return (
    <div className="p-4 sm:p-6 space-y-5">
      {loadError && (
        <ErrorBanner
          title="Gagal Memuat Profil Terbaru"
          message={loadError}
          onRetry={loadProfile}
          retrying={loading}
        />
      )}

      {feedback.message && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={`rounded-xl border px-4 py-3 text-sm ${
            feedback.type === "error"
              ? "border-red-200 bg-red-50 text-red-700"
              : "border-emerald-200 bg-emerald-50 text-emerald-700"
          }`}
        >
          {feedback.message}
        </div>
      )}

      {/* PROFILE CARD */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
        <div className="p-4 sm:p-5 border-b border-gray-200">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center text-white text-2xl sm:text-3xl font-bold shrink-0">
              {initial}
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-xs text-gray-500 mb-1">
                Profil Muzakki {loading && "· Menyinkronkan..."}
              </p>

              <h2 className="text-lg sm:text-xl font-bold text-gray-900 truncate">
                {user.name || "Nama Muzakki"}
              </h2>

              <p className="text-sm text-gray-500 mt-1">
                {user.study_program && user.study_program !== "-"
                  ? user.study_program
                  : user.faculty || "Muzakki UPZ UNSIL"}
              </p>
            </div>

            {!isEditing ? (
              <button
                type="button"
                disabled={loading}
                onClick={() => {
                  setFeedback({ type: "", message: "" });
                  setIsEditing(true);
                }}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700 disabled:opacity-60 transition"
              >
                <Edit2 size={16} />
                Edit Profil
              </button>
            ) : (
              <div className="flex gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleCancel}
                  className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 disabled:opacity-60 transition"
                >
                  <X size={16} />
                  Batal
                </button>

                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving}
                  className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700 disabled:opacity-60 transition"
                >
                  <Save size={16} />
                  {saving ? "Menyimpan..." : "Simpan"}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* INFORMATION */}
        <div className="p-4 sm:p-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Nama */}
            <div className="md:col-span-2">
              <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1.5">
                Nama Lengkap
              </label>

              {isEditing ? (
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => {
                    setFormData({ ...formData, name: e.target.value });
                    if (feedback.message) setFeedback({ type: "", message: "" });
                  }}
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                />
              ) : (
                <div className="flex items-center gap-2 min-h-[40px]">
                  <UserRound size={16} className="text-gray-400 shrink-0" />
                  <p className="text-sm text-gray-900">{user.name || "-"}</p>
                </div>
              )}
            </div>

            {/* NIP */}
            <div>
              <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1.5">
                NIP
              </label>
              <div className="flex items-center min-h-[40px]">
                <p className="text-sm text-gray-900">{user.nip || "-"}</p>
              </div>
            </div>

            {/* NIK */}
            <div>
              <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1.5">
                NIK{" "}
                <span className="font-normal text-gray-400">(Opsional · 16 Digit)</span>
              </label>

              {isEditing ? (
                <div>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={16}
                    value={formData.nik}
                    placeholder="Masukkan 16 digit NIK"
                    onChange={(e) => {
                      setFormData({
                        ...formData,
                        nik: e.target.value.replace(/\D/g, ""),
                      });
                      if (feedback.message) setFeedback({ type: "", message: "" });
                    }}
                    className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  />
                  <p className="mt-1 text-[11px] text-gray-400">
                    {formData.nik.length > 0
                      ? `${formData.nik.length}/16 digit`
                      : "Kosongkan jika belum ingin mengisi NIK"}
                  </p>
                </div>
              ) : (
                <div className="flex items-center gap-2 min-h-[40px]">
                  <CreditCard size={16} className="text-gray-400 shrink-0" />
                  {user.nik ? (
                    <p className="text-sm text-gray-900">{user.nik}</p>
                  ) : (
                    <p className="text-sm text-gray-400 italic">
                      Belum diisi — klik Edit Profil untuk melengkapi
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1.5">
                Email
              </label>

              {isEditing ? (
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => {
                    setFormData({ ...formData, email: e.target.value });
                    if (feedback.message) setFeedback({ type: "", message: "" });
                  }}
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                />
              ) : (
                <div className="flex items-center gap-2 min-h-[40px]">
                  <Mail size={16} className="text-gray-400 shrink-0" />
                  <p className="text-sm text-gray-900 break-all">
                    {user.email || "-"}
                  </p>
                </div>
              )}
            </div>

            {/* Phone */}
            <div>
              <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1.5">
                No. Handphone
              </label>

              {isEditing ? (
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => {
                    setFormData({ ...formData, phone: e.target.value });
                    if (feedback.message) setFeedback({ type: "", message: "" });
                  }}
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                />
              ) : (
                <div className="flex items-center gap-2 min-h-[40px]">
                  <Phone size={16} className="text-gray-400 shrink-0" />
                  <p className="text-sm text-gray-900">{user.phone || "-"}</p>
                </div>
              )}
            </div>

            {/* Fakultas */}
            <div>
              <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1.5">
                Fakultas / Unit
              </label>
              <div className="flex items-center gap-2 min-h-[40px]">
                <Briefcase size={16} className="text-gray-400 shrink-0" />
                <p className="text-sm text-gray-900">{user.faculty || "-"}</p>
              </div>
            </div>

            {/* Program Studi */}
            <div>
              <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1.5">
                Program Studi / Sub-unit
              </label>
              <div className="flex items-center gap-2 min-h-[40px]">
                <MapPin size={16} className="text-gray-400 shrink-0" />
                <p className="text-sm text-gray-900">
                  {user.study_program || "-"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* STATUS MUZAKKI */}
      <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl border border-emerald-200 p-4 sm:p-5">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center">
            <ShieldCheck size={17} className="text-emerald-600" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-semibold text-gray-900">
              Status Muzakki
            </h3>
            <p className="text-xs text-gray-500">Informasi status akun Anda</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="bg-white rounded-lg border border-gray-100 p-3.5">
            <p className="text-xs text-gray-500">Status Akun</p>
            <div className="flex items-center gap-2 mt-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <p className="text-base font-bold text-emerald-600">Aktif</p>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-100 p-3.5">
            <p className="text-xs text-gray-500">Terdaftar Sejak</p>
            <p className="text-base font-bold text-gray-900 mt-1.5">
              {loading ? "..." : stats.registeredSince}
            </p>
          </div>

          <div className="bg-white rounded-lg border border-gray-100 p-3.5">
            <p className="text-xs text-gray-500">Total Pembayaran</p>
            <p className="text-base font-bold text-gray-900 mt-1.5">
              {loading ? "..." : `${stats.paymentCount} kali`}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
