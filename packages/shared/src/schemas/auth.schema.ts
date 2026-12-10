import { z } from 'zod';

export const registerSchema = z.object({
  email: z.string().trim().email('Email không hợp lệ').toLowerCase(),
  username: z
    .string()
    .trim()
    .min(3, 'Username phải có ít nhất 3 ký tự')
    .max(30, 'Username tối đa 30 ký tự')
    .regex(/^[a-zA-Z0-9_]+$/, 'Username chỉ gồm chữ, số và dấu gạch dưới'),
  displayName: z
    .string()
    .trim()
    .min(2, 'Tên hiển thị phải có ít nhất 2 ký tự')
    .max(50, 'Tên hiển thị tối đa 50 ký tự'),
  password: z
    .string()
    .min(8, 'Mật khẩu phải có ít nhất 8 ký tự')
    .max(72, 'Mật khẩu tối đa 72 ký tự'),
});

export const loginSchema = z.object({
  emailOrUsername: z.string().trim().min(1, 'Vui lòng nhập email hoặc username'),
  password: z.string().min(1, 'Vui lòng nhập mật khẩu'),
});

export const googleLoginSchema = z.object({
  idToken: z.string().min(1, 'Thiếu Google ID token'),
});

export const verifyEmailSchema = z.object({
  token: z.string().min(1, 'Thiếu mã xác thực'),
});

export const resendVerificationSchema = z.object({
  email: z.string().trim().email('Email không hợp lệ').toLowerCase(),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Email không hợp lệ').toLowerCase(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Thiếu mã đặt lại mật khẩu'),
  newPassword: z
    .string()
    .min(8, 'Mật khẩu mới phải có ít nhất 8 ký tự')
    .max(72, 'Mật khẩu mới tối đa 72 ký tự'),
});

export const updateProfileSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(2, 'Tên hiển thị phải có ít nhất 2 ký tự')
    .max(50, 'Tên hiển thị tối đa 50 ký tự')
    .optional(),
  avatarUrl: z.string().trim().url('URL ảnh đại diện không hợp lệ').nullable().optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type GoogleLoginInput = z.infer<typeof googleLoginSchema>;
export type VerifyEmailInput = z.infer<typeof verifyEmailSchema>;
export type ResendVerificationInput = z.infer<typeof resendVerificationSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
