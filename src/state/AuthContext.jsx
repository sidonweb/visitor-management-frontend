import { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("vms_token"));
  const [host, setHost] = useState(() => {
    const raw = localStorage.getItem("vms_host");
    return raw ? JSON.parse(raw) : null;
  });

  const login = (newToken, hostData) => {
    setToken(newToken);
    setHost(hostData);
    localStorage.setItem("vms_token", newToken);
    localStorage.setItem("vms_host", JSON.stringify(hostData));
  };

  const logout = () => {
    setToken(null);
    setHost(null);
    localStorage.removeItem("vms_token");
    localStorage.removeItem("vms_host");
  };

  useEffect(() => {
    // could validate token here if needed
  }, []);

  return (
    <AuthContext.Provider value={{ token, host, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
