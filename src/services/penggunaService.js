import { apiRequest } from "./apiClient";
import { setStoredJson } from "../utils/storage";

/**
 * GET /api/auth/me
 */
export async function getProfile() {
  return apiRequest("/auth/me", {
    auth: "staff",
    fallbackError: "Gagal mengambil data profil pengguna.",
  });
}

/**
 * PUT /api/auth/profile
 */
export async function updateProfile({ name, email }) {
  const data = await apiRequest("/auth/profile", {
    method: "PUT",
    body: { name, email },
    auth: "staff",
    fallbackError: "Gagal memperbarui profil.",
  });

  if (data?.user) {
    setStoredJson("user", data.user);
  }
  return data;
}

/**
 * PUT /api/auth/password
 */
export async function updatePassword({
  current_password,
  new_password,
  new_password_confirmation,
}) {
  return apiRequest("/auth/password", {
    method: "PUT",
    body: {
      current_password,
      new_password,
      new_password_confirmation,
    },
    auth: "staff",
    fallbackError: "Gagal mengubah password.",
  });
}

/**
 * GET /api/users (khusus administrator)
 */
export async function getAllUsers({
  search = "",
  role = "",
  page = 1,
  perPage = 10,
} = {}) {
  const params = new URLSearchParams({ page, per_page: perPage });
  if (search) params.append("search", search);
  if (role) params.append("role", role);

  return apiRequest(`/users?${params}`, {
    auth: "staff",
    fallbackError: "Gagal mengambil daftar pengguna.",
  });
}

/**
 * POST /api/users (khusus administrator)
 */
export async function createUser({ name, email, password, role }) {
  return apiRequest("/users", {
    method: "POST",
    body: { name, email, password, role },
    auth: "staff",
    fallbackError: "Gagal menambahkan pengguna baru.",
  });
}

/**
 * PUT /api/users/{id} (khusus administrator)
 */
export async function updateUser(id, { name, email, password, role }) {
  const payload = { name, email, role };
  if (password) payload.password = password;

  return apiRequest(`/users/${id}`, {
    method: "PUT",
    body: payload,
    auth: "staff",
    fallbackError: "Gagal memperbarui data pengguna.",
  });
}

/**
 * DELETE /api/users/{id} (khusus administrator)
 */
export async function deleteUser(id) {
  return apiRequest(`/users/${id}`, {
    method: "DELETE",
    auth: "staff",
    fallbackError: "Gagal menghapus pengguna.",
  });
}
