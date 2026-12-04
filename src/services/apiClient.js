import {
  buildAppPath,
  clearMuzakkiSession,
  clearStaffSession,
  safeGetStorageItem,
} from "../utils/storage";

export const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

let lastRedirectAt = 0;

export class ApiError extends Error {
  constructor(message, options = {}) {
    super(message);
    this.name = "ApiError";
    this.status = options.status ?? 0;
    this.errors = options.errors ?? null;
    this.data = options.data ?? null;
    this.retryAfter = options.retryAfter ?? null;
    this.isNetworkError = Boolean(options.isNetworkError);
    this.isTimeout = Boolean(options.isTimeout);
  }
}

export function getStaffToken() {
  return safeGetStorageItem("token", null);
}

export function getMuzakkiToken() {
  return safeGetStorageItem("muzakki_token", null);
}

export function getStaffAuthHeaders(includeJson = true) {
  const token = getStaffToken();
  const headers = { Accept: "application/json" };
  if (includeJson) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

export function getMuzakkiAuthHeaders(includeJson = true) {
  const token = getMuzakkiToken();
  const headers = { Accept: "application/json" };
  if (includeJson) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

export async function safeParseJson(res) {
  if (!res || res.status === 204) return null;
  const contentType = res.headers?.get("content-type") || "";
  if (contentType.includes("application/json")) {
    try {
      return await res.json();
    } catch {
      return null;
    }
  }
  try {
    const text = await res.text();
    if (!text || !text.trim()) return null;
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function flattenValidationErrors(errors) {
  if (!errors || typeof errors !== "object") return "";
  const list = Object.values(errors)
    .flat()
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter(Boolean);
  return list.join(" ");
}

function looksLikeInternalServerTrace(message) {
  if (typeof message !== "string") return false;
  return /SQLSTATE|PDOException|Stack trace|SyntaxError|Illuminate\\|App\\Models\\|vendor\\/i.test(
    message
  );
}

export function extractErrorMessage(
  data,
  status,
  fallback = "Terjadi kesalahan saat memproses permintaan.",
  res = null
) {
  if (status === 429) {
    const retryAfter =
      data?.retry_after ??
      (res?.headers?.get("Retry-After")
        ? Number(res.headers.get("Retry-After"))
        : null);
    if (retryAfter && Number.isFinite(retryAfter) && retryAfter > 0) {
      return `Terlalu banyak permintaan. Silakan coba lagi dalam ${retryAfter} detik.`;
    }
    return (
      (typeof data?.message === "string" && data.message.trim()) ||
      "Terlalu banyak permintaan. Silakan tunggu beberapa saat lalu coba lagi."
    );
  }

  if (status === 422) {
    const flatErrors = flattenValidationErrors(data?.errors);
    if (flatErrors) return flatErrors;
    if (typeof data?.message === "string" && data.message.trim()) {
      return data.message.trim();
    }
    return "Data yang dikirim tidak valid. Periksa kembali isian Anda.";
  }

  if (status === 401) {
    if (typeof data?.message === "string" && data.message.trim()) {
      return data.message.trim();
    }
    return "Sesi Anda telah berakhir. Silakan masuk kembali.";
  }

  if (status === 403) {
    if (typeof data?.message === "string" && data.message.trim()) {
      return data.message.trim();
    }
    return "Anda tidak memiliki izin untuk melakukan tindakan ini.";
  }

  if (status === 404) {
    if (
      typeof data?.message === "string" &&
      data.message.trim() &&
      !looksLikeInternalServerTrace(data.message)
    ) {
      return data.message.trim();
    }
    return "Data yang diminta tidak ditemukan.";
  }

  if (status >= 500) {
    if (
      typeof data?.message === "string" &&
      data.message.trim() &&
      !looksLikeInternalServerTrace(data.message)
    ) {
      return data.message.trim();
    }
    return "Terjadi gangguan pada server. Silakan coba lagi beberapa saat lagi.";
  }

  const flatErrors = flattenValidationErrors(data?.errors);
  if (typeof data?.message === "string" && data.message.trim()) {
    return data.message.trim();
  }
  if (typeof data?.error === "string" && data.error.trim()) {
    return data.error.trim();
  }
  if (flatErrors) return flatErrors;

  return fallback;
}

export function handleUnauthorized(scope = "staff") {
  if (scope === "none") return;

  const now = Date.now();
  const targetPath =
    scope === "muzakki"
      ? buildAppPath("/muzakki/masuk?expired=1")
      : buildAppPath("/masuk?expired=1");
  const loginBasePath =
    scope === "muzakki"
      ? buildAppPath("/muzakki/masuk")
      : buildAppPath("/masuk");

  if (scope === "muzakki") {
    clearMuzakkiSession();
  } else {
    clearStaffSession();
  }

  if (typeof window === "undefined") return;

  const currentPath = window.location.pathname;
  if (currentPath === loginBasePath) return;

  // Cegah redirect berulang jika beberapa request gagal 401 secara paralel
  if (now - lastRedirectAt < 1000) return;
  lastRedirectAt = now;

  window.location.replace(targetPath);
}

export function getFriendlyErrorMessage(
  err,
  fallback = "Terjadi kesalahan. Silakan coba lagi."
) {
  if (!err) return fallback;
  if (err instanceof ApiError) return err.message || fallback;
  if (err?.name === "AbortError" || err?.name === "TimeoutError") {
    return "Permintaan ke server melebihi batas waktu. Silakan coba lagi.";
  }
  const msg = typeof err?.message === "string" ? err.message.trim() : "";
  if (
    !msg ||
    /Failed to fetch|NetworkError|Load failed|fetch failed|Unexpected token/i.test(
      msg
    )
  ) {
    return "Tidak dapat terhubung ke server. Periksa koneksi internet Anda lalu coba lagi.";
  }
  return msg;
}

export async function apiRequest(pathOrUrl, options = {}) {
  const {
    method = "GET",
    body,
    headers: customHeaders = {},
    auth = "none", // "none" | "staff" | "muzakki"
    redirectOn401 = auth !== "none",
    timeoutMs = 30000,
    fallbackError = "Terjadi kesalahan saat memproses permintaan.",
    signal: externalSignal,
  } = options;

  const isAbsolute = /^https?:\/\//i.test(pathOrUrl);
  if (!isAbsolute && !API_URL) {
    throw new ApiError(
      "Konfigurasi server (VITE_API_URL) belum tersedia. Silakan hubungi administrator.",
      { status: 0, isNetworkError: true }
    );
  }

  const url = isAbsolute
    ? pathOrUrl
    : `${API_URL}${pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`}`;

  const isFormData =
    typeof FormData !== "undefined" && body instanceof FormData;

  const headers = {
    Accept: "application/json",
    ...(body !== undefined && !isFormData
      ? { "Content-Type": "application/json" }
      : {}),
    ...(auth === "staff" && getStaffToken()
      ? { Authorization: `Bearer ${getStaffToken()}` }
      : {}),
    ...(auth === "muzakki" && getMuzakkiToken()
      ? { Authorization: `Bearer ${getMuzakkiToken()}` }
      : {}),
    ...customHeaders,
  };

  if (isFormData && headers["Content-Type"]) {
    delete headers["Content-Type"];
  }

  const controller = new AbortController();
  let timedOut = false;
  const timeoutId =
    timeoutMs > 0
      ? setTimeout(() => {
          timedOut = true;
          controller.abort();
        }, timeoutMs)
      : null;

  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      if (timeoutId) clearTimeout(timeoutId);
      controller.abort();
    } else {
      externalSignal.addEventListener("abort", onExternalAbort, { once: true });
    }
  }

  let res;
  try {
    res = await fetch(url, {
      method,
      headers,
      body:
        body === undefined
          ? undefined
          : isFormData || typeof body === "string"
            ? body
            : JSON.stringify(body),
      signal: controller.signal,
    });
  } catch {
    if (timedOut) {
      throw new ApiError(
        "Permintaan ke server melebihi batas waktu. Periksa koneksi internet Anda lalu coba lagi.",
        { status: 0, isTimeout: true, isNetworkError: true }
      );
    }
    if (externalSignal?.aborted) {
      const abortErr = new Error("Permintaan dibatalkan.");
      abortErr.name = "AbortError";
      throw abortErr;
    }
    throw new ApiError(
      "Tidak dapat terhubung ke server. Periksa koneksi internet Anda lalu coba lagi.",
      { status: 0, isNetworkError: true }
    );
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
    if (externalSignal) {
      externalSignal.removeEventListener("abort", onExternalAbort);
    }
  }

  const data = await safeParseJson(res);

  if (res.status === 401 && redirectOn401) {
    handleUnauthorized(auth === "muzakki" ? "muzakki" : "staff");
  }

  if (!res.ok) {
    const message = extractErrorMessage(data, res.status, fallbackError, res);
    const retryAfter =
      data?.retry_after ??
      (res.headers?.get("Retry-After")
        ? Number(res.headers.get("Retry-After"))
        : null);
    throw new ApiError(message, {
      status: res.status,
      errors: data?.errors || null,
      data,
      retryAfter,
    });
  }

  return data;
}
