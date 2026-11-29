'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import {
  User,
  LogIn,
  UserPlus,
  Shield,
  ShieldCheck,
  Menu,
  X,
  LogOut,
  ChevronDown,
  UserCheck,
} from 'lucide-react';
import BrandMark from '../common/BrandMark';

export const PublicHeader: React.FC = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const isHome = pathname === '/';
  const isHoatDong = pathname?.startsWith('/hoat-dong');
  const isQuyTrinh = pathname?.startsWith('/quy-trinh');
  const isVerify = pathname?.startsWith('/verify');

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const displayName = user?.hoTen || user?.mssv || 'Người dùng';
  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .slice(-2)
    .map((w) => w[0]?.toUpperCase())
    .join('');

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#E4E4E0] bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <BrandMark className="h-9 w-9 shrink-0" />
          <div className="leading-tight whitespace-nowrap">
            <span className="text-sm sm:text-base font-extrabold tracking-tight text-[#0A2540]">
              ĐOÀN THANH NIÊN
            </span>
            <span className="hidden xl:block text-[10px] uppercase font-semibold text-[#5A606B] tracking-wider">
              Cổng Đăng Ký Hoạt Động &amp; Rèn Luyện
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-5 text-[13px] font-semibold text-[#5A606B]">
          <Link
            href="/"
            className={`whitespace-nowrap shrink-0 transition ${
              isHome ? 'text-[#0047AB]' : 'hover:text-[#141619]'
            }`}
          >
            Trang Chủ
          </Link>
          <Link
            href="/hoat-dong"
            className={`whitespace-nowrap shrink-0 transition ${
              isHoatDong ? 'text-[#0047AB]' : 'hover:text-[#141619]'
            }`}
          >
            Hoạt Động Mới
          </Link>
          <Link
            href="/quy-trinh"
            className={`whitespace-nowrap shrink-0 transition ${
              isQuyTrinh ? 'text-[#0047AB]' : 'hover:text-[#141619]'
            }`}
          >
            Quy Trình Rèn Luyện
          </Link>
          <Link
            href="/verify"
            className={`whitespace-nowrap shrink-0 transition inline-flex items-center gap-1.5 ${
              isVerify ? 'text-[#0047AB]' : 'hover:text-[#141619]'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#0E7C53] shrink-0" />
            <span>Tra Cứu Chứng Nhận</span>
          </Link>
          <Link
            href="/chat"
            className="whitespace-nowrap shrink-0 hover:text-[#141619] transition"
          >
            Kênh Hỗ Trợ
          </Link>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {isAuthenticated ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setUserMenuOpen((prev) => !prev)}
                className="flex items-center gap-1.5 rounded-full p-1 pr-2 border border-[#E4E4E0] bg-[#F7F7F5] hover:bg-[#EFEFEA] transition cursor-pointer"
                aria-label="Tài khoản người dùng"
                aria-expanded={userMenuOpen}
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0047AB] text-white text-xs font-bold overflow-hidden shrink-0">
                  {user?.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
                      alt={displayName}
                      className="h-full w-full object-cover"
                    />
                  ) : isAdmin ? (
                    <Shield className="h-4 w-4" />
                  ) : (
                    <span>{initials || <User className="h-4 w-4" />}</span>
                  )}
                </div>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-[#5A606B] transition-transform ${
                    userMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-60 rounded-lg border border-[#E4E4E0] bg-white shadow-lg py-1.5 z-50">
                  <div className="px-4 py-2.5 border-b border-[#E4E4E0]">
                    <p className="text-xs font-bold text-[#141619] truncate">{displayName}</p>
                    <p className="font-mono-num text-[11px] text-[#5A606B] mt-0.5">
                      {isAdmin ? 'Cán bộ Quản trị' : `MSSV: ${user?.mssv || 'N/A'}`}
                    </p>
                  </div>

                  <div className="py-1">
                    <button
                      type="button"
                      onClick={() => {
                        setUserMenuOpen(false);
                        router.push(isAdmin ? '/admin' : '/portal');
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-[#141619] hover:bg-[#EDF2FA] hover:text-[#0047AB] transition cursor-pointer"
                    >
                      {isAdmin ? (
                        <Shield className="h-4 w-4 text-[#0047AB]" />
                      ) : (
                        <User className="h-4 w-4 text-[#0047AB]" />
                      )}
                      <span>{isAdmin ? 'Trang Quản Trị' : 'Cổng Sinh Viên'}</span>
                    </button>

                    {!isAdmin && (
                      <button
                        type="button"
                        onClick={() => {
                          setUserMenuOpen(false);
                          router.push('/portal/profile');
                        }}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#5A606B] hover:bg-[#F7F7F5] hover:text-[#141619] transition cursor-pointer"
                      >
                        <UserCheck className="h-4 w-4" />
                        <span>Hồ sơ cá nhân</span>
                      </button>
                    )}
                  </div>

                  <div className="border-t border-[#E4E4E0] pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setUserMenuOpen(false);
                        logout();
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-[#C81E1E] hover:bg-[#FEF2F2] transition cursor-pointer"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Đăng xuất</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2 shrink-0">
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E4E0] bg-white px-3.5 py-2 text-xs font-semibold text-[#141619] hover:bg-[#F7F7F5] transition whitespace-nowrap shrink-0"
              >
                <LogIn className="h-3.5 w-3.5 text-[#5A606B] shrink-0" />
                <span>Đăng Nhập</span>
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 rounded-md bg-[#0047AB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#003A8C] transition whitespace-nowrap shrink-0"
              >
                <UserPlus className="h-3.5 w-3.5 shrink-0" />
                <span>Đăng Ký</span>
              </Link>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden rounded-md border border-[#E4E4E0] p-2 text-[#5A606B] hover:bg-[#F7F7F5] hover:text-[#141619] transition cursor-pointer"
            aria-label="Mở menu điều hướng"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Nav */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E4E4E0] bg-white px-4 py-3 space-y-1">
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className={`block rounded-md px-3 py-2 text-xs font-semibold ${
              isHome ? 'bg-[#EDF2FA] text-[#0047AB]' : 'text-[#5A606B] hover:bg-[#F7F7F5]'
            }`}
          >
            Trang Chủ
          </Link>
          <Link
            href="/hoat-dong"
            onClick={() => setMobileOpen(false)}
            className={`block rounded-md px-3 py-2 text-xs font-semibold ${
              isHoatDong ? 'bg-[#EDF2FA] text-[#0047AB]' : 'text-[#5A606B] hover:bg-[#F7F7F5]'
            }`}
          >
            Hoạt Động Mới
          </Link>
          <Link
            href="/quy-trinh"
            onClick={() => setMobileOpen(false)}
            className={`block rounded-md px-3 py-2 text-xs font-semibold ${
              isQuyTrinh ? 'bg-[#EDF2FA] text-[#0047AB]' : 'text-[#5A606B] hover:bg-[#F7F7F5]'
            }`}
          >
            Quy Trình Rèn Luyện
          </Link>
          <Link
            href="/verify"
            onClick={() => setMobileOpen(false)}
            className={`block rounded-md px-3 py-2 text-xs font-semibold ${
              isVerify ? 'bg-[#EDF2FA] text-[#0047AB]' : 'text-[#5A606B] hover:bg-[#F7F7F5]'
            }`}
          >
            Tra Cứu Chứng Nhận
          </Link>
          <Link
            href="/chat"
            onClick={() => setMobileOpen(false)}
            className="block rounded-md px-3 py-2 text-xs font-semibold text-[#5A606B] hover:bg-[#F7F7F5]"
          >
            Kênh Hỗ Trợ
          </Link>
        </div>
      )}
    </header>
  );
};

export default PublicHeader;
