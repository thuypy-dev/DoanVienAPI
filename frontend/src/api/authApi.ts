import axiosClient from './axiosClient';
import type { LoginResponse } from '../types';

export interface RegisterPayload {
  mssv: string;
  password: string;
  confirmPassword: string;
  hoTen: string;
  email?: string;
  lop?: string;
  khoa?: string;
}

export const authApi = {
  login: async (username: string, password: string): Promise<LoginResponse> => {
    const response = await axiosClient.post<LoginResponse>('/Auth/login', {
      username,
      password,
    });
    return response.data;
  },

  register: async (data: RegisterPayload) => {
    const response = await axiosClient.post('/Auth/register', data);
    return response.data;
  },

  // 1. Đổi mật khẩu
  changePassword: async (data: { oldPassword: string; newPassword: string; confirmPassword: string }) => {
    const response = await axiosClient.post<{ message: string }>('/Auth/change-password', data);
    return response.data;
  },

  // 2. Quên mật khẩu - gửi mã OTP
  forgotPassword: async (identifier: string) => {
    const response = await axiosClient.post<{ message: string; email: string; identifier: string }>('/Auth/forgot-password', {
      identifier,
    });
    return response.data;
  },

  // 3. Xác thực mã OTP
  verifyOtp: async (identifier: string, otpCode: string) => {
    const response = await axiosClient.post<{ success: boolean; message: string }>('/Auth/verify-otp', {
      identifier,
      otpCode,
    });
    return response.data;
  },

  // 4. Đặt lại mật khẩu mới
  resetPassword: async (data: { identifier: string; otpCode: string; newPassword: string; confirmPassword: string }) => {
    const response = await axiosClient.post<{ message: string }>('/Auth/reset-password', data);
    return response.data;
  },

  // 5. Đăng nhập bằng Google IdToken
  googleLogin: async (idToken: string): Promise<LoginResponse> => {
    const response = await axiosClient.post<LoginResponse>('/Auth/google-login', {
      idToken,
    });
    return response.data;
  },

  // 6. Làm mới Access Token bằng Refresh Token cookie
  refresh: async () => {
    const response = await axiosClient.post('/Auth/refresh');
    return response.data;
  },

  // 7. Đăng xuất và thu hồi Refresh Token
  logout: async () => {
    const response = await axiosClient.post('/Auth/logout');
    return response.data;
  },
};
