import {
  AuthSessionData,
  AuthUser,
  ForgotPasswordInput,
  GoogleLoginInput,
  LoginInput,
  RegisterInput,
  ResendVerificationInput,
  ResetPasswordInput,
  UpdateProfileInput,
  VerifyEmailInput,
} from '@moviehub/shared';
import { apiClient } from '@/lib/api-client';

export const authKeys = {
  all: ['auth'] as const,
  me: () => [...authKeys.all, 'me'] as const,
};

export const authApi = {
  register: async (input: RegisterInput) => {
    const res = await apiClient.post<AuthSessionData>('/auth/register', input);
    return res.data;
  },
  login: async (input: LoginInput) => {
    const res = await apiClient.post<AuthSessionData>('/auth/login', input);
    return res.data;
  },
  googleLogin: async (input: GoogleLoginInput) => {
    const res = await apiClient.post<AuthSessionData>('/auth/google', input);
    return res.data;
  },
  refresh: async () => {
    const res = await apiClient.post<AuthSessionData>('/auth/refresh', undefined, {
      skipAuthRefresh: true,
    });
    return res.data;
  },
  logout: async () => {
    const res = await apiClient.post<{ loggedOut: boolean }>('/auth/logout');
    return res.data;
  },
  verifyEmail: async (input: VerifyEmailInput) => {
    const res = await apiClient.post<{ verified: boolean }>('/auth/verify-email', input);
    return res.data;
  },
  resendVerification: async (input: ResendVerificationInput) => {
    const res = await apiClient.post<{ sent: boolean }>('/auth/resend-verification', input);
    return res.data;
  },
  forgotPassword: async (input: ForgotPasswordInput) => {
    const res = await apiClient.post<{ sent: boolean }>('/auth/forgot-password', input);
    return res.data;
  },
  resetPassword: async (input: ResetPasswordInput) => {
    const res = await apiClient.post<{ reset: boolean }>('/auth/reset-password', input);
    return res.data;
  },
  getMe: async () => {
    const res = await apiClient.get<AuthUser>('/users/me');
    return res.data;
  },
  updateMe: async (input: UpdateProfileInput) => {
    const res = await apiClient.patch<AuthUser>('/users/me', input);
    return res.data;
  },
};
