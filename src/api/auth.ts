import type { ApiResponse, AuthSessionData } from '../types/api';
import { apiClient } from './client';

export async function login(email: string, password: string) {
  const { data } = await apiClient.post<ApiResponse<AuthSessionData>>('/auth/login', {
    email,
    password,
  });
  return data;
}

export async function googleAuth(id_token: string) {
  const { data } = await apiClient.post<ApiResponse<AuthSessionData>>('/auth/google', {
    id_token,
  });
  return data;
}

export async function register(email: string, password: string) {
  const { data } = await apiClient.post<ApiResponse<{ userId: string | number; email: string }>>(
    '/auth/register',
    { email, password }
  );
  return data;
}

export async function verifyRegistrationOtp(email: string, otp: string) {
  const { data } = await apiClient.post<ApiResponse<AuthSessionData>>('/auth/verify-registration-otp', {
    email,
    otp,
  });
  return data;
}

export async function resendRegistrationOtp(email: string) {
  const { data } = await apiClient.post<ApiResponse<{ email: string }>>('/auth/resend-registration-otp', {
    email,
  });
  return data;
}

export async function forgotPassword(email: string) {
  const { data } = await apiClient.post<ApiResponse<{ email: string }>>('/auth/forgot-password', {
    email,
  });
  return data;
}

export async function verifyForgotPasswordOtp(email: string, otp: string) {
  const { data } = await apiClient.post<ApiResponse<{ token: string; email: string }>>(
    '/auth/verify-forgot-password-otp',
    { email, otp }
  );
  return data;
}

export async function resendForgotPasswordOtp(email: string) {
  const { data } = await apiClient.post<ApiResponse<{ email: string }>>('/auth/resend-forgot-password-otp', {
    email,
  });
  return data;
}

export async function resetPassword(token: string, new_password: string, confirm_password: string) {
  const { data } = await apiClient.post<ApiResponse>('/auth/reset-password', {
    token,
    new_password,
    confirm_password,
  });
  return data;
}

export async function changePassword(
  current_password: string,
  new_password: string,
  confirm_password: string
) {
  const { data } = await apiClient.post<ApiResponse>('/auth/change-password', {
    current_password,
    new_password,
    confirm_password,
  });
  return data;
}

export async function logout(refreshToken: string, accessToken?: string | null) {
  const { data } = await apiClient.post<ApiResponse>('/auth/logout', {
    refreshToken,
    ...(accessToken ? { accessToken } : {}),
  });
  return data;
}