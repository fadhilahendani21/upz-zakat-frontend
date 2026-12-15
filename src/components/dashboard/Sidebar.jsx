import { NavLink } from "react-router-dom";
import logoUnsil from "../../assets/img/logo-upz.png";
import { useSettings } from "../../services/settingService";
import { useUser } from "../../contexts/UserContext";
import { isAdminRole } from "../../utils/roles";
import {
  LayoutDashboard,
  ArrowDownToLine,
  ArrowUpFromLine,
  Users,
  Heart,
  Globe,
  FolderKanban,
  Receipt,
  Wallet,
  BarChart3,
  BookOpen,
  UserCog,
  Settings,
  X,
  FilePen,
  CalendarCheck,
  UserCheck,
  LayoutTemplate,
  Home,
  PhoneCall,
  Briefcase,
} from "lucide-react";

const pengelolaan = [
  { label: "Pengumpulan", icon: ArrowDownToLine, to: "/dashboard/pengumpulan" },
  { label: "Tagihan Zakat", icon: CalendarCheck, to: "/dashboard/tagihan" },
  { label: "Penyaluran", icon: ArrowUpFromLine, to: "/dashboard/penyaluran" },
  { label: "Muzakki", icon: Users, to: "/dashboard/muzakki" },
  { label: "Mustahik", icon: Heart, to: "/dashboard/mustahik" },
  { label: "Program", icon: FolderKanban, to: "/dashboard/program" },
  { label: "Berita & Artikel", icon: BookOpen, to: "/dashboard/berita" },
  { label: "Kepengurusan", icon: UserCheck, to: "/dashboard/pengurus" },
  { label: "Donasi Online", icon: Globe, to: "/dashboard/donasi-online" },
  { label: "Revisi Kesepakatan", icon: FilePen, to: "/dashboard/zakat-requests" },
];

function SidebarLink({ item }) {
  return (
    <NavLink
      to={item.to}
      className={({ isActive }) =>
        `flex items-center justify-between px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
          isActive
            ? "bg-brand-600 text-white"
            : "text-gray-600 hover:bg-gray-50"
        }`
      }
    >
      <span className="flex items-center gap-3">
        <item.icon size={18} />
        {item.label}
      </span>
    </NavLink>
  );
}

export default function Sidebar({ isOpen = false, onClose = () => {} }) {
  const settings = useSettings();
  const brandName = settings?.profil?.namaSingkat || "UPZ Unsil";

  const { user } = useUser();
  const isAdmin = isAdminRole(user?.role);

  const pengelolaanItems = [
    ...pengelolaan.slice(0, 4),
    ...(isAdmin ? [{ label: "Data Pegawai", icon: Briefcase, to: "/dashboard/pegawai" }] : []),
    ...pengelolaan.slice(4),
  ];

  const pengaturan = [
    { label: isAdmin ? "Pengguna & Akses" : "Profil Pengguna", icon: UserCog, to: "/dashboard/pengguna" },
    { label: "Pengaturan Beranda", icon: Home, to: "/dashboard/pengaturan-beranda" },
    { label: "Pengaturan Kontak", icon: PhoneCall, to: "/dashboard/pengaturan-kontak" },
    { label: "Pengaturan Footer", icon: LayoutTemplate, to: "/dashboard/pengaturan-footer" },
    ...(isAdmin ? [{ label: "Pengaturan Sistem", icon: Settings, to: "/dashboard/pengaturan" }] : []),
  ];

  return (
    <>
      {/* Overlay gelap, cuma muncul di mobile pas sidebar kebuka */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`w-64 shrink-0 h-screen bg-white flex flex-col
          fixed top-0 left-0 z-50 border-r border-gray-100
          transition-transform duration-300 ease-in-out
          lg:sticky lg:translate-x-0
          ${isOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="h-20 flex items-center gap-3 px-6 border-b border-gray-100">
          <img
            src={logoUnsil}
            alt={brandName}
            className="w-10 h-10 rounded-full object-cover shrink-0"
          />
          <div className="flex-1 min-w-0">
            <p className="font-bold text-gray-900 text-sm leading-tight truncate">
              {brandName}
            </p>
            <p className="text-[11px] text-gray-500 leading-tight truncate">
              Universitas Siliwangi
            </p>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden text-gray-400 hover:text-gray-600"
            aria-label="Tutup menu"
          >
            <X size={20} />
          </button>
        </div>

      <nav className="flex-1 overflow-y-auto px-4 py-5 space-y-6">
        {/* Role badge */}
        {!isAdmin && (
          <div className="px-3 py-2 rounded-xl bg-blue-50 border border-blue-100 text-[11px] text-blue-700 font-medium flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
            Masuk sebagai Petugas
          </div>
        )}

        <NavLink
          to="/dashboard"
          end
          className={({ isActive }) =>
            `flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium ${
              isActive
                ? "bg-brand-600 text-white"
                : "text-gray-600 hover:bg-gray-50"
            }`
          }
        >
          <LayoutDashboard size={18} />
          Dashboard
        </NavLink>

        <div>
          <p className="px-4 text-[11px] font-semibold text-gray-400 mb-2 tracking-wide">
            PENGELOLAAN
          </p>
          <div className="space-y-1">
            {pengelolaanItems.map((item) => (
              <SidebarLink key={item.to} item={item} />
            ))}
          </div>
        </div>

        {/* Keuangan: Transaksi untuk semua, sisanya admin only */}
        <div>
          <p className="px-4 text-[11px] font-semibold text-gray-400 mb-2 tracking-wide">
            KEUANGAN
          </p>
          <div className="space-y-1">
            <SidebarLink item={{ label: "Transaksi", icon: Receipt, to: "/dashboard/transaksi" }} />
            {isAdmin && (
              <>
                <SidebarLink item={{ label: "Rekening & Kas", icon: Wallet, to: "/dashboard/rekening-kas" }} />
                <SidebarLink item={{ label: "Laporan Keuangan", icon: BarChart3, to: "/dashboard/laporan-keuangan" }} />
              </>
            )}
          </div>
        </div>

        <div>
          <p className="px-4 text-[11px] font-semibold text-gray-400 mb-2 tracking-wide">
            PENGATURAN
          </p>
          <div className="space-y-1">
            {pengaturan.map((item) => (
              <SidebarLink key={item.to} item={item} />
            ))}
          </div>
        </div>
      </nav>
      </aside>
    </>
  );
}
