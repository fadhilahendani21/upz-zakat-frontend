import { apiRequest, API_URL, getMuzakkiToken } from "./apiClient";
import { clearMuzakkiSession, setStoredJson } from "../utils/storage";

export function formatMuzakkiNpwz(muzakki = null, user = null) {
  if (muzakki?.npwz) return muzakki.npwz;
  if (user?.npwz) return user.npwz;
  const id = muzakki?.id ?? user?.muzakki_id ?? user?.id;
  if (!id) return "";
  const year = muzakki?.created_at
    ? new Date(muzakki.created_at).getFullYear()
    : new Date().getFullYear();
  return `MZK-${Number.isFinite(year) ? year : new Date().getFullYear()}-${String(id).padStart(6, "0")}`;
}

function mapMuzakkiUserForStorage(user = {}, muzakki = null) {
  const unitParts = (muzakki?.unit_kerja || user?.unit_kerja || "").split("·");
  const npwz = formatMuzakkiNpwz(muzakki, user);
  return {
    id: user.id ?? null,
    muzakki_id: muzakki?.id ?? user.muzakki_id ?? null,
    npwz,
    name: user.name || muzakki?.nama || "Muzakki",
    nip: user.nip || muzakki?.nip || "",
    nik: muzakki?.nik || "",
    faculty: unitParts[0]?.trim() || "UPZ UNSIL",
    study_program: unitParts[1]?.trim() || "-",
    unit_kerja: muzakki?.unit_kerja || user?.unit_kerja || "",
    pekerjaan: muzakki?.pekerjaan || "",
    alamat_lengkap: muzakki?.alamat_lengkap || "",
    email: user.email || muzakki?.email || "",
    phone: user.no_hp || muzakki?.no_hp || "",
    no_hp: user.no_hp || muzakki?.no_hp || "",
    kategori: muzakki?.kategori_label || muzakki?.kategori || "Muzakki",
    role: user.role || "muzakki",
    created_at: muzakki?.created_at || null,
  };
}

export async function loginMuzakki(email, password) {
  return apiRequest("/muzakki/login", {
    method: "POST",
    body: { email, password },
    auth: "none",
    redirectOn401: false,
    fallbackError: "Email / Nomor HP atau password salah.",
  });
}

export async function logoutMuzakki() {
  const token = getMuzakkiToken();
  if (API_URL && token) {
    await apiRequest("/auth/logout", {
      method: "POST",
      auth: "muzakki",
      redirectOn401: false,
      timeoutMs: 8000,
    }).catch(() => {});
  }
  clearMuzakkiSession();
}

export async function setFirstLoginPassword({
  new_password,
  new_password_confirmation,
  token,
}) {
  return apiRequest("/muzakki/set-password", {
    method: "POST",
    body: { new_password, new_password_confirmation },
    auth: token ? "none" : "muzakki",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    redirectOn401: !token,
    fallbackError: "Gagal mengatur password baru.",
  });
}

export async function getMuzakkiDashboard() {
  const json = await apiRequest("/muzakki/dashboard", {
    auth: "muzakki",
    fallbackError: "Gagal memuat data dashboard muzakki.",
  });
  if (json?.success === false) {
    throw new Error(json.message || "Gagal memuat data dashboard muzakki.");
  }
  if (json?.data?.user || json?.data?.muzakki) {
    const mapped = mapMuzakkiUserForStorage(
      json.data.user || {},
      json.data.muzakki || null
    );
    setStoredJson("muzakki_user", mapped);
  }
  return json;
}

export async function getMuzakkiProfile() {
  const json = await apiRequest("/muzakki/profile", {
    auth: "muzakki",
    fallbackError: "Gagal memuat profil muzakki.",
  });
  const mapped = mapMuzakkiUserForStorage(json?.user, json?.muzakki);
  setStoredJson("muzakki_user", mapped);
  return { ...json, mappedUser: mapped };
}

export async function updateMuzakkiProfile(payload) {
  const json = await apiRequest("/muzakki/profile", {
    method: "PUT",
    body: payload,
    auth: "muzakki",
    fallbackError: "Gagal menyimpan perubahan profil.",
  });
  const mapped = mapMuzakkiUserForStorage(json?.user, json?.muzakki);
  setStoredJson("muzakki_user", mapped);
  return { ...json, mappedUser: mapped };
}

export async function updateMuzakkiPassword({
  current_password,
  new_password,
  new_password_confirmation,
}) {
  return apiRequest("/muzakki/password", {
    method: "PUT",
    body: {
      current_password,
      new_password,
      new_password_confirmation,
    },
    auth: "muzakki",
    fallbackError: "Gagal mengubah password.",
  });
}

export async function getMuzakkiTransaksi({ tahun = "", bulan = "" } = {}) {
  const params = new URLSearchParams();
  if (tahun) params.set("tahun", tahun);
  if (bulan && bulan !== "all") params.set("bulan", bulan);

  return apiRequest(`/muzakki/transaksi?${params}`, {
    auth: "muzakki",
    fallbackError: "Gagal memuat riwayat transaksi zakat.",
  });
}

export async function submitMuzakkiBayar({
  kategori,
  nominal,
  metode,
  keterangan = "",
}) {
  return apiRequest("/muzakki/bayar", {
    method: "POST",
    body: { kategori, nominal: Number(nominal), metode, keterangan },
    auth: "muzakki",
    fallbackError: "Gagal memproses pembayaran zakat.",
  });
}

export { mapMuzakkiUserForStorage };
