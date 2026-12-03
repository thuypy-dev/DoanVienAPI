'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import type { User, LoginResponse } from '../types';
import { authApi } from '../api/authApi';
import { sinhVienApi } from '../api/sinhVienApi';

interface AuthContextType {
  user: User | null;
  token: string | null;
  role: 'Admin' | 'SinhVien' | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (username: string, password: string) => Promise<LoginResponse>;
  loginWithGoogle: (idToken: string) => Promise<LoginResponse>;
  logout: () => void;
  refreshProfile: () => Promise<void>;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Load non-sensitive display user from localStorage on client mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token'); // Clean up legacy token storage
      const savedUser = localStorage.getItem('user');
      if (savedUser) {
        try {
          setUser(JSON.parse(savedUser));
        } catch {
          localStorage.removeItem('user');
        }
      }
    }
  }, []);

  const isCadre = user?.chucVuDoan && ['BiThu', 'PhoBiThu', 'CanBoPhongTrao', 'PhongTrao', 'ThuQuy', 'TaiChinh', 'CanBoVanPhong', 'VanPhongDoan', 'UyVienBCH'].includes(user.chucVuDoan);
  const role: 'Admin' | 'SinhVien' | null = user?.role || (user?.mssv === 'ADMIN' || isCadre ? 'Admin' : (user ? 'SinhVien' : null));
  const isAuthenticated = !!user;
  const isAdmin = role === 'Admin';

  const refreshProfile = async () => {
    if (!user) return;
    try {
      if (user.role === 'SinhVien' || user.mssv !== 'ADMIN') {
        const profile = await sinhVienApi.getMe();
        const hasAdminRole = profile.chucVuDoan && ['BiThu', 'PhoBiThu', 'CanBoPhongTrao', 'PhongTrao', 'ThuQuy', 'TaiChinh', 'CanBoVanPhong', 'VanPhongDoan', 'UyVienBCH'].includes(profile.chucVuDoan);
        const updated: User = { 
          ...profile, 
          role: hasAdminRole ? 'Admin' : 'SinhVien',
          chucVuDoan: profile.chucVuDoan 
        };
        setUser(updated);
        localStorage.setItem('user', JSON.stringify(updated));
      }
    } catch {
      // Token expired or invalid
    }
  };

  useEffect(() => {
    if (user && user.mssv !== 'ADMIN') {
      refreshProfile().finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [user?.mssv]);

  const login = async (username: string, password: string): Promise<LoginResponse> => {
    const data = await authApi.login(username, password);
    setToken(null);

    const hasCadreRole = data.chucVuDoan && ['BiThu', 'PhoBiThu', 'CanBoPhongTrao', 'PhongTrao', 'ThuQuy', 'TaiChinh', 'CanBoVanPhong', 'VanPhongDoan', 'UyVienBCH'].includes(data.chucVuDoan);
    const detectedRole: 'Admin' | 'SinhVien' = data.role === 'Admin' || username === 'admin' || hasCadreRole ? 'Admin' : 'SinhVien';
    const newUser: User = {
      mssv: data.mssv || username,
      hoTen: data.hoTen || (detectedRole === 'Admin' ? 'Quản Trị Viên' : username),
      lop: data.lop,
      role: detectedRole,
      chucVuDoan: data.chucVuDoan || (username === 'admin' ? 'BiThu' : undefined),
    };

    setUser(newUser);
    localStorage.setItem('user', JSON.stringify(newUser));
    return data;
  };

  const loginWithGoogle = async (idToken: string): Promise<LoginResponse> => {
    const data = await authApi.googleLogin(idToken);
    setToken(null);

    const hasCadreRole = data.chucVuDoan && ['BiThu', 'PhoBiThu', 'CanBoPhongTrao', 'PhongTrao', 'ThuQuy', 'TaiChinh', 'CanBoVanPhong', 'VanPhongDoan', 'UyVienBCH'].includes(data.chucVuDoan);
    const detectedRole: 'Admin' | 'SinhVien' = data.role === 'Admin' || hasCadreRole ? 'Admin' : 'SinhVien';
    const newUser: User = {
      mssv: data.mssv || 'GOOGLE_USER',
      hoTen: data.hoTen || 'Sinh viên',
      lop: data.lop,
      role: detectedRole,
      chucVuDoan: data.chucVuDoan,
    };

    setUser(newUser);
    localStorage.setItem('user', JSON.stringify(newUser));
    return data;
  };

  const logout = () => {
    authApi.logout().catch(() => {});
    setUser(null);
    setToken(null);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        role,
        isAuthenticated,
        isAdmin,
        login,
        loginWithGoogle,
        logout,
        refreshProfile,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
