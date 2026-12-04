import { apiRequest } from "./apiClient";
import { getStoredJson, setStoredJson } from "../utils/storage";

/**
 * Mengambil semua pengaturan publik (beranda, kontak, footer) dari backend (tanpa auth).
 */
export async function getPublicPengaturanAll({ throwOnError = false } = {}) {
  try {
    const json = await apiRequest("/public/pengaturan", {
      auth: "none",
      redirectOn401: false,
      fallbackError: "Gagal memuat pengaturan halaman publik.",
    });
    if (json?.data) {
      if (json.data.beranda) {
        setStoredJson("upz_beranda_settings", json.data.beranda);
      }
      if (json.data.kontak) {
        setStoredJson("upz_kontak_settings", json.data.kontak);
      }
      if (json.data.footer) {
        setStoredJson("upz_footer_settings", json.data.footer);
      }
      return json.data;
    }
    return { beranda: null, kontak: null, footer: null };
  } catch (err) {
    if (throwOnError) throw err;
    return {
      beranda: getStoredJson("upz_beranda_settings", null),
      kontak: getStoredJson("upz_kontak_settings", null),
      footer: getStoredJson("upz_footer_settings", null),
    };
  }
}

/**
 * Mengambil konfigurasi spesifik dari endpoint publik (tanpa auth).
 */
export async function getPublicPengaturan(key, { throwOnError = false } = {}) {
  try {
    const json = await apiRequest(`/public/pengaturan/${encodeURIComponent(key)}`, {
      auth: "none",
      redirectOn401: false,
      fallbackError: `Gagal memuat pengaturan ${key}.`,
    });
    if (json?.data) {
      setStoredJson(`upz_${key}_settings`, json.data);
      return json.data;
    }
    return null;
  } catch (err) {
    if (throwOnError) throw err;
    return getStoredJson(`upz_${key}_settings`, null);
  }
}

/**
 * Mengambil konfigurasi untuk Admin Dashboard — selalu lempar error bila gagal
 * agar admin tidak secara diam-diam mengedit cache usang.
 */
export async function getPengaturanAdmin(key) {
  const json = await apiRequest(`/pengaturan/${encodeURIComponent(key)}`, {
    auth: "staff",
    fallbackError: `Gagal memuat pengaturan ${key} dari server.`,
  });
  if (json?.data) {
    setStoredJson(`upz_${key}_settings`, json.data);
    return json.data;
  }
  return null;
}

/**
 * Menyimpan konfigurasi dari Admin Dashboard ke Backend Database.
 */
export async function savePengaturanAdmin(key, value) {
  const json = await apiRequest(`/pengaturan/${encodeURIComponent(key)}`, {
    method: "POST",
    body: { value },
    auth: "staff",
    fallbackError: `Gagal menyimpan pengaturan ${key}.`,
  });

  const savedData = json?.data || value;
  setStoredJson(`upz_${key}_settings`, savedData);

  window.dispatchEvent(
    new CustomEvent(`upz_${key}_updated`, { detail: savedData })
  );

  return savedData;
}
