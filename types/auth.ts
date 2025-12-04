export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  avatar?: string;
  onboardingCompleted: boolean;
  createdAt: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  user: User;
  authToken: string;
  refreshToken: string;
}

export interface SignupResponse {
  success: boolean;
  message: string;
  user: User;
  authToken: string;
  refreshToken: string;
}

export interface VerifyEmailResponse {
  success: boolean;
  message: string;
  user: User;
}

export interface RefreshTokenResponse {
  success: boolean;
  authToken: string;
  refreshToken: string;
}

export interface AuthMeResponse {
  success: boolean;
  user: User;
}
