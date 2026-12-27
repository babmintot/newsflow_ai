import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import axios, { type AxiosError } from 'axios';

export interface User {
  id: string;
  username: string;
  email: string;
  role: 'reader' | 'analyst' | 'admin';
  is_active: boolean;
  created_at: string;
  last_login_at: string | null;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  initializing: boolean;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string, role: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  hasRole: (role: 'reader' | 'analyst' | 'admin') => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);
const API_URL = import.meta.env.VITE_API_URL ?? '/api';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'));
  const [initializing, setInitializing] = useState(true);

  const loadCurrentUser = async (authToken: string) => {
    try {
      const response = await axios.get(`${API_URL}/auth/me`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      setUser(response.data);
    } catch (err) {
      const axiosErr = err as AxiosError;
      console.error('❌ /auth/me FAIL:', axiosErr.message);
      localStorage.removeItem('token');
      setToken(null);
      setUser(null);
    } finally {
      setInitializing(false);
    }
  };

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    const savedToken = localStorage.getItem('token');
    if (savedToken) {
      loadCurrentUser(savedToken);
    } else {
      setInitializing(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  const login = async (username: string, password: string) => {
    const response = await axios.post(`${API_URL}/auth/login`, { username, password });
    const { access_token, user: userData } = response.data;
    localStorage.setItem('token', access_token);
    setToken(access_token);
    setUser(userData);
    setInitializing(false);
  };

  const register = async (username: string, email: string, password: string, role: string) => {
    await axios.post(`${API_URL}/auth/register`, { username, email, password, role });
    await login(username, password);
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    setInitializing(false);
  };

  const isAuthenticated = !!token && !!user;

  const hasRole = (requiredRole: 'reader' | 'analyst' | 'admin') => {
    if (!user) return false;
    const hierarchy: Record<string, number> = { reader: 0, analyst: 1, admin: 2 };
    return hierarchy[user.role] >= hierarchy[requiredRole];
  };

  return (
    <AuthContext.Provider
      value={{ user, token, initializing, login, register, logout, isAuthenticated, hasRole }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}