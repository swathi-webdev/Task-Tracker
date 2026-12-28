import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { TOKEN_STORAGE_KEY } from '../services/api';
import {
  getCurrentUser,
  loginUser as loginRequest,
  registerUser as registerRequest,
} from '../services/authService';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY));
  const [isInitializing, setIsInitializing] = useState(() =>
    Boolean(localStorage.getItem(TOKEN_STORAGE_KEY))
  );
  const [sessionMessage, setSessionMessage] = useState('');

  const clearSession = useCallback((message = '') => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken(null);
    setUser(null);
    if (message) {
      setSessionMessage(message);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    const verifySession = async () => {
      if (!token) {
        if (isMounted) {
          setIsInitializing(false);
        }
        return;
      }

      try {
        const response = await getCurrentUser();
        if (isMounted) {
          setUser(response.data.user);
        }
      } catch (_error) {
        if (isMounted) {
          clearSession('Your session has expired. Please log in again.');
        }
      } finally {
        if (isMounted) {
          setIsInitializing(false);
        }
      }
    };

    verifySession();

    return () => {
      isMounted = false;
    };
  }, [token, clearSession]);

  useEffect(() => {
    const handleUnauthorized = () => {
      clearSession('Your session has expired. Please log in again.');
    };

    window.addEventListener('taskflow:unauthorized', handleUnauthorized);
    return () => {
      window.removeEventListener('taskflow:unauthorized', handleUnauthorized);
    };
  }, [clearSession]);

  const establishSession = useCallback((authData) => {
    const { token: newToken, user: authenticatedUser } = authData;
    localStorage.setItem(TOKEN_STORAGE_KEY, newToken);
    setToken(newToken);
    setUser(authenticatedUser);
    setSessionMessage('');
  }, []);

  const login = useCallback(
    async (credentials) => {
      const response = await loginRequest(credentials);
      establishSession(response.data);
      return response;
    },
    [establishSession]
  );

  const register = useCallback(
    async (details) => {
      const response = await registerRequest(details);
      if (response.data?.token && response.data?.user) {
        establishSession(response.data);
      }
      return response;
    },
    [establishSession]
  );

  const logout = useCallback(() => {
    clearSession();
    setSessionMessage('');
  }, [clearSession]);

  const clearSessionMessage = useCallback(() => {
    setSessionMessage('');
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(user && token),
      isInitializing,
      sessionMessage,
      clearSessionMessage,
      login,
      register,
      logout,
    }),
    [
      user,
      token,
      isInitializing,
      sessionMessage,
      clearSessionMessage,
      login,
      register,
      logout,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
