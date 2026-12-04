import { useState, useEffect } from "react";
import { apiRequest, API_URL } from "./apiClient";
import {
  getStoredJson,
  safeGetStorageItem,
  safeSetStorageItem,
  setStoredJson,
} from "../utils/storage";

const STORAGE_KEY = "upz_system_settings";

let remoteSyncPromise = null;
let hasSyncedRemote = false;

export const DEFAULT_SETTINGS = {
  profil: {
    namaLembaga: "Unit Pengumpul Zakat (UPZ) Universitas Siliwangi",
    namaSingkat: "UPZ Unsil",
    alamat:
      "Jl. Siliwangi No. 24, Kahuripan, Kec. Tawang, Kota Tasikmalaya, Jawa Barat 46115",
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
  zakat: {
    hargaEmasPerGram: 1350000,
    nisabZakatMaalGram: 85,
    hargaBerasPerKg: 15000,
    kadarZakatPersen: 2.5,
    persentaseHakAmil: 12.5,
    updateTerakhirEmas: new Date().toISOString().split("T")[0],
  },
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
  privasi: {
    defaultAnonimPublik: false,
    tampilkanDonasiOnlineDiLanding: true,
    tampilkanNominalDiDonasiTerbaru: true,
    retensiLogBulan: 24,
  },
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

export function getSettings() {
  const parsed = getStoredJson(STORAGE_KEY, {});
  return mergeWithDefaults(parsed);
}

export async function fetchRemoteSettings(force = false) {
  if (!API_URL) return getSettings();
  if (hasSyncedRemote && !force) return getSettings();
  if (remoteSyncPromise && !force) return remoteSyncPromise;

  remoteSyncPromise = (async () => {
    try {
      const json = await apiRequest("/public/pengaturan/sistem", {
        auth: "none",
        redirectOn401: false,
        fallbackError: "Gagal mengambil pengaturan sistem.",
      });
      if (json?.data && typeof json.data === "object") {
        const merged = mergeWithDefaults(json.data);
        setStoredJson(STORAGE_KEY, merged);
        window.dispatchEvent(
          new CustomEvent("upz_settings_updated", { detail: merged })
        );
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
  await apiRequest("/pengaturan/sistem", {
    method: "POST",
    body: { value: merged },
    auth: "staff",
    fallbackError: "Gagal menyimpan pengaturan sistem ke server.",
  });
}

export async function saveSettings(newSettings) {
  const previousRaw = safeGetStorageItem(STORAGE_KEY, null);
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

  await persistRemoteSettings(merged);
  hasSyncedRemote = true;

  const savedLocally = setStoredJson(STORAGE_KEY, merged);
  if (!savedLocally && previousRaw !== null) {
    safeSetStorageItem(STORAGE_KEY, previousRaw);
  }

  window.dispatchEvent(
    new CustomEvent("upz_settings_updated", { detail: merged })
  );

  return {
    success: true,
    message: "Pengaturan sistem berhasil disimpan ke server.",
  };
}

export async function resetSettings() {
  const defaults = mergeWithDefaults(DEFAULT_SETTINGS);
  await persistRemoteSettings(defaults);
  hasSyncedRemote = true;
  setStoredJson(STORAGE_KEY, defaults);
  window.dispatchEvent(
    new CustomEvent("upz_settings_updated", { detail: defaults })
  );
  return defaults;
}

export function exportBackupData() {
  const settings = getSettings();
  const backupObj = {
    exportedAt: new Date().toISOString(),
    version: "1.0.0",
    settings,
  };

  const blob = new Blob([JSON.stringify(backupObj, null, 2)], {
    type: "application/json;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const downloadAnchor = document.createElement("a");
  try {
    downloadAnchor.href = url;
    downloadAnchor.download = `backup-upz-unsil-${new Date().toISOString().split("T")[0]}.json`;
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
  } finally {
    downloadAnchor.remove();
    URL.revokeObjectURL(url);
  }
}

export async function importBackupData(jsonContent) {
  let parsed;
  try {
    parsed =
      typeof jsonContent === "string" ? JSON.parse(jsonContent) : jsonContent;
  } catch {
    throw new Error(
      "File backup bukan JSON yang valid. Pastikan Anda memilih file hasil ekspor UPZ."
    );
  }

  const settingsToRestore = parsed?.settings || parsed;
  if (
    !settingsToRestore ||
    typeof settingsToRestore !== "object" ||
    Array.isArray(settingsToRestore)
  ) {
    throw new Error("Format berkas backup JSON tidak valid.");
  }

  const knownKeys = ["profil", "zakat", "kategori", "privasi", "umum"];
  const hasKnownKey = knownKeys.some(
    (k) => settingsToRestore[k] && typeof settingsToRestore[k] === "object"
  );
  if (!hasKnownKey) {
    throw new Error(
      "Struktur file backup tidak dikenali (tidak memuat konfigurasi UPZ)."
    );
  }

  return await saveSettings(settingsToRestore);
}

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
      const full =
        settings.profil.namaLembaga ||
        "Unit Pengumpul Zakat Universitas Siliwangi";
      document.title = `${brand} - ${full}`;
    }
  }, [settings]);

  return settings;
}
