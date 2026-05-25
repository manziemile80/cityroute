import { createContext, useContext, useEffect, useState, ReactNode } from "react";

type User = { name: string; email: string };
type AuthCtx = {
  user: User | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  signOut: () => void;
};

const Ctx = createContext<AuthCtx | null>(null);
const KEY = "smartpath_user";
const USERS_KEY = "smartpath_users";

type StoredUser = { name: string; email: string; password: string };

function readUsers(): StoredUser[] {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
  } catch {
    return [];
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setUser(JSON.parse(raw));
    } catch {}
  }, []);

  const persist = (u: User | null) => {
    setUser(u);
    if (u) localStorage.setItem(KEY, JSON.stringify(u));
    else localStorage.removeItem(KEY);
  };

  const signIn = async (email: string, password: string) => {
    const users = readUsers();
    const match = users.find((u) => u.email === email && u.password === password);
    if (!match) throw new Error("Invalid email or password");
    persist({ name: match.name, email: match.email });
  };

  const signUp = async (name: string, email: string, password: string) => {
    if (!name || !email || !password) throw new Error("All fields are required");
    const users = readUsers();
    if (users.some((u) => u.email === email)) throw new Error("Email already registered");
    users.push({ name, email, password });
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    persist({ name, email });
  };

  const signOut = () => persist(null);

  return <Ctx.Provider value={{ user, signIn, signUp, signOut }}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAuth must be used inside AuthProvider");
  return c;
}