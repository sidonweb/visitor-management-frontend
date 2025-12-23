import axios from "axios";
import { useAuth } from "../state/AuthContext.jsx";

// base instance
export const api = axios.create({
  baseURL: "http://localhost:5000/api",
  withCredentials: false,
});

// hook to attach token
export function useAuthorizedApi() {
  const { token, logout } = useAuth();

  const instance = axios.create({
    baseURL: "http://localhost:5000/api",
  });

  instance.interceptors.request.use((config) => {
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });

  instance.interceptors.response.use(
    (res) => res,
    (err) => {
      if (err.response?.status === 401) {
        logout();
      }
      return Promise.reject(err);
    }
  );

  return instance;
}
