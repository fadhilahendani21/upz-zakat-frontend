import { apiRequest, API_URL } from "./apiClient";

export const getBerita = ({
  search = "",
  kategori = "",
  status = "",
  page = 1,
  perPage = 10,
} = {}) => {
  const params = new URLSearchParams({ page, per_page: perPage });
  if (search) params.append("search", search);
  if (kategori) params.append("kategori", kategori);
  if (status) params.append("status", status);
  return apiRequest(`/berita?${params}`, {
    auth: "staff",
    fallbackError: "Gagal memuat daftar berita.",
  });
};

export const getBeritaById = (id) =>
  apiRequest(`/berita/${id}`, {
    auth: "staff",
    fallbackError: "Gagal memuat detail berita.",
  });

export const createBerita = (data) =>
  apiRequest("/berita", {
    method: "POST",
    body: data,
    auth: "staff",
    fallbackError: "Gagal menyimpan berita.",
  });

export const updateBerita = (id, data) =>
  apiRequest(`/berita/${id}`, {
    method: "PUT",
    body: data,
    auth: "staff",
    fallbackError: "Gagal memperbarui berita.",
  });

export const deleteBerita = (id) =>
  apiRequest(`/berita/${id}`, {
    method: "DELETE",
    auth: "staff",
    fallbackError: "Gagal menghapus berita.",
  });

export const uploadBeritaImage = async (file) => {
  const formData = new FormData();
  formData.append("image", file);

  const json = await apiRequest("/berita/upload-image", {
    method: "POST",
    body: formData,
    auth: "staff",
    fallbackError: "Gagal mengunggah gambar.",
  });

  if (json?.url && typeof json.url === "string") {
    if (
      json.url.startsWith("http://") &&
      !json.url.includes("localhost") &&
      !json.url.includes("127.0.0.1")
    ) {
      json.url = json.url.replace(/^http:\/\//, "https://");
    }
  }

  return json;
};

export const getPublicBerita = ({
  search = "",
  kategori = "",
  page = 1,
  perPage = 9,
} = {}) => {
  const params = new URLSearchParams({ page, per_page: perPage });
  if (search) params.append("search", search);
  if (kategori) params.append("kategori", kategori);
  return apiRequest(`/public/berita?${params}`, {
    auth: "none",
    fallbackError: "Gagal memuat daftar berita.",
  });
};

export const getPublicBeritaDetail = (idOrSlug) =>
  apiRequest(`/public/berita/${encodeURIComponent(idOrSlug)}`, {
    auth: "none",
    fallbackError: "Gagal memuat detail berita.",
  });

/**
 * Normalizes and resolves image URL for display.
 */
export function formatImageUrl(url) {
  if (!url || typeof url !== "string") return null;
  let trimmed = url.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith("blob:") || trimmed.startsWith("data:")) return trimmed;

  if (
    trimmed.startsWith("http://") &&
    !trimmed.includes("localhost") &&
    !trimmed.includes("127.0.0.1")
  ) {
    trimmed = trimmed.replace(/^http:\/\//, "https://");
  }

  const backendBaseUrl = (API_URL || "http://localhost:8000/api").replace(
    /\/api\/?$/,
    ""
  );

  if (trimmed.startsWith("/api/storage/") || trimmed.startsWith("api/storage/")) {
    const cleanPath = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
    return `${backendBaseUrl}${cleanPath}`;
  }

  if (trimmed.includes("/api/storage/")) {
    const idx = trimmed.indexOf("/api/storage/");
    return `${backendBaseUrl}${trimmed.substring(idx)}`;
  }

  if (trimmed.includes("/storage/")) {
    const storageIndex = trimmed.indexOf("/storage/");
    const storagePath = trimmed.substring(storageIndex);
    return `${backendBaseUrl}/api${storagePath}`;
  }

  return trimmed;
}

/**
 * Compresses an image file in the browser and converts it to a base64 Data URL.
 * Rejects cleanly on corrupt/unreadable image files.
 */
export function fileToDataUrl(
  file,
  maxWidth = 1200,
  maxHeight = 800,
  quality = 0.8
) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type?.startsWith("image/")) {
      reject(new Error("File harus berupa gambar yang valid (JPG, PNG, WebP)."));
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let width = img.width;
        let height = img.height;

        if (!width || !height) {
          reject(new Error("Dimensi gambar tidak valid."));
          return;
        }

        if (width > maxWidth || height > maxHeight) {
          if (width / height > maxWidth / maxHeight) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          } else {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Browser gagal memproses gambar."));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);

        try {
          const dataUrl = canvas.toDataURL("image/webp", quality);
          resolve(dataUrl);
        } catch {
          resolve(e.target.result);
        }
      };
      img.onerror = () =>
        reject(new Error("File gambar rusak atau formatnya tidak didukung."));
      img.src = e.target.result;
    };
    reader.onerror = () =>
      reject(new Error("Gagal membaca file gambar dari perangkat Anda."));
    reader.readAsDataURL(file);
  });
}
