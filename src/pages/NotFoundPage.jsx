import { Link } from "react-router-dom";
import { Home, ArrowLeft, SearchX } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-6 py-16 bg-gradient-to-b from-white to-brand-50/40">
      <div className="max-w-md w-full bg-white border border-gray-200 rounded-2xl shadow-sm p-8 text-center">
        <div className="w-16 h-16 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center mx-auto mb-4">
          <SearchX size={32} />
        </div>
        <p className="text-xs font-bold uppercase tracking-widest text-brand-600 mb-1">
          404 · Halaman Tidak Ditemukan
        </p>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Maaf, halaman tidak tersedia
        </h1>
        <p className="text-sm text-gray-600 leading-relaxed mb-6">
          Tautan yang Anda buka mungkin telah dipindahkan, dihapus, atau alamat URL tidak sesuai.
        </p>
        <div className="flex flex-col sm:flex-row gap-2.5 justify-center">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold transition"
          >
            <Home size={16} />
            Ke Beranda
          </Link>
          <button
            type="button"
            onClick={() => window.history.back()}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-semibold transition cursor-pointer"
          >
            <ArrowLeft size={16} />
            Kembali
          </button>
        </div>
      </div>
    </div>
  );
}
