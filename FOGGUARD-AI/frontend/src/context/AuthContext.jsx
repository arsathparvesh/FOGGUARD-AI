
import React, {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

import { API_BASE_URL } from "../config";

// Read the expiry time (ms) from a JWT without verifying it
function getTokenExpiry(token) {
  try {
    const payload = JSON.parse(
      atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))
    );

    return payload.exp ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
}

function clearSession() {
  sessionStorage.removeItem("fogguardUser");
  sessionStorage.removeItem("fogguardToken");
}

// Drop an expired token before the app starts using it
function readStoredToken() {
  const stored = sessionStorage.getItem("fogguardToken");

  if (!stored) return null;

  const expiry = getTokenExpiry(stored);

  if (expiry && expiry <= Date.now()) {
    clearSession();
    return null;
  }

  return stored;
}

const AuthContext = createContext(null);

const API_URL = `${API_BASE_URL}/auth`;

export function AuthProvider({ children }) {

  const [token, setToken] = useState(() => readStoredToken());

  const [user, setUser] = useState(() => {
    if (!readStoredToken()) return null;

    try {
      return JSON.parse(
        sessionStorage.getItem("fogguardUser")
      );
    } catch {
      return null;
    }
  });

  // Automatically log out when the token expires
  useEffect(() => {
    if (!token) return undefined;

    const expiry = getTokenExpiry(token);

    if (!expiry) return undefined;

    const delay = Math.max(expiry - Date.now(), 0);

    // setTimeout cannot handle delays above ~24.8 days
    const timer = setTimeout(() => {
      clearSession();
      setUser(null);
      setToken(null);
    }, Math.min(delay, 2147483647));

    return () => clearTimeout(timer);
  }, [token]);

  // LOGIN
  const login = async (email, password) => {

    const response = await fetch(`${API_URL}/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        email,
        password
      })
    }).catch(() => {
      throw new Error(
        "Cannot reach the server. Please make sure the backend is running."
      );
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Login failed");
    }

    sessionStorage.setItem(
      "fogguardUser",
      JSON.stringify(result.user)
    );

    sessionStorage.setItem(
      "fogguardToken",
      result.token
    );

    setUser(result.user);
    setToken(result.token);

    return result.user;
  };

  // REGISTER
  const register = async (name, email, password) => {

    const response = await fetch(`${API_URL}/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        name,
        email,
        password
      })
    }).catch(() => {
      throw new Error(
        "Cannot reach the server. Please make sure the backend is running."
      );
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Registration failed");
    }

    return result;
  };

  // LOGOUT
  const logout = () => {

    clearSession();

    setUser(null);
    setToken(null);
  };

  // AUTHENTICATION DETAILS
  const value = {
    user,
    token,
    login,
    register,
    logout,
    isAuthenticated: Boolean(token && user),
    isAdmin: user?.role?.toLowerCase() === "admin"
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// CUSTOM HOOK
export function useAuth() {

  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
}

export default AuthContext;
