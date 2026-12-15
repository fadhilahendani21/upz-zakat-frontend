import { useState, useEffect } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { ShieldCheck, Loader2, ArrowLeft, AlertCircle } from "lucide-react";
import Button from "../components/common/Button";
import Card from "../components/common/Card";
import FloatingLeaves from "../components/common/FloatingLeaves";
import { login, getToken, getUser } from "../services/authService";
import { getFriendlyErrorMessage } from "../services/apiClient";
import { useSettings } from "../services/settingService";
import { clearStaffSession, setStoredJson, safeSetStorageItem } from "../utils/storage";
import { isStaffRole } from "../utils/roles";

export default function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const settings = useSettings();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const isExpired = searchParams.get("expired") === "1";

  useEffect(() => {
    const token = getToken();
    const user = getUser();
    if (token && user && isStaffRole(user.role)) {
      navigate("/dashboard", { replace: true });
    } else if (token || user) {
      // Bersihkan sesi rusak/tidak valid agar tidak terjadi redirect loop
      clearStaffSession();
    }
  }, [navigate]);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await login(email.trim(), password);
      safeSetStorageItem("token", res.token);
      setStoredJson("user", res.user);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(
        getFriendlyErrorMessage(
          err,
          "Login gagal. Periksa email dan password Anda."
        )
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-linear-to-b from-white via-brand-50 to-brand-200 flex items-center justify-center px-6 relative overflow-hidden">
      <FloatingLeaves />

      <Link
        to="/"
        className="fixed top-6 left-6 flex items-center gap-2 px-4 py-2 bg-white/80 backdrop-blur-sm text-gray-700 rounded-lg hover:bg-white hover:shadow-md transition-all duration-200 border border-gray-200 z-50"
      >
        <ArrowLeft size={18} />
        <span className="text-sm font-medium">Kembali ke Beranda</span>
      </Link>

      <Card
        className="w-full max-w-sm relative z-10 bg-white/75 backdrop-blur-md"
        style={{ animation: "fadeInUp 0.6s ease-out" }}
      >
        <div className="w-12 h-12 mx-auto rounded-full bg-brand-50 text-brand-600 flex items-center justify-center mb-4">
          <ShieldCheck size={22} />
        </div>

        <h1 className="text-xl font-bold text-gray-900 mb-1 text-center">
          Masuk Admin {settings?.profil?.namaSingkat || "UPZ"}
        </h1>
        <p className="text-sm text-gray-500 mb-6 text-center">
          {settings?.profil?.namaLembaga || "UPZ Zakat Universitas Siliwangi"}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isExpired && !error && (
            <div className="bg-amber-50 text-amber-800 text-xs sm:text-sm p-3 rounded-lg border border-amber-200 flex items-start gap-2">
              <AlertCircle size={16} className="shrink-0 mt-0.5 text-amber-600" />
              <span>
                Sesi Anda telah berakhir. Silakan masuk kembali untuk melanjutkan.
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
              Email
            </label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError("");
              }}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white/80 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-400"
              placeholder="Masukkan email"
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
      </Card>
    </div>
  );
}
