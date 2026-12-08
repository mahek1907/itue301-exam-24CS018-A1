
import { useCallback, useEffect, useState } from 'react';
import { AuthContext } from './contextStore';

function getTokenExpiry(token) {
  try {
    const encodedPayload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = encodedPayload.padEnd(Math.ceil(encodedPayload.length / 4) * 4, '=');
    const decoded = JSON.parse(window.atob(payload));
    return typeof decoded.exp === 'number' ? decoded.exp * 1000 : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('user') || 'null');
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(
    () => localStorage.getItem('token') || null
  );
  const role = user?.role || null;

  const login = useCallback((userData, authToken) => {
    setUser(userData);
    setToken(authToken);
    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.setItem('token', authToken);
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
  }, []);

  useEffect(() => {
    const expireSession = () => logout();
    window.addEventListener('auth:expired', expireSession);
    return () => window.removeEventListener('auth:expired', expireSession);
  }, [logout]);

  useEffect(() => {
    if (!token) return undefined;
    const expiresAt = getTokenExpiry(token);
    if (!expiresAt || expiresAt <= Date.now()) {
      const timer = window.setTimeout(logout, 0);
      return () => window.clearTimeout(timer);
    }

    const timer = window.setTimeout(logout, Math.min(expiresAt - Date.now(), 2147483647));
    return () => window.clearTimeout(timer);
  }, [token, logout]);

  return (
    <AuthContext.Provider
      value={{ user, token, role, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}
