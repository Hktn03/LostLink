import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { api } from "../api";

type User = {
  id: number;
  fullName: string;
  email: string;
};

type LoginDetails = {
  email: string;
  password: string;
};

type Registration = LoginDetails & {
  fullName: string;
  confirmPassword: string;
};

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  register: (details: Registration) => Promise<void>;
  login: (details: LoginDetails) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function refreshUser() {
      try {
        const data = await api<{ user: User }>("/auth/me");
        setUser(data.user);
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    refreshUser();
    window.addEventListener("focus", refreshUser);
    return () => window.removeEventListener("focus", refreshUser);
  }, []);

  async function register(details: Registration) {
    const data = await api<{ user: User }>("/auth/register", "POST", details);
    setUser(data.user);
  }

  async function login(details: LoginDetails) {
    const data = await api<{ user: User }>("/auth/login", "POST", details);
    setUser(data.user);
  }

  async function logout() {
    await api("/auth/logout", "POST");
    // Reload the public home page and discard private state in one step.
    window.location.replace("/");
  }

  return (
    <AuthContext.Provider value={{ user, loading, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside an AuthProvider.");
  return context;
}
