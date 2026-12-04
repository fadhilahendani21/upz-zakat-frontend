import { useState, useEffect } from "react";

const API_URL = import.meta.env.VITE_API_URL;
const STORAGE_KEY = "upz_system_settings";

let remoteSyncPromise = null;
let hasSyncedRemote = false;

export const DEFAULT_SETTINGS = {
  // 1. Profil Lembaga & Legalitas
  profil: {
    namaLembaga: "Unit Pengumpul Zakat (UPZ) Universitas Siliwangi",
    namaSingkat: "UPZ Unsil",
    alamat: "Jl. Siliwangi No. 24, Kahuripan, Kec. Tawang, Kota Tasikmalaya, Jawa Barat 46115",
    whatsapp: "081234567890",
    email: "upz@unsil.ac.id",
    website: "https://upz.unsil.ac.id",
    rekeningUtamaBank: "Bank Syariah Indonesia (BSI)",
    rekeningUtamaNo: "7123456789",
    rekeningUtamaAn: "UPZ Unsil",
    rekeningInfaqBank: "Bank Syariah Indonesia (BSI)",
    rekeningInfaqNo: "7987654321",
    rekeningInfaqAn: "Infaq UPZ Unsil",
  },

  // 2. Pengaturan Zakat & Nisab
  zakat: {
    hargaEmasPerGram: 1350000,
    nisabZakatMaalGram: 85,
    hargaBerasPerKg: 15000,
    kadarZakatPersen: 2.5,
    persentaseHakAmil: 12.5, // batas amil max 1/8 (12.5%)
    updateTerakhirEmas: new Date().toISOString().split("T")[0],
  },

  // 3. Kategori Asnaf & Jenis Dana
  kategori: {
    asnafList: [
      "Fakir Miskin",
      "Gharim",
      "Muallaf",
      "Ibnu Sabil",
      "Fi Sabilillah",
      "Amil",
    ],
    jenisDanaList: [
      "Zakat Fitrah",
      "Zakat Maal",
      "Zakat Profesi/Penghasilan",
      "Infaq",
      "Sedekah",
      "Fidyah",
      "Dana Kemanusiaan",
    ],
  },

  // 4. Privasi & Keamanan
  privasi: {
    defaultAnonimPublik: false, // Samarkan nama muzakki di laporan publik (Hamba Allah)
    tampilkanDonasiOnlineDiLanding: true,
    tampilkanNominalDiDonasiTerbaru: true,
    retensiLogBulan: 24,
  },

  // 5. Pengaturan Umum
  umum: {
    zonaWaktu: "Asia/Jakarta (WIB)",
    mataUang: "IDR (Rp)",
    formatTanggal: "DD MMMM YYYY",
    modePemeliharaan: false,
  },
};

function mergeWithDefaults(parsed = {}) {
  const safeParsed = parsed && typeof parsed === "object" ? parsed : {};
  const merged = {
    ...DEFAULT_SETTINGS,
    ...safeParsed,
    profil: { ...DEFAULT_SETTINGS.profil, ...(safeParsed.profil || {}) },
    zakat: { ...DEFAULT_SETTINGS.zakat, ...(safeParsed.zakat || {}) },
    kategori: { ...DEFAULT_SETTINGS.kategori, ...(safeParsed.kategori || {}) },
    privasi: { ...DEFAULT_SETTINGS.privasi, ...(safeParsed.privasi || {}) },
    umum: { ...DEFAULT_SETTINGS.umum, ...(safeParsed.umum || {}) },
  };

  // Derived values for backward compatibility
  const mainBank = merged.profil.rekeningUtamaBank || "";
  const mainNo = merged.profil.rekeningUtamaNo || "";
  const mainAn = merged.profil.rekeningUtamaAn || "";
  merged.profil.rekeningUtama = `${mainBank} No. ${mainNo} a.n ${mainAn}`;

  const infaqBank = merged.profil.rekeningInfaqBank || "";
  const infaqNo = merged.profil.rekeningInfaqNo || "";
  const infaqAn = merged.profil.rekeningInfaqAn || "";
  merged.profil.rekeningInfaq = `${infaqBank} No. ${infaqNo} a.n ${infaqAn}`;

  return merged;
}

/**
 * Mengambil semua pengaturan sistem (sinkron dari cache lokal + default)
 */
export function getSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return mergeWithDefaults(parsed);
  } catch (err) {
    console.error("Gagal membaca pengaturan sistem dari storage:", err);
    return mergeWithDefaults({});
  }
}

/**
 * Mengambil pengaturan sistem terbaru dari backend API (GET /api/public/pengaturan/sistem)
 */
export async function fetchRemoteSettings(force = false) {
  if (!API_URL) return getSettings();
  if (hasSyncedRemote && !force) return getSettings();
  if (remoteSyncPromise && !force) return remoteSyncPromise;

  remoteSyncPromise = (async () => {
    try {
      const res = await fetch(`${API_URL}/public/pengaturan/sistem`, {
        headers: { Accept: "application/json" },
      });
      if (!res.ok) return getSettings();
      const json = await res.json();
      if (json?.data && typeof json.data === "object") {
        const merged = mergeWithDefaults(json.data);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
        window.dispatchEvent(new CustomEvent("upz_settings_updated", { detail: merged }));
        hasSyncedRemote = true;
        return merged;
      }
    } catch (err) {
      console.warn("Gagal sinkronisasi pengaturan sistem dari server:", err);
    } finally {
      remoteSyncPromise = null;
    }
    return getSettings();
  })();

  return remoteSyncPromise;
}

async function persistRemoteSettings(merged) {
  if (!API_URL) return;

  const token = localStorage.getItem("token");
  if (!token) {
    throw new Error("Sesi tidak ditemukan. Silakan login kembali.");
  }

  const res = await fetch(`${API_URL}/pengaturan/sistem`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ value: merged }),
  });

  if (res.status === 401) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/masuk";
    throw new Error("Sesi habis. Silakan login kembali.");
  }

  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json?.message || "Gagal menyimpan pengaturan sistem ke server.");
  }
}

/**
 * Menyimpan pembaruan pengaturan sistem (ke backend jika tersedia + cache lokal)
 */
export async function saveSettings(newSettings) {
  const previousRaw = localStorage.getItem(STORAGE_KEY);
  const current = getSettings();
  const merged = mergeWithDefaults({
    ...current,
    ...newSettings,
    profil: { ...current.profil, ...(newSettings.profil || {}) },
    zakat: { ...current.zakat, ...(newSettings.zakat || {}) },
    kategori: { ...current.kategori, ...(newSettings.kategori || {}) },
    privasi: { ...current.privasi, ...(newSettings.privasi || {}) },
    umum: { ...current.umum, ...(newSettings.umum || {}) },
  });

  if (API_URL) {
    await persistRemoteSettings(merged);
    hasSyncedRemote = true;
  }

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
    window.dispatchEvent(new CustomEvent("upz_settings_updated", { detail: merged }));
    return {
      success: true,
      message: API_URL
        ? "Pengaturan sistem berhasil disimpan ke server!"
        : "Pengaturan sistem berhasil disimpan!",
    };
  } catch (err) {
    if (previousRaw !== null) {
      localStorage.setItem(STORAGE_KEY, previousRaw);
    }
    console.error("Gagal menyimpan pengaturan sistem:", err);
    throw new Error("Gagal menyimpan ke penyimpanan lokal.");
  }
}

/**
 * Mengembalikan pengaturan ke default awal
 */
export async function resetSettings() {
  const defaults = mergeWithDefaults(DEFAULT_SETTINGS);
  if (API_URL) {
    await persistRemoteSettings(defaults);
    hasSyncedRemote = true;
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(defaults));
  window.dispatchEvent(new CustomEvent("upz_settings_updated", { detail: defaults }));
  return defaults;
}

/**
 * Export backup data aplikasi dalam format JSON
 */
export function exportBackupData() {
  const settings = getSettings();
  const backupObj = {
    exportedAt: new Date().toISOString(),
    version: "1.0.0",
    settings,
  };

  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backupObj, null, 2));
  const downloadAnchor = document.createElement("a");
  downloadAnchor.setAttribute("href", dataStr);
  downloadAnchor.setAttribute(
    "download",
    `backup-upz-unsil-${new Date().toISOString().split("T")[0]}.json`
  );
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

/**
 * Import / Restore data backup dari file JSON
 */
export function importBackupData(jsonContent) {
  try {
    const parsed = typeof jsonContent === "string" ? JSON.parse(jsonContent) : jsonContent;
    const settingsToRestore = parsed.settings || parsed;

    if (!settingsToRestore || typeof settingsToRestore !== "object") {
      throw new Error("Format berkas backup JSON tidak valid.");
    }

    return saveSettings(settingsToRestore);
  } catch (err) {
    console.error("Gagal melakukan restore data backup:", err);
    throw new Error(err.message || "File JSON backup tidak dapat dibaca.");
  }
}

/**
 * React Hook untuk mendengarkan perubahan pengaturan sistem secara realtime
 */
export function useSettings() {
  const [settings, setSettings] = useState(getSettings);

  useEffect(() => {
    fetchRemoteSettings().catch(() => {});

    function handleUpdate(e) {
      if (e?.detail) {
        setSettings(e.detail);
      } else {
        setSettings(getSettings());
      }
    }
    window.addEventListener("upz_settings_updated", handleUpdate);
    window.addEventListener("storage", handleUpdate);
    return () => {
      window.removeEventListener("upz_settings_updated", handleUpdate);
      window.removeEventListener("storage", handleUpdate);
    };
  }, []);

  useEffect(() => {
    if (settings?.profil?.namaSingkat || settings?.profil?.namaLembaga) {
      const brand = settings.profil.namaSingkat || "UPZ Unsil";
      const full = settings.profil.namaLembaga || "Unit Pengumpul Zakat Universitas Siliwangi";
      document.title = `${brand} - ${full}`;
    }
  }, [settings]);

  return settings;
}
