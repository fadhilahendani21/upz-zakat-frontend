export const ROLE_ADMIN = "admin";
export const ROLE_PETUGAS = "petugas";
export const ROLE_MUZAKKI = "muzakki";

// Normalisasi role lama (administrator/operator) ke role kanonik (admin/petugas)
export function normalizeRole(role) {
  const value = String(role || "").trim().toLowerCase();
  if (value === "administrator" || value === "admin") return ROLE_ADMIN;
  if (value === "operator" || value === "petugas") return ROLE_PETUGAS;
  return value;
}

export function isAdminRole(role) {
  return normalizeRole(role) === ROLE_ADMIN;
}

export function isStaffRole(role) {
  const canonical = normalizeRole(role);
  return canonical === ROLE_ADMIN || canonical === ROLE_PETUGAS;
}

export function getRoleLabel(role) {
  const canonical = normalizeRole(role);
  if (canonical === ROLE_ADMIN) return "Admin";
  if (canonical === ROLE_PETUGAS) return "Petugas";
  if (canonical === ROLE_MUZAKKI) return "Muzakki";
  return role || "-";
}
