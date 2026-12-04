import { useState, useEffect } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { ShieldCheck, Loader2, ArrowLeft, AlertCircle } from "lucide-react";
import Button from "../components/common/Button";
import Card from "../components/common/Card";
import FloatingLeaves from "../components/common/FloatingLeaves";
import {
  loginMuzakki,
  setFirstLoginPassword,
  mapMuzakkiUserForStorage,
} from "../services/muzakkiPortalService";
import { getFriendlyErrorMessage } from "../services/apiClient";
import {
  getStoredJson,
  safeGetStorageItem,
  safeRemoveStorageItem,
  safeSetStorageItem,
  setStoredJson,
} from "../utils/storage";

export default function MuzakkiLoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const isExpired = searchParams.get("expired") === "1";

  const [showFirstLoginModal, setShowFirstLoginModal] = useState(false);
  const [firstLoginToken, setFirstLoginToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [settingPassword, setSettingPassword] = useState(false);

  useEffect(() => {
    const token = safeGetStorageItem("muzakki_token");
    const pendingFirst = safeGetStorageItem("muzakki_pending_first_login") === "1";
    if (token && !pendingFirst) {
      navigate("/muzakki/dashboard", { replace: true });
    }
  }, [navigate]);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const result = await loginMuzakki(email.trim(), password);
      const userData = mapMuzakkiUserForStorage(result.user, result.muzakki);

      if (result.user?.is_first_login) {
        setStoredJson("muzakki_temp_user", userData);
        safeSetStorageItem("muzakki_pending_first_login", "1");
        setFirstLoginToken(result.token);
        setShowFirstLoginModal(true);
        return;
      }

      safeRemoveStorageItem("muzakki_pending_first_login");
      safeSetStorageItem("muzakki_token", result.token);
      setStoredJson("muzakki_user", userData);
      navigate("/muzakki/dashboard", { replace: true });
    } catch (err) {
      setError(
        getFriendlyErrorMessage(
          err,
          "Email / Nomor HP atau password salah."
        )
      );
    } finally {
      setLoading(false);
    }
  }

  const handleSetPassword = async (e) => {
    e?.preventDefault?.();
    if (settingPassword) return;
    setPasswordError("");
    if (newPassword.length < 6) {
      setPasswordError("Password baru minimal 6 karakter.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("Password baru dan konfirmasi tidak cocok.");
      return;
    }

    setSettingPassword(true);
    try {
      await setFirstLoginPassword({
        new_password: newPassword,
        new_password_confirmation: confirmPassword,
        token: firstLoginToken,
      });

      const tempUser = getStoredJson("muzakki_temp_user", {});
      safeSetStorageItem("muzakki_token", firstLoginToken);
      setStoredJson("muzakki_user", tempUser);
      safeRemoveStorageItem("muzakki_temp_user");
      safeRemoveStorageItem("muzakki_pending_first_login");
      setShowFirstLoginModal(false);
      navigate("/muzakki/dashboard", { replace: true });
    } catch (err) {
      setPasswordError(
        getFriendlyErrorMessage(err, "Gagal mengatur password baru.")
      );
    } finally {
      setSettingPassword(false);
    }
  };

  const handleSkipFirstLogin = () => {
    if (settingPassword) return;
    const tempUser = getStoredJson("muzakki_temp_user", {});
    safeSetStorageItem("muzakki_token", firstLoginToken);
    setStoredJson("muzakki_user", tempUser);
    safeRemoveStorageItem("muzakki_temp_user");
    safeRemoveStorageItem("muzakki_pending_first_login");
    setShowFirstLoginModal(false);
    navigate("/muzakki/dashboard", { replace: true });
  };

  return (
    <>
      <div className="min-h-screen bg-linear-to-b from-white via-brand-50 to-brand-200 flex items-center justify-center px-6 relative overflow-hidden">
        <FloatingLeaves />

        <Link
          to="/"
          className="fixed top-6 left-6 flex items-center gap-2 px-4 py-2 bg-white/80 backdrop-blur-sm text-gray-700 rounded-lg hover:bg-white hover:shadow-md transition-all duration-200 border border-gray-200 z-50"
        >
          <ArrowLeft size={18} />
          <span className="text-sm font-medium">Kembali ke Beranda</span>
        </Link>

        <Card className="w-full max-w-sm relative z-10 bg-white/75 backdrop-blur-md">
          <div className="w-12 h-12 mx-auto rounded-full bg-brand-50 text-brand-600 flex items-center justify-center mb-4">
            <ShieldCheck size={22} />
          </div>
          <h1 className="text-xl font-bold text-gray-900 mb-1 text-center">
            Masuk sebagai Muzakki
          </h1>
          <p className="text-sm text-gray-500 mb-6 text-center">
            Akses dashboard zakat Anda
          </p>
          <form onSubmit={handleSubmit} className="space-y-4">
            {isExpired && !error && (
              <div className="bg-amber-50 text-amber-800 text-xs sm:text-sm p-3 rounded-lg border border-amber-200 flex items-start gap-2">
                <AlertCircle size={16} className="shrink-0 mt-0.5 text-amber-600" />
                <span>
                  Sesi login Anda telah berakhir. Silakan masuk kembali.
                </span>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="bg-red-50 text-red-700 text-sm p-3 rounded-lg border border-red-200 flex items-start gap-2"
              >
                <AlertCircle size={16} className="shrink-0 mt-0.5 text-red-600" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email / Nomor HP
              </label>
              <input
                type="text"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError("");
                }}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white/80 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-400"
                placeholder="Masukkan email atau nomor HP"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Password
              </label>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError("");
                }}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white/80 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-400"
                placeholder="Masukkan password"
              />
            </div>

            <Button
              type="submit"
              className="w-full transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2"
              disabled={loading}
            >
              {loading && <Loader2 size={16} className="animate-spin" />}
              {loading ? "Memproses..." : "Masuk"}
            </Button>
          </form>

          <p className="mt-4 text-center text-xs text-gray-500">
            Belum punya akun?{" "}
            <Link to="/daftar-muzakki" className="text-brand-600 hover:underline font-medium">
              Daftar sebagai Muzakki
            </Link>
          </p>
        </Card>
      </div>

      {/* First Login Modal - Set Password */}
      {showFirstLoginModal && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm">
          <form
            onSubmit={handleSetPassword}
            className="max-w-md w-full bg-white rounded-2xl p-6 shadow-2xl"
          >
            <h3 className="text-lg font-bold text-gray-900 text-center">
              Buat Password Baru
            </h3>
            <p className="text-sm text-gray-600 text-center mt-1">
              Ini adalah login pertama Anda. Silakan buat password baru untuk keamanan akun Anda.
            </p>
            {passwordError && (
              <div
                role="alert"
                className="mt-3 p-2.5 bg-red-50 text-red-700 text-sm rounded-lg border border-red-200 flex items-start gap-2"
              >
                <AlertCircle size={15} className="shrink-0 mt-0.5 text-red-600" />
                <span>{passwordError}</span>
              </div>
            )}
            <div className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Password Baru
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value);
                    if (passwordError) setPasswordError("");
                  }}
                  disabled={settingPassword}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  placeholder="Minimal 6 karakter"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Konfirmasi Password
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (passwordError) setPasswordError("");
                  }}
                  disabled={settingPassword}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  placeholder="Ulangi password"
                />
              </div>
            </div>
            <div className="mt-5 flex gap-3">
              <button
                type="button"
                disabled={settingPassword}
                onClick={handleSkipFirstLogin}
                className="flex-1 py-2.5 rounded-xl border border-gray-300 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50 transition"
              >
                Nanti Saja
              </button>
              <button
                type="submit"
                disabled={settingPassword}
                className="flex-1 py-2.5 rounded-xl bg-[#08734f] text-sm font-semibold text-white hover:bg-[#065d40] disabled:opacity-50 transition flex items-center justify-center gap-1.5"
              >
                {settingPassword && <Loader2 size={15} className="animate-spin" />}
                {settingPassword ? "Menyimpan..." : "Buat Password"}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
