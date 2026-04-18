import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";

interface User {
  name: string;
  email: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  getUserByEmail: (email: string) => Promise<User>;
  isAuthenticated: boolean;
}

interface BackendUser {
  fullName: string;
  email: string;
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:9090";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const toUser = (backendUser: BackendUser): User => ({
  name: backendUser.fullName,
  email: backendUser.email,
});

const readErrorMessage = async (response: Response) => {
  try {
    const data = await response.json();
    return data.message || "Request failed";
  } catch {
    return "Request failed";
  }
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = async () => {
    const response = await fetch(`${API_BASE_URL}/auth/me`, {
      method: "GET",
      credentials: "include",
    });

    if (!response.ok) {
      setUser(null);
      return;
    }

    const data: BackendUser = await response.json();
    setUser(toUser(data));
  };

  useEffect(() => {
    const bootstrap = async () => {
      try {
        await refreshUser();
      } finally {
        setIsLoading(false);
      }
    };

    bootstrap();
  }, []);

  const login = async (email: string, password: string) => {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      const message = await readErrorMessage(response);
      throw new Error(message || "Login failed");
    }

    await refreshUser();
  };

  const register = async (name: string, email: string, password: string) => {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ fullName: name, email, password }),
    });

    if (!response.ok) {
      const message = await readErrorMessage(response);
      throw new Error(message || "Registration failed");
    }
  };

  const logout = async () => {
    try {
      await fetch(`${API_BASE_URL}/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
    } finally {
      setUser(null);
    }
  };

  const getUserByEmail = async (email: string): Promise<User> => {
    const response = await fetch(`${API_BASE_URL}/auth/users/email/${encodeURIComponent(email)}`, {
      method: "GET",
      credentials: "include",
    });

    if (!response.ok) {
      const message = await readErrorMessage(response);
      throw new Error(message || "Unable to fetch user");
    }

    const data: BackendUser = await response.json();
    return toUser(data);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        login,
        register,
        logout,
        refreshUser,
        getUserByEmail,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
