import { apiRequest, API_URL, getStaffToken } from "./apiClient";
import { clearStaffSession, getStoredJson } from "../utils/storage";

/**
 * Login admin / operator
 * POST /api/auth/login
 */
export async function login(email, password) {
  return apiRequest("/auth/login", {
    method: "POST",
    body: { email, password },
    auth: "none",
    redirectOn401: false,
    fallbackError: "Login gagal. Periksa email dan password Anda.",
  });
}

/**
 * Logout (hapus token dari server dan bersihkan sesi lokal)
 */
export async function logout() {
  const token = getStaffToken();

  if (API_URL && token) {
    await apiRequest("/auth/logout", {
      method: "POST",
      auth: "staff",
      redirectOn401: false,
      timeoutMs: 8000,
    }).catch(() => {});
  }

  clearStaffSession();
}

export function getToken() {
  return getStaffToken();
}

export function getUser() {
  return getStoredJson("user", null);
}

/** False — mode demo telah dinonaktifkan agar tidak membypass autentikasi. */
export function isDemoMode() {
  return false;
}
