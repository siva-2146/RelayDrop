import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { io } from 'socket.io-client';
import { api } from '../services/api';

const AuthContext = createContext(null);

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || window.location.origin;

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('relaydrop_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('relaydrop_token'));
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('relaydrop_token')));
  const [socket, setSocket] = useState(null);

  const saveSession = useCallback((nextToken, nextUser) => {
    localStorage.setItem('relaydrop_token', nextToken);
    localStorage.setItem('relaydrop_user', JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('relaydrop_token');
    localStorage.removeItem('relaydrop_user');
    setToken(null);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    if (!localStorage.getItem('relaydrop_token')) {
      setLoading(false);
      return null;
    }
    try {
      const res = await api.get('/auth/me');
      const nextUser = res.data?.data?.user;
      if (nextUser) {
        localStorage.setItem('relaydrop_user', JSON.stringify(nextUser));
        setUser(nextUser);
      }
      return nextUser;
    } catch {
      logout();
      return null;
    } finally {
      setLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  useEffect(() => {
    if (!user?._id) {
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
      return undefined;
    }

    const s = io(SOCKET_URL, {
      auth: { userId: user._id },
      transports: ['websocket', 'polling'],
    });
    s.on('connect', () => {
      s.emit('join:user', user._id);
    });
    setSocket(s);

    return () => {
      s.disconnect();
    };
  }, [user?._id]);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    const { token: nextToken, user: nextUser } = res.data.data;
    saveSession(nextToken, nextUser);
    return nextUser;
  };

  const adminLogin = async (email, password) => {
    const res = await api.post('/auth/admin-login', { email, password });
    const { token: nextToken, user: nextUser } = res.data.data;
    saveSession(nextToken, nextUser);
    return nextUser;
  };

  const register = async (payload) => {
    const res = await api.post('/auth/register', payload);
    const { token: nextToken, user: nextUser } = res.data.data;
    saveSession(nextToken, nextUser);
    return nextUser;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        socket,
        isAuthenticated: Boolean(user && token),
        login,
        adminLogin,
        register,
        logout,
        refreshUser,
        setUser: (u) => {
          localStorage.setItem('relaydrop_user', JSON.stringify(u));
          setUser(u);
        },
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
