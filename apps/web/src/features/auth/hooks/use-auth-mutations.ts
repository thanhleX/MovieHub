'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ApiClientError } from '@/lib/api-client';
import { useAuth } from '@/providers/auth-provider';
import { authApi, authKeys } from '../api/auth.api';

function getErrorMessage(error: unknown, fallback: string) {
  if (error instanceof ApiClientError) {
    return error.message;
  }
  return error instanceof Error ? error.message : fallback;
}

export function useLoginMutation() {
  const { setSession } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authApi.login,
    onSuccess: (data) => {
      setSession(data.user, data.accessToken);
      queryClient.setQueryData(authKeys.me(), data.user);
      toast.success('Đăng nhập thành công');
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, 'Đăng nhập thất bại'));
    },
  });
}

export function useRegisterMutation() {
  const { setSession } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authApi.register,
    onSuccess: (data) => {
      setSession(data.user, data.accessToken);
      queryClient.setQueryData(authKeys.me(), data.user);
      toast.success('Đăng ký thành công! Vui lòng kiểm tra email để xác thực tài khoản.');
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, 'Đăng ký thất bại'));
    },
  });
}

export function useGoogleLoginMutation() {
  const { setSession } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authApi.googleLogin,
    onSuccess: (data) => {
      setSession(data.user, data.accessToken);
      queryClient.setQueryData(authKeys.me(), data.user);
      toast.success('Đăng nhập Google thành công');
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, 'Đăng nhập Google thất bại'));
    },
  });
}

export function useLogoutMutation() {
  const { clearSession } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authApi.logout,
    onSuccess: () => {
      clearSession();
      queryClient.removeQueries({ queryKey: authKeys.all });
      toast.success('Đã đăng xuất');
    },
    onError: () => {
      clearSession();
      queryClient.removeQueries({ queryKey: authKeys.all });
    },
  });
}

export function useVerifyEmailMutation() {
  const { user, setSession } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authApi.verifyEmail,
    onSuccess: async () => {
      if (user) {
        const updated = await authApi.getMe().catch(() => ({ ...user, isEmailVerified: true }));
        queryClient.setQueryData(authKeys.me(), updated);
        setSession(updated, null);
      }
      await queryClient.invalidateQueries({ queryKey: authKeys.me() });
      toast.success('Xác thực email thành công');
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, 'Xác thực email thất bại'));
    },
  });
}

export function useResendVerificationMutation() {
  return useMutation({
    mutationFn: authApi.resendVerification,
    onSuccess: () => {
      toast.success('Đã gửi lại email xác thực. Vui lòng kiểm tra hộp thư.');
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, 'Không thể gửi lại email xác thực'));
    },
  });
}

export function useForgotPasswordMutation() {
  return useMutation({
    mutationFn: authApi.forgotPassword,
    onSuccess: () => {
      toast.success('Nếu email tồn tại, hướng dẫn đặt lại mật khẩu đã được gửi.');
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, 'Không thể gửi yêu cầu đặt lại mật khẩu'));
    },
  });
}

export function useResetPasswordMutation() {
  return useMutation({
    mutationFn: authApi.resetPassword,
    onSuccess: () => {
      toast.success('Đặt lại mật khẩu thành công. Vui lòng đăng nhập lại.');
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, 'Đặt lại mật khẩu thất bại'));
    },
  });
}

export function useUpdateProfileMutation() {
  const { updateUser } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authApi.updateMe,
    onSuccess: (updatedUser) => {
      updateUser(updatedUser);
      queryClient.setQueryData(authKeys.me(), updatedUser);
      toast.success('Cập nhật hồ sơ thành công');
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, 'Cập nhật hồ sơ thất bại'));
    },
  });
}
