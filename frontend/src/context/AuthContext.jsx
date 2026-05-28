import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

import * as authApi from '../services/authApi';
import { normalizeRole } from '../utils/role';

const TOKEN_KEY = 'authToken';
const USER_KEY = 'authUser';

const AuthContext = createContext(null);

const apiMessage = (error, fallback) =>
  error?.response?.data?.message ?? error?.message ?? fallback;

// Reads the user shape from both LoginResponse and the auto-register response.
// applicationId / prospectId come from the backend; both may be null for
// non-applicant roles or applicants who do not yet have an application.
const userFromResponse = (data) => ({
  userId: data.userId,
  name: data.name,
  email: data.email,
  phone: data.phone,
  role: normalizeRole(data.role),
  status: data.status,
  applicationId: data.applicationId ?? null,
  prospectId: data.prospectId ?? null,
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    try {
      const storedToken = localStorage.getItem(TOKEN_KEY);
      const storedUser = localStorage.getItem(USER_KEY);
      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      }
    } catch {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    } finally {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (email, password) => {
    try {
      const data = await authApi.login(email, password);
      if (!data?.token) {
        throw new Error('Login response missing token');
      }
      const nextUser = userFromResponse(data);
      localStorage.setItem(TOKEN_KEY, data.token);
      localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
      setToken(data.token);
      setUser(nextUser);
      return nextUser;
    } catch (err) {
      const status = err?.response?.status;
      if (status === 401) {
        toast.error('Invalid email or password');
      } else if (status === 423) {
        toast.error('Account locked. Contact admin.');
      } else {
        toast.error(apiMessage(err, 'Login failed'));
      }
      throw err;
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
    navigate('/', { replace: true, state: null });
  }, [navigate]);

  const hasRole = useCallback(
    (roles) => {
      if (!user?.role) return false;
      const list = Array.isArray(roles) ? roles : [roles];
      return list.includes(user.role);
    },
    [user],
  );

  const value = {
    user,
    token,
    loading,
    isAuthenticated: !!user && !!token,
    login,
    logout,
    hasRole,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
