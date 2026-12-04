import { AlertCircle, RefreshCw } from "lucide-react";

/**
 * Komponen tampilan error standar dengan tombol "Coba Lagi".
 * variant: "banner" (horizontal ringkas) | "card" (centered untuk halaman/section kosong akibat error)
 */
export default function ErrorBanner({
  title = "Gagal Memuat Data",
  message = "Terjadi kendala saat mengambil data dari server. Silakan coba lagi.",
  onRetry,
  retrying = false,
  variant = "banner",
  className = "",
}) {
  if (variant === "card") {
    return (
      <div
        role="alert"
        className={`bg-white border border-red-200 rounded-2xl p-6 sm:p-8 text-center shadow-sm ${className}`}
      >
        <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-3">
          <AlertCircle size={24} />
        </div>
        <h3 className="text-base font-bold text-gray-900 mb-1">{title}</h3>
        <p className="text-sm text-gray-600 max-w-md mx-auto leading-relaxed mb-4">
          {message}
        </p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            disabled={retrying}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold transition disabled:opacity-60 cursor-pointer"
          >
            <RefreshCw size={15} className={retrying ? "animate-spin" : ""} />
            {retrying ? "Memuat ulang..." : "Coba Lagi"}
          </button>
        )}
      </div>
    );
  }

  return (
    <div
      role="alert"
      className={`bg-red-50 border border-red-200 rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-red-800 ${className}`}
    >
      <div className="flex items-start gap-2.5 min-w-0">
        <AlertCircle size={18} className="text-red-600 shrink-0 mt-0.5" />
        <div className="min-w-0">
          {title && <p className="text-sm font-semibold leading-snug">{title}</p>}
          <p className="text-xs sm:text-sm text-red-700 leading-relaxed break-words">
            {message}
          </p>
        </div>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          disabled={retrying}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-red-200 hover:bg-red-100 text-red-700 text-xs sm:text-sm font-semibold shrink-0 transition disabled:opacity-60 cursor-pointer"
        >
          <RefreshCw size={14} className={retrying ? "animate-spin" : ""} />
          {retrying ? "Memuat..." : "Coba Lagi"}
        </button>
      )}
    </div>
  );
}
