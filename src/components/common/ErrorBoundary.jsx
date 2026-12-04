import { Component } from "react";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";
import { buildAppPath } from "../../utils/storage";

function isChunkLoadError(error) {
  const msg = String(error?.message || "");
  return (
    error?.name === "ChunkLoadError" ||
    /Failed to fetch dynamically imported module|Importing a module script failed|Loading chunk/i.test(
      msg
    )
  );
}

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("[ErrorBoundary] Runtime error:", error, errorInfo);
  }

  handleReload = () => {
    window.location.reload();
  };

  handleGoHome = () => {
    window.location.assign(buildAppPath("/"));
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const chunkError = isChunkLoadError(this.state.error);

    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white border border-gray-200 rounded-2xl shadow-lg max-w-md w-full p-6 sm:p-8 text-center">
          <div className="w-14 h-14 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-4">
            <AlertTriangle size={28} />
          </div>
          <h1 className="text-lg sm:text-xl font-bold text-gray-900 mb-2">
            {chunkError
              ? "Halaman Perlu Dimuat Ulang"
              : "Terjadi Kesalahan Tampilan"}
          </h1>
          <p className="text-sm text-gray-600 leading-relaxed mb-6">
            {chunkError
              ? "Versi aplikasi mungkin telah diperbarui atau koneksi internet sempat terputus. Silakan muat ulang halaman untuk melanjutkan."
              : "Maaf, terjadi kendala tak terduga saat menampilkan halaman ini. Data Anda tetap aman — silakan muat ulang halaman atau kembali ke beranda."}
          </p>
          <div className="flex flex-col sm:flex-row gap-2.5 justify-center">
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold transition cursor-pointer"
            >
              <RefreshCw size={16} />
              Muat Ulang Halaman
            </button>
            <button
              type="button"
              onClick={this.handleGoHome}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-semibold transition cursor-pointer"
            >
              <Home size={16} />
              Kembali ke Beranda
            </button>
          </div>
        </div>
      </div>
    );
  }
}
