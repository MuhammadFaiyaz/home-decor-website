import axios from "axios";

const baseURL = import.meta.env.VITE_API_URL || "/api/v1";

// Access token lives in memory only (never localStorage)
let accessToken = null;
let onAuthFailure = null; // set by AuthContext

export const setAccessToken = (token) => {
  accessToken = token;
};
export const getAccessToken = () => accessToken;
export const setAuthFailureHandler = (fn) => {
  onAuthFailure = fn;
};

const api = axios.create({
  baseURL,
  withCredentials: true, // send cookies with requests
  timeout: 15000, // 15 seconds
});

// A separate instance for refresh, so it never triggers the interceptor below
const refreshClient = axios.create({
  baseURL,
  withCredentials: true,
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

/**
 One shared refresh promise: parallel 401s wait for the same refresh,
 otherwise the second call would look like token reuse and log everyone out
 */
let refreshPromise = null;

export const refreshAccessToken = () => {
  if (!refreshPromise) {
    refreshPromise = refreshClient
      .post("/auth/refresh")
      .then((res) => {
        accessToken = res.data.data.accessToken;
        return accessToken;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
};

// Auth routes where a 401 means "wrong credentials", not "token expired"
const NO_REFRESH_URLS = [
  "/auth/login",
  "/auth/register",
  "/auth/refresh",
  "/auth/logout",
  "/auth/forgot-password",
  "/auth/reset-password",
  "/auth/verify-email",
];

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const status = error.response?.status;
    const skip = NO_REFRESH_URLS.some((u) => original?.url?.includes(u));

    if (status === 401 && original && !original._retry && !skip) {
      original._retry = true; //retry only once, not infinite loop
      try {
        const token = await refreshAccessToken();
        original.headers.Authorization = `Bearer ${token}`;
        return api(original);
      } catch (refreshError) {
        accessToken = null;
        if (onAuthFailure) onAuthFailure();
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);

// Turns any axios error into { message, errors } for the UI
export const parseAxiosError = (error) => {
  const data = error.response?.data;
  if (data) return { message: data.message, errors: data.errors || [] };
  if (error.code === "ECONNABORTED") {
    return { message: "Request timed out. Please try again.", errors: [] };
  }

  return {
    message: "Cannot reach the server. Check your connection.",
    errors: [],
  };
};

export default api;
