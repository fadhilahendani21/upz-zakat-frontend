/**
 * muzakkiPortalService.js
 * Layanan API terpusat untuk Portal Muzakki (/muzakki/*).
 * Mendukung mode produksi (VITE_API_URL) maupun mode demo offline.
 */

const API_URL = import.meta.env.VITE_API_URL;
const DEMO_TRX_KEY = "muzakki_demo_transactions";

function muzakkiHeaders(json = true) {
  const token = localStorage.getItem("muzakki_token");
  return {
    ...(json ? { "Content-Type": "application/json" } : {}),
    Accept: "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

function handleMuzakki401(res) {
  if (res.status === 401) {
    localStorage.removeItem("muzakki_token");
    localStorage.removeItem("muzakki_user");
    localStorage.removeItem("muzakki_temp_user");
    const err = new Error("Sesi Anda telah berakhir atau tidak valid. Silakan masuk kembali.");
    err.status = 401;
    throw err;
  }
}

async function parseError(res, fallback) {
  const json = await res.json().catch(() => ({}));
  const firstValidation = json?.errors ? Object.values(json.errors).flat()[0] : null;
  const err = new Error(firstValidation || json?.message || fallback);
  err.status = res.status;
  return err;
}

function mapMuzakkiUserForStorage(user = {}, muzakki = null) {
  const unitParts = (muzakki?.unit_kerja || user?.unit_kerja || "").split("·");
  return {
    id: user.id ?? null,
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
  if (!API_URL) {
    const cleanName = email.includes("@") ? email.split("@")[0] : email;
    const demoUser = {
      id: 1,
      name: cleanName || "Muzakki Demo",
      email: email.includes("@") ? email : "muzakki@unsil.ac.id",
      nip: "",
      no_hp: email.includes("@") ? "081234567890" : email,
      role: "muzakki",
      is_first_login: false,
    };
    const demoMuzakki = {
      id: 1,
      nama: demoUser.name,
      unit_kerja: "Universitas Siliwangi",
      kategori: "Dosen & Staf UNSIL",
      nominal: 500000,
    };
    return {
      token: "demo-muzakki-token",
      user: demoUser,
      muzakki: demoMuzakki,
    };
  }

  const res = await fetch(`${API_URL}/muzakki/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({ email, password }),
  });

  if (!res.ok) {
    throw await parseError(res, "Email / Nomor HP atau password salah.");
  }

  return res.json();
}

export async function setFirstLoginPassword({ new_password, new_password_confirmation }) {
  if (!API_URL) {
    return { success: true, message: "Password berhasil diatur (mode demo)." };
  }

  const res = await fetch(`${API_URL}/muzakki/set-password`, {
    method: "POST",
    headers: muzakkiHeaders(),
    body: JSON.stringify({ new_password, new_password_confirmation }),
  });

  handleMuzakki401(res);
  if (!res.ok) {
    throw await parseError(res, "Gagal mengatur password baru.");
  }

  return res.json();
}

export async function getMuzakkiDashboard() {
  if (!API_URL) {
    const stored = JSON.parse(localStorage.getItem("muzakki_user") || "{}");
    const trx = JSON.parse(localStorage.getItem(DEMO_TRX_KEY) || "[]");
    const total = trx.reduce((sum, item) => sum + Number(item.nominal || 0), 0);
    return {
      success: true,
      data: {
        user: stored,
        muzakki: {
          nama: stored.name || "Muzakki Demo",
          nip: stored.nip || "-",
          nik: stored.nik || "-",
          email: stored.email || "-",
          no_hp: stored.phone || "-",
          kategori: stored.kategori || "Muzakki",
          unit_kerja: stored.unit_kerja || "Universitas Siliwangi",
          nominal: 500000,
        },
        stats: {
          total_zakat_tahun_ini: total,
          jumlah_pembayaran: trx.length,
          zakat_bulanan: trx.length > 0 ? Math.round(total / trx.length) : 0,
          tahun: new Date().getFullYear(),
        },
        transaksi: trx.slice(0, 10),
      },
    };
  }

  const res = await fetch(`${API_URL}/muzakki/dashboard`, {
    headers: muzakkiHeaders(false),
  });
  handleMuzakki401(res);
  if (!res.ok) {
    throw await parseError(res, "Gagal memuat data dashboard.");
  }
  return res.json();
}

export async function getMuzakkiProfile() {
  if (!API_URL) {
    const stored = JSON.parse(localStorage.getItem("muzakki_user") || "{}");
    return { success: true, user: stored, muzakki: stored };
  }

  const res = await fetch(`${API_URL}/muzakki/profile`, {
    headers: muzakkiHeaders(false),
  });
  handleMuzakki401(res);
  if (!res.ok) {
    throw await parseError(res, "Gagal memuat profil muzakki.");
  }

  const json = await res.json();
  const mapped = mapMuzakkiUserForStorage(json.user, json.muzakki);
  localStorage.setItem("muzakki_user", JSON.stringify(mapped));
  return json;
}

export async function updateMuzakkiProfile(payload) {
  if (!API_URL) {
    const current = JSON.parse(localStorage.getItem("muzakki_user") || "{}");
    const updated = {
      ...current,
      ...payload,
      phone: payload.no_hp ?? current.phone,
    };
    localStorage.setItem("muzakki_user", JSON.stringify(updated));
    return { success: true, message: "Profil diperbarui (mode demo).", user: updated };
  }

  const res = await fetch(`${API_URL}/muzakki/profile`, {
    method: "PUT",
    headers: muzakkiHeaders(),
    body: JSON.stringify(payload),
  });
  handleMuzakki401(res);
  if (!res.ok) {
    throw await parseError(res, "Gagal menyimpan perubahan profil.");
  }

  const json = await res.json();
  const mapped = mapMuzakkiUserForStorage(json.user, json.muzakki);
  localStorage.setItem("muzakki_user", JSON.stringify(mapped));
  return { ...json, mappedUser: mapped };
}

export async function updateMuzakkiPassword({ current_password, new_password, new_password_confirmation }) {
  if (!API_URL) {
    return { success: true, message: "Password berhasil diubah (mode demo)." };
  }

  const res = await fetch(`${API_URL}/muzakki/password`, {
    method: "PUT",
    headers: muzakkiHeaders(),
    body: JSON.stringify({
      current_password,
      new_password,
      new_password_confirmation,
    }),
  });
  handleMuzakki401(res);
  if (!res.ok) {
    throw await parseError(res, "Gagal mengubah password.");
  }
  return res.json();
}

export async function getMuzakkiTransaksi({ tahun = "", bulan = "" } = {}) {
  if (!API_URL) {
    const rows = JSON.parse(localStorage.getItem(DEMO_TRX_KEY) || "[]");
    const namaBulan = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
    return {
      success: true,
      data: rows,
      summary: {
        total_zakat: rows.reduce((s, r) => s + Number(r.nominal || 0), 0),
        total_transaksi: rows.length,
        per_jenis: [],
        per_bulan: namaBulan.map((b) => ({ bulan: b, nominal: 0 })),
      },
    };
  }

  const params = new URLSearchParams();
  if (tahun) params.set("tahun", tahun);
  if (bulan && bulan !== "all") params.set("bulan", bulan);

  const res = await fetch(`${API_URL}/muzakki/transaksi?${params}`, {
    headers: muzakkiHeaders(false),
  });
  handleMuzakki401(res);
  if (!res.ok) {
    throw await parseError(res, "Gagal memuat riwayat transaksi zakat.");
  }
  return res.json();
}

export async function submitMuzakkiBayar({ kategori, nominal, metode, keterangan = "" }) {
  if (!API_URL) {
    const rows = JSON.parse(localStorage.getItem(DEMO_TRX_KEY) || "[]");
    const created = {
      id: Date.now(),
      kode: `DON-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      tanggal: new Date().toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" }),
      jenis_zakat: kategori,
      periode: new Date().toLocaleDateString("id-ID", { month: "long", year: "numeric" }),
      nominal: Number(nominal),
      metode,
      status: "Proses",
      status_code: "menunggu_verifikasi",
      deskripsi: keterangan || `Penunaian ${kategori}`,
    };
    localStorage.setItem(DEMO_TRX_KEY, JSON.stringify([created, ...rows]));
    return {
      success: true,
      message: "Permohonan pembayaran zakat berhasil dicatat (mode demo).",
      data: created,
    };
  }

  const res = await fetch(`${API_URL}/muzakki/bayar`, {
    method: "POST",
    headers: muzakkiHeaders(),
    body: JSON.stringify({ kategori, nominal: Number(nominal), metode, keterangan }),
  });
  handleMuzakki401(res);
  if (!res.ok) {
    throw await parseError(res, "Gagal memproses pembayaran zakat.");
  }
  return res.json();
}

export { mapMuzakkiUserForStorage };
