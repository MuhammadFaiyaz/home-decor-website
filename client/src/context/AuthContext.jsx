import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import { useQueryClient } from "@tanstack/react-query";

import {
  getMeRequest,
  loginRequest,
  logoutRequest,
  registerRequest,
} from "../api/auth.api.js";

import {
  refreshAccessToken,
  setAccessToken,
  setAuthFailureHandler,
} from "../api/axios.js";

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // true while restoring the session
  const queryClient  = useQueryClient()

  // Session restore on app load: refresh, then fetch the user
  useEffect(() => {
    let cancelled = false;

    const restore = async () => {
      try {
        await refreshAccessToken();
        const res = await getMeRequest();
        if (!cancelled) setUser(res.data.data.user);
      } catch {
        setUser(null); // No valid session: stay logged out
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    restore();
    return () => {
      cancelled = true;
    };
  }, []);

  // If a refresh fails later (session expired), log out locally
  useEffect(() => {
    setAuthFailureHandler(() => {
      setAccessToken(null);
      setUser(null);
      queryClient.clear()
    });
  }, [queryClient]);

  const login = useCallback(async (credentials) => {
    const res = await loginRequest(credentials);
    setAccessToken(res.data.data.accessToken);
    setUser(res.data.data.user);
    return res.data.data.user;
  }, []);

  const register = useCallback(async (data) => {
    const res = await registerRequest(data);
    return res.data; // user logs in afterwards (email verification comes in Step 9)
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutRequest();
    } finally {
      setAccessToken(null);
      setUser(null);
      queryClient.clear()
    }
  }, []);

  const refreshUser = useCallback(async()=>{
    const res = await getMeRequest();
    setUser(res.data.data.user);
  },[])
  const value = useMemo(
    ()=> ({user, loading, isAuthenticated: Boolean(user), login, logout, register,refreshUser}),
    [user, loading, login, logout, register, refreshUser]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

