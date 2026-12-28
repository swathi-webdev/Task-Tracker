import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { TOKEN_STORAGE_KEY } from '../services/api';
import {
  getCurrentUser,
  loginUser as loginRequest,
  registerUser as registerRequest,
} from '../services/authService';

const USER_STORAGE_KEY = 'taskflow_user';
const EXPIRES_AT_STORAGE_KEY = 'taskflow_expires_at';
const ONE_DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Safely decodes the JWT `exp` claim (in milliseconds), falling back to 24 hours.
 */
function getTokenExpiryMs(jwtToken) {
  try {
    const payloadPart = jwtToken.split('.')[1];
    if (!payloadPart) {
      return Date.now() + ONE_DAY_MS;
    }
    const base64 = payloadPart.replace(/-/g, '+').replace(/_/g, '/');
    const decoded = JSON.parse(atob(base64));
    if (typeof decoded.exp === 'number') {
      return decoded.exp * 1000;
    }
  } catch {
    // Fall back to 1-day duration if token payload cannot be decoded client-side
  }
  return Date.now() + ONE_DAY_MS;
}

function readStoredUser() {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function readStoredExpiry() {
  const raw = localStorage.getItem(EXPIRES_AT_STORAGE_KEY);
  const parsed = raw ? Number(raw) : NaN;
  return Number.isFinite(parsed) ? parsed : null;
}

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => {
    const storedToken = localStorage.getItem(TOKEN_STORAGE_KEY);
    const storedExpiry = readStoredExpiry();
    if (storedToken && storedExpiry && Date.now() >= storedExpiry) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      localStorage.removeItem(USER_STORAGE_KEY);
      localStorage.removeItem(EXPIRES_AT_STORAGE_KEY);
      return null;
    }
    return storedToken;
  });

  const [user, setUser] = useState(() => (token ? readStoredUser() : null));
  const [expiresAt, setExpiresAt] = useState(() => (token ? readStoredExpiry() : null));
  const [isInitializing, setIsInitializing] = useState(() =>
    Boolean(token && !readStoredUser())
  );
  const [sessionMessage, setSessionMessage] = useState('');

  const clearSession = useCallback((message = '') => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    localStorage.removeItem(EXPIRES_AT_STORAGE_KEY);
    setToken(null);
    setUser(null);
    setExpiresAt(null);
    if (message) {
      setSessionMessage(message);
    }
  }, []);

  // Verify token against the backend on mount, preserving the 1-day session across transient offline states
  useEffect(() => {
    let isMounted = true;

    const verifySession = async () => {
      if (!token) {
        if (isMounted) {
          setIsInitializing(false);
        }
        return;
      }

      const activeExpiry = expiresAt ?? getTokenExpiryMs(token);
      if (Date.now() >= activeExpiry) {
        if (isMounted) {
          clearSession('Your 1-day session has expired. Please log in again.');
          setIsInitializing(false);
        }
        return;
      }

      try {
        const response = await getCurrentUser();
        if (isMounted) {
          const verifiedUser = response.data.user;
          setUser(verifiedUser);
          localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(verifiedUser));
          if (!expiresAt) {
            localStorage.setItem(EXPIRES_AT_STORAGE_KEY, String(activeExpiry));
            setExpiresAt(activeExpiry);
          }
        }
      } catch (error) {
        const status = error.response?.status;
        if (isMounted && status === 401) {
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
  }, [token, expiresAt, clearSession]);

  // Automatically log out if an open tab reaches the 1-day expiration timestamp
  useEffect(() => {
    if (!token || !expiresAt) {
      return undefined;
    }

    const remainingMs = expiresAt - Date.now();
    if (remainingMs <= 0) {
      clearSession('Your 1-day session has expired. Please log in again.');
      return undefined;
    }

    const timer = setTimeout(() => {
      clearSession('Your 1-day session has expired. Please log in again.');
    }, remainingMs);

    return () => clearTimeout(timer);
  }, [token, expiresAt, clearSession]);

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
    const expiryMs = getTokenExpiryMs(newToken);
    localStorage.setItem(TOKEN_STORAGE_KEY, newToken);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(authenticatedUser));
    localStorage.setItem(EXPIRES_AT_STORAGE_KEY, String(expiryMs));
    setToken(newToken);
    setUser(authenticatedUser);
    setExpiresAt(expiryMs);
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
