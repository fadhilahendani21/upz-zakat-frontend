import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { getUser } from "../services/authService";
import { getProfile } from "../services/penggunaService";
import { setStoredJson } from "../utils/storage";

const UserContext = createContext(null);

export function UserProvider({ children }) {
  const [user, setUser] = useState(() => getUser());
  const [profileError, setProfileError] = useState(null);

  const refreshUser = useCallback(async () => {
    try {
      const fresh = await getProfile();
      const existing = getUser() || {};
      const updated = { ...existing, ...fresh };
      setStoredJson("user", updated);
      setUser(updated);
      setProfileError(null);
      return updated;
    } catch (err) {
      setProfileError(err?.message || "Gagal menyinkronkan profil pengguna.");
      return null;
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function syncOnMount() {
      try {
        const fresh = await getProfile();
        if (cancelled) return;
        const existing = getUser() || {};
        const updated = { ...existing, ...fresh };
        setStoredJson("user", updated);
        setUser(updated);
        setProfileError(null);
      } catch (err) {
        if (!cancelled) {
          setProfileError(err?.message || "Gagal menyinkronkan profil pengguna.");
        }
      }
    }
    syncOnMount();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <UserContext.Provider value={{ user, profileError, refreshUser }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) {
    return { user: getUser(), profileError: null, refreshUser: () => {} };
  }
  return ctx;
}
