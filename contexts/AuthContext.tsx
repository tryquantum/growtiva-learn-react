'use client';

import React, { createContext, useState, useEffect, useCallback } from 'react';
import type {
  User,
  LoginResponse,
  SignupResponse,
  VerifyEmailResponse,
  RefreshTokenResponse,
  AuthMeResponse,
} from '@/types/auth';
import {
  getAuthToken,
  setAuthToken,
  getRefreshToken,
  setRefreshToken,
  clearAuthTokens,
  isTokenExpired,
} from '@/utils/auth-helpers';

const API_BASE_URL = 'http://localhost:3001';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  authToken: string | null;
  refreshToken: string | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, firstName: string, lastName: string) => Promise<void>;
  logout: () => Promise<void>;
  verifyEmail: (token: string) => Promise<void>;
  refreshAuthToken: () => Promise<void>;
  checkAuthStatus: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authToken, setAuthTokenState] = useState<string | null>(null);
  const [refreshTokenState, setRefreshTokenState] = useState<string | null>(null);

  const isAuthenticated = !!user && !!authToken;

  // Refresh auth token
  const refreshAuthToken = useCallback(async () => {
    const currentRefreshToken = getRefreshToken();

    if (!currentRefreshToken) {
      throw new Error('No refresh token available');
    }

    try {
      const response = await fetch(`${API_BASE_URL}/auth/refresh-token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refreshToken: currentRefreshToken }),
      });

      if (!response.ok) {
        throw new Error('Failed to refresh token');
      }

      const data: RefreshTokenResponse = await response.json();

      if (data.success) {
        setAuthToken(data.authToken);
        setRefreshToken(data.refreshToken);
        setAuthTokenState(data.authToken);
        setRefreshTokenState(data.refreshToken);
      } else {
        throw new Error('Token refresh failed');
      }
    } catch (error) {
      clearAuthTokens();
      setUser(null);
      setAuthTokenState(null);
      setRefreshTokenState(null);
      throw error;
    }
  }, []);

  // Check auth status
  const checkAuthStatus = useCallback(async () => {
    const token = getAuthToken();
    const refresh = getRefreshToken();

    if (!token || !refresh) {
      setIsLoading(false);
      return;
    }

    // Check if token is expired
    if (isTokenExpired(token)) {
      try {
        await refreshAuthToken();
      } catch (error) {
        setIsLoading(false);
        return;
      }
    }

    try {
      const response = await fetch(`${API_BASE_URL}/auth/me`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch user');
      }

      const data: AuthMeResponse = await response.json();

      if (data.success) {
        setUser(data.user);
        setAuthTokenState(token);
        setRefreshTokenState(refresh);
      } else {
        clearAuthTokens();
      }
    } catch (error) {
      clearAuthTokens();
      setUser(null);
      setAuthTokenState(null);
      setRefreshTokenState(null);
    } finally {
      setIsLoading(false);
    }
  }, [refreshAuthToken]);

  // Login
  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        throw new Error('Login failed');
      }

      const data: LoginResponse = await response.json();

      if (data.success) {
        setAuthToken(data.authToken);
        setRefreshToken(data.refreshToken);
        setUser(data.user);
        setAuthTokenState(data.authToken);
        setRefreshTokenState(data.refreshToken);
      } else {
        throw new Error(data.message || 'Login failed');
      }
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Signup
  const signup = async (
    email: string,
    password: string,
    firstName: string,
    lastName: string
  ) => {
    setIsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password, firstName, lastName }),
      });

      if (!response.ok) {
        throw new Error('Signup failed');
      }

      const data: SignupResponse = await response.json();

      if (data.success) {
        setAuthToken(data.authToken);
        setRefreshToken(data.refreshToken);
        setUser(data.user);
        setAuthTokenState(data.authToken);
        setRefreshTokenState(data.refreshToken);
      } else {
        throw new Error(data.message || 'Signup failed');
      }
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Logout
  const logout = async () => {
    try {
      const token = getAuthToken();

      if (token) {
        await fetch(`${API_BASE_URL}/auth/logout`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
        });
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      clearAuthTokens();
      setUser(null);
      setAuthTokenState(null);
      setRefreshTokenState(null);
    }
  };

  // Verify email
  const verifyEmail = async (token: string) => {
    setIsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/auth/verify-email`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token }),
      });

      if (!response.ok) {
        throw new Error('Email verification failed');
      }

      const data: VerifyEmailResponse = await response.json();

      if (data.success) {
        setUser(data.user);
      } else {
        throw new Error(data.message || 'Email verification failed');
      }
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Check auth status on mount
  useEffect(() => {
    checkAuthStatus();
  }, [checkAuthStatus]);

  const value: AuthContextType = {
    user,
    isAuthenticated,
    isLoading,
    authToken,
    refreshToken: refreshTokenState,
    login,
    signup,
    logout,
    verifyEmail,
    refreshAuthToken,
    checkAuthStatus,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
