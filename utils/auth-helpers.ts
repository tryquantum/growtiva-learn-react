const AUTH_TOKEN_KEY = 'growtiva_auth_token';
const REFRESH_TOKEN_KEY = 'growtiva_refresh_token';

// Check if we're in a browser environment
const isBrowser = typeof window !== 'undefined';

export const getAuthToken = (): string | null => {
  if (!isBrowser) return null;
  return localStorage.getItem(AUTH_TOKEN_KEY);
};

export const setAuthToken = (token: string): void => {
  if (!isBrowser) return;
  localStorage.setItem(AUTH_TOKEN_KEY, token);
};

export const removeAuthToken = (): void => {
  if (!isBrowser) return;
  localStorage.removeItem(AUTH_TOKEN_KEY);
};

export const getRefreshToken = (): string | null => {
  if (!isBrowser) return null;
  return localStorage.getItem(REFRESH_TOKEN_KEY);
};

export const setRefreshToken = (token: string): void => {
  if (!isBrowser) return;
  localStorage.setItem(REFRESH_TOKEN_KEY, token);
};

export const removeRefreshToken = (): void => {
  if (!isBrowser) return;
  localStorage.removeItem(REFRESH_TOKEN_KEY);
};

export const clearAuthTokens = (): void => {
  removeAuthToken();
  removeRefreshToken();
};

export const isTokenExpired = (token: string): boolean => {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const expirationTime = payload.exp * 1000; // Convert to milliseconds
    return Date.now() >= expirationTime;
  } catch (error) {
    // If token is malformed, consider it expired
    return true;
  }
};
