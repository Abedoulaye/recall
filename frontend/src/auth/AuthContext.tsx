import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { api, ApiError } from "../api/client";
import type { User } from "../api/types";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // On mount: set the CSRF cookie, then ask "am I logged in?"
  useEffect(() => {
    (async () => {
      try {
        await api("/api/users/csrf/");
      } catch {
        // ignore — CSRF endpoint should never fail, but don't block boot
      }
      try {
        const me = await api<User>("/api/users/me/");
        setUser(me);
      } catch (err) {
        if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
        setUser(null);
        } else {
        console.error("Failed to fetch /me:", err);
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const login = async (username: string, password: string) => {
    const me = await api<User>("/api/users/login/", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    });
    setUser(me);
  };

  const register = async (username: string, password: string) => {
    const me = await api<User>("/api/users/register/", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    });
    setUser(me);
  };

    const logout = async () => {
    try {
        await api("/api/users/logout/", { method: "POST" });
    } finally {
        setUser(null);
    }
    };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}