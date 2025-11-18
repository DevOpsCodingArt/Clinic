"use client";

import { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Check if user is logged in on mount
    const token = localStorage.getItem("authToken");

    if (token) {
      // Verify JWT token via API
      fetch("/api/auth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.valid) {
            setUser({
              id: data.payload.userId,
              email: data.payload.email,
              name: data.payload.name,
              role: data.payload.role,
            });
          } else {
            // Token expired or invalid, clear storage
            localStorage.removeItem("authToken");
            document.cookie =
              "authToken=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT";
          }
          setLoading(false);
        })
        .catch(() => {
          localStorage.removeItem("authToken");
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (data.success && data.token) {
        // Store token
        localStorage.setItem("authToken", data.token);

        // Set cookie for additional security
        document.cookie = `authToken=${data.token}; path=/; max-age=86400; SameSite=Strict`;

        setUser(data.user);
        return { success: true };
      } else {
        return {
          success: false,
          error: data.error || "Invalid email or password",
          rateLimited: data.rateLimited,
        };
      }
    } catch (error) {
      return {
        success: false,
        error: "An error occurred during login. Please try again.",
      };
    }
  };

  const logout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("userData");

    // Remove cookie
    document.cookie =
      "authToken=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT";

    setUser(null);
    router.push("/login");
  };

  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider
      value={{ user, login, logout, isAuthenticated, loading }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
