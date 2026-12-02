import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    authService.getSession().then((session) => {
      if (cancelled) return;
      setUser(session);
      setInitializing(false);
    });
    const onExpired = () => setUser(null);
    window.addEventListener('marocimmo:session-expired', onExpired);
    return () => {
      cancelled = true;
      window.removeEventListener('marocimmo:session-expired', onExpired);
    };
  }, []);

  const login = useCallback(async (email, password) => {
    setLoading(true);
    try {
      const authenticated = await authService.login(email, password);
      setUser(authenticated);
      return authenticated;
    } finally {
      setLoading(false);
    }
  }, []);

  const register = useCallback(async (payload) => {
    setLoading(true);
    try {
      const registered = await authService.register(payload);
      setUser(registered);
      return registered;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    setUser(null);
  }, []);

  const updateProfile = useCallback(
    async (patch) => {
      if (!user) return null;
      const updated = await authService.updateProfile(user.id, patch);
      setUser(updated);
      return updated;
    },
    [user],
  );

  const changePassword = useCallback(
    async (currentPassword, nextPassword) => {
      if (!user) return null;
      return authService.changePassword(user.id, currentPassword, nextPassword);
    },
    [user],
  );

  const value = useMemo(
    () => ({
      user,
      loading,
      initializing,
      login,
      register,
      logout,
      updateProfile,
      changePassword,
      isAuthenticated: Boolean(user),
      hasRole: (roles) => Boolean(user) && (Array.isArray(roles) ? roles.includes(user.role) : user.role === roles),
      homePath:
        user?.role === 'admin' ? '/admin' : user?.role === 'owner' ? '/owner' : user?.role === 'client' ? '/client' : '/',
    }),
    [user, loading, initializing, login, register, logout, updateProfile, changePassword],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth doit être utilisé dans AuthProvider');
  return context;
}
