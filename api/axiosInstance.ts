import axios from "axios";
export const BASE_URL = "https://pave-uuh6.onrender.com";
import { clearAuthSession, getAuthToken } from "./session";

const PUBLIC_AUTH_PATHS = [
  "/api/v1/auth/login",
  "/api/v1/auth/completeRegistration",
  "/api/v1/auth/forgotPassword",
  "/api/v1/auth/resetPassword",
];

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 60_000,
  headers: { "Content-Type": "application/json" },
});

axiosInstance.interceptors.request.use(async (config) => {
  const url = config.url ?? "";
  const isPublicAuth = PUBLIC_AUTH_PATHS.some((path) => url.endsWith(path));
  if (!isPublicAuth) {
    const token = await getAuthToken();
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let signingOut = false;
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const url = error?.config?.url ?? "";
    const isPublicAuth = PUBLIC_AUTH_PATHS.some((path) => url.endsWith(path));
    if (error?.response?.status === 401 && !isPublicAuth && !signingOut) {
      if (url.endsWith("/api/v1/pin/verify-pin")) {
        // A rejected PIN can be 401 while the bearer token is still valid.
        // Revalidate the session so only an expired login token signs out.
        try {
          await axiosInstance.get("/api/v1/auth/getProfile");
        } catch {
          // getProfile's own 401 handler clears an expired session.
        }
      } else {
        signingOut = true;
        try {
          await clearAuthSession();
        } finally {
          signingOut = false;
        }
      }
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;
