'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import Script from 'next/script';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { Lock, User, ArrowRight, ShieldAlert, ArrowLeft, Check } from 'lucide-react';
import BrandMark from '../../components/common/BrandMark';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [gsiReady, setGsiReady] = useState(false);
  const googleBtnRef = useRef<HTMLDivElement>(null);
  const { login, loginWithGoogle } = useAuth();
  const router = useRouter();
  const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  const handleGoogleCallback = useCallback(async (response: { credential?: string }) => {
    if (!response?.credential) {
      setError('Không nhận được mã xác thực từ Google.');
      return;
    }
    try {
      setSubmitting(true);
      setError(null);
      const res = await loginWithGoogle(response.credential);
      if (res.role === 'Admin') {
        router.push('/admin');
      } else {
        router.push('/portal');
      }
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        err.response?.data ||
        'Đăng nhập Google thất bại. Vui lòng kiểm tra email đã đăng ký trong hệ thống!'
      );
    } finally {
      setSubmitting(false);
    }
  }, [loginWithGoogle, router]);

  useEffect(() => {
    if (typeof window !== 'undefined' && (window as any).google?.accounts?.id) {
      setGsiReady(true);
    }
  }, []);

  useEffect(() => {
    if (!gsiReady || !googleClientId || !googleBtnRef.current) return;
    const googleAccounts = (window as any).google?.accounts?.id;
    if (!googleAccounts) return;

    googleAccounts.initialize({
      client_id: googleClientId,
      callback: handleGoogleCallback,
    });

    googleBtnRef.current.innerHTML = '';
    googleAccounts.renderButton(googleBtnRef.current, {
      theme: 'outline',
      size: 'large',
      width: googleBtnRef.current.offsetWidth || 360,
      text: 'signin_with',
      locale: 'vi',
    });
  }, [gsiReady, googleClientId, handleGoogleCallback]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      setError('Vui lòng nhập đầy đủ tài khoản và mật khẩu.');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);
      const res = await login(username, password);
      if (res.role === 'Admin') {
        router.push('/admin');
      } else {
        router.push('/portal');
      }
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        err.response?.data ||
        'Đăng nhập thất bại. Vui lòng kiểm tra lại tài khoản hoặc mật khẩu!'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#F7F7F5]">
      {/* Cột giới thiệu bên trái */}
      <div className="hidden lg:flex lg:col-span-5 bg-[#0A2540] bg-architectural-grid text-white p-10 flex-col justify-between border-r border-[#1A3A5C]">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#94A3B8] hover:text-white transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Quay về Trang Chủ</span>
          </Link>

          <div className="mt-12 flex items-center gap-3">
            <BrandMark className="h-11 w-11 shrink-0" />
            <div>
              <div className="font-extrabold text-lg tracking-tight">ĐOÀN THANH NIÊN</div>
              <div className="text-xs text-[#94A3B8]">Hệ thống Quản lý Đoàn viên &amp; Phong trào</div>
            </div>
          </div>

          <h1 className="mt-10 text-3xl font-extrabold leading-tight tracking-tight">
            Nền tảng nghiệp vụ Đoàn số hóa tập trung
          </h1>
          <p className="mt-3 text-sm text-[#CBD5E1] leading-relaxed">
            Đồng bộ dữ liệu thời gian thực giữa Cán bộ Quản trị, Cổng Web Sinh viên và Ứng dụng Android.
          </p>

          <ul className="mt-8 space-y-3 text-xs text-[#E2E8F0]">
            <li className="flex items-center gap-2.5">
              <Check className="h-4 w-4 text-emerald-400 shrink-0" />
              <span>Đăng ký hoạt động &amp; Điểm danh QR tích lũy điểm rèn luyện</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Check className="h-4 w-4 text-emerald-400 shrink-0" />
              <span>Đóng đoàn phí trực tuyến, theo dõi sổ đoàn &amp; xếp loại cuối năm</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Check className="h-4 w-4 text-emerald-400 shrink-0" />
              <span>Lưu trữ và xác thực Giấy chứng nhận điện tử bằng mã QR</span>
            </li>
          </ul>
        </div>

        <div className="pt-6 border-t border-white/10 font-mono-num text-[11px] text-[#94A3B8] flex items-center justify-between">
          <span>Đoàn TNCS Hồ Chí Minh</span>
          <span>&copy; {new Date().getFullYear()}</span>
        </div>
      </div>

      {/* Form đăng nhập */}
      <div className="lg:col-span-7 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-md">
          <div className="lg:hidden mb-6 flex items-center justify-between">
            <Link href="/" className="inline-flex items-center gap-2 text-sm font-bold text-[#0A2540]">
              <BrandMark className="h-8 w-8" />
              <span>Đoàn Thanh Niên</span>
            </Link>
            <Link href="/" className="text-xs font-semibold text-[#5A606B] hover:text-[#141619]">
              Trang chủ
            </Link>
          </div>

          <div className="rounded-lg border border-[#E4E4E0] bg-white p-7 sm:p-8">
            <div className="mb-6">
              <span className="font-mono-num text-[11px] font-bold uppercase tracking-wider text-[#0047AB]">
                Xác thực tài khoản
              </span>
              <h2 className="text-2xl font-extrabold text-[#141619] mt-0.5">Đăng Nhập</h2>
              <p className="text-xs text-[#5A606B] mt-1">
                Sử dụng Mã số sinh viên hoặc tài khoản Cán bộ Đoàn để tiếp tục
              </p>
            </div>

            {error && (
              <div className="mb-5 flex items-start gap-2.5 rounded-md bg-rose-50 border border-rose-200 p-3 text-xs font-semibold text-rose-800">
                <ShieldAlert className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
                <span>{typeof error === 'string' ? error : JSON.stringify(error)}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} autoComplete="off" className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5A606B] mb-1.5">
                  Tài khoản / MSSV
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-2.5 h-4 w-4 text-[#94A3B8]" />
                  <input
                    type="text"
                    name="username"
                    autoComplete="off"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Nhập MSSV hoặc tên đăng nhập"
                    className="w-full rounded-md border border-[#D4D4CE] bg-white py-2 pl-9 pr-3 text-sm text-[#141619] placeholder-[#94A3B8] focus:border-[#0047AB] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5A606B]">
                    Mật khẩu
                  </label>
                  <Link
                    href="/forgot-password"
                    className="text-xs font-semibold text-[#0047AB] hover:text-[#003A8C] transition"
                  >
                    Quên mật khẩu?
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 h-4 w-4 text-[#94A3B8]" />
                  <input
                    type="password"
                    name="password"
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Nhập mật khẩu"
                    className="w-full rounded-md border border-[#D4D4CE] bg-white py-2 pl-9 pr-3 text-sm text-[#141619] placeholder-[#94A3B8] focus:border-[#0047AB] focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full flex items-center justify-center gap-2 rounded-md bg-[#0047AB] py-2.5 text-sm font-semibold text-white hover:bg-[#003A8C] transition disabled:opacity-70 mt-2 cursor-pointer"
              >
                <span>{submitting ? 'Đang xử lý...' : 'Đăng nhập'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <div className="relative my-5">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-[#E4E4E0]" />
              </div>
              <div className="relative flex justify-center text-[11px] uppercase">
                <span className="bg-white px-3 text-[#5A606B] font-semibold">Hoặc</span>
              </div>
            </div>

            {googleClientId ? (
              <div className="w-full">
                <Script
                  src="https://accounts.google.com/gsi/client"
                  strategy="afterInteractive"
                  onLoad={() => setGsiReady(true)}
                />
                <div ref={googleBtnRef} className="w-full flex justify-center min-h-[40px]" />
                {!gsiReady && (
                  <button
                    type="button"
                    disabled
                    className="w-full flex items-center justify-center gap-2.5 rounded-md border border-[#D4D4CE] bg-white py-2.5 px-4 text-xs font-semibold text-[#5A606B]"
                  >
                    Đang tải đăng nhập Google...
                  </button>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  alert('Chức năng Google OAuth đã sẵn sàng ở Backend! Vui lòng thêm NEXT_PUBLIC_GOOGLE_CLIENT_ID vào file .env của frontend.');
                }}
                className="w-full flex items-center justify-center gap-2.5 rounded-md border border-[#D4D4CE] bg-white py-2.5 px-4 text-xs font-semibold text-[#141619] hover:bg-[#F7F7F5] transition cursor-pointer"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24">
                  <path
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    fill="#4285F4"
                  />
                  <path
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    fill="#34A853"
                  />
                  <path
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    fill="#FBBC05"
                  />
                  <path
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    fill="#EA4335"
                  />
                </svg>
                <span>Đăng nhập bằng Google</span>
              </button>
            )}

            <div className="mt-6 pt-4 border-t border-[#E4E4E0] text-center text-xs text-[#5A606B]">
              Chưa có tài khoản đoàn viên?{' '}
              <Link href="/register" className="font-bold text-[#0047AB] hover:text-[#003A8C]">
                Đăng ký ngay
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
