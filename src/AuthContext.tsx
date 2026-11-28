import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { api, fetchCsrfToken, setCsrfToken } from "./api";
import type { AuthUser } from "./types";

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function restoreSession() {
      try {
        const csrf = await fetchCsrfToken();
        setCsrfToken(csrf);

        const response = await api.get<AuthUser>("/auth/me/");
        setUser(response.data);
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    void restoreSession();
  }, []);

  async function login(username: string, password: string) {
    const csrf = await fetchCsrfToken();
    setCsrfToken(csrf);

    const response = await api.post<{
      message: string;
      user: AuthUser;
      csrfToken: string;
    }>("/auth/login/", { username, password });

    setCsrfToken(response.data.csrfToken);
    setUser(response.data.user);
  }

  async function logout() {
    await api.post("/auth/logout/");
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}