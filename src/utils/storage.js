export function safeJsonParse(raw, fallback = null) {
  if (typeof raw !== "string" || !raw.trim()) {
    return fallback;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function getStoredJson(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    return safeJsonParse(raw, fallback);
  } catch {
    return fallback;
  }
}

export function setStoredJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function safeGetStorageItem(key, fallback = null) {
  try {
    const val = localStorage.getItem(key);
    return val ?? fallback;
  } catch {
    return fallback;
  }
}

export function safeSetStorageItem(key, value) {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function safeRemoveStorageItem(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // Abaikan jika storage tidak tersedia
  }
}

export function clearStaffSession() {
  safeRemoveStorageItem("token");
  safeRemoveStorageItem("user");
}

export function clearMuzakkiSession() {
  safeRemoveStorageItem("muzakki_token");
  safeRemoveStorageItem("muzakki_user");
  safeRemoveStorageItem("muzakki_temp_user");
  safeRemoveStorageItem("muzakki_pending_first_login");
}

export function buildAppPath(path = "/") {
  const base = (import.meta.env.BASE_URL || "/").replace(/\/+$/, "");
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return `${base}${cleanPath}` || "/";
}

export function formatWhatsAppPhone(phone) {
  let cleaned = String(phone || "").replace(/\D/g, "");
  if (cleaned.length < 8) return "";
  if (cleaned.startsWith("0")) {
    cleaned = `62${cleaned.slice(1)}`;
  } else if (!cleaned.startsWith("62")) {
    cleaned = `62${cleaned}`;
  }
  return cleaned;
}
