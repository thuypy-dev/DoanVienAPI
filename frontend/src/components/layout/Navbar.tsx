'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { Bell, LogOut, User as UserIcon, Shield, Globe, ChevronRight, ChevronDown, KeyRound, Menu } from 'lucide-react';
import BrandMark from '../common/BrandMark';

interface NavbarProps {
  bellCount?: number;
  onToggleSidebar?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ bellCount = 0, onToggleSidebar }) => {
  const { user, isAdmin, logout } = useAuth();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [menuOpen]);

  const profileHref = isAdmin ? '/admin/profile' : '/portal/profile';
  const passwordHref = isAdmin ? '/admin/profile#doi-mat-khau' : '/portal/profile#doi-mat-khau';

  const getBreadcrumbItems = (): { label: string; href?: string }[] => {
    const rootHref = isAdmin ? '/admin' : '/portal';
    const rootLabel = isAdmin ? 'Quản trị' : 'Đoàn viên';

    if (!pathname) return [{ label: rootLabel, href: rootHref }];
    if (pathname === '/admin') return [{ label: rootLabel, href: '/admin' }, { label: 'Tổng quan Thống kê' }];
    if (pathname === '/admin/hoat-dong') return [{ label: rootLabel, href: '/admin' }, { label: 'Quản lý Hoạt động' }];
    if (pathname.startsWith('/admin/hoat-dong/')) {
      const id = pathname.split('/').pop();
      return [
        { label: rootLabel, href: '/admin' },
        { label: 'Quản lý Hoạt động', href: '/admin/hoat-dong' },
        { label: `Chi tiết #${id}` },
      ];
    }
    if (pathname.startsWith('/admin/sinh-vien')) return [{ label: rootLabel, href: '/admin' }, { label: 'Hồ sơ Đoàn viên' }];
    if (pathname.startsWith('/admin/doan-phi')) return [{ label: rootLabel, href: '/admin' }, { label: 'Thu Đoàn phí' }];
    if (pathname.startsWith('/admin/so-doan')) return [{ label: rootLabel, href: '/admin' }, { label: 'Lưu trữ Sổ đoàn' }];
    if (pathname.startsWith('/admin/xep-loai')) return [{ label: rootLabel, href: '/admin' }, { label: 'Bình bầu & Xếp loại' }];
    if (pathname.startsWith('/admin/chung-nhan')) return [{ label: rootLabel, href: '/admin' }, { label: 'Cấp Chứng nhận' }];
    if (pathname.startsWith('/admin/settings')) return [{ label: rootLabel, href: '/admin' }, { label: 'Cài đặt Hệ thống' }];
    if (pathname.startsWith('/admin/profile')) return [{ label: rootLabel, href: '/admin' }, { label: 'Hồ sơ cá nhân' }];
    if (pathname === '/portal') return [{ label: rootLabel, href: '/portal' }, { label: 'Trang chủ Hoạt động' }];
    if (pathname.startsWith('/portal/lich-su')) return [{ label: rootLabel, href: '/portal' }, { label: 'Lịch sử & Điểm danh' }];
    if (pathname.startsWith('/portal/doan-phi')) return [{ label: rootLabel, href: '/portal' }, { label: 'Đoàn phí của tôi' }];
    if (pathname.startsWith('/portal/so-doan')) return [{ label: rootLabel, href: '/portal' }, { label: 'Sổ đoàn của tôi' }];
    if (pathname.startsWith('/portal/xep-loai')) return [{ label: rootLabel, href: '/portal' }, { label: 'Xếp loại thi đua' }];
    if (pathname.startsWith('/portal/chung-nhan')) return [{ label: rootLabel, href: '/portal' }, { label: 'Chứng nhận của tôi' }];
    if (pathname.startsWith('/portal/profile')) return [{ label: rootLabel, href: '/portal' }, { label: 'Hồ sơ cá nhân' }];
    if (pathname.startsWith('/chat')) return [{ label: rootLabel, href: rootHref }, { label: 'Kênh Hỗ trợ Đoàn viên' }];
    return [{ label: rootLabel, href: rootHref }, { label: 'Hệ thống' }];
  };

  const breadcrumbs = getBreadcrumbItems();

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-[#E4E4E0] bg-white px-4 sm:px-6 gap-4">
      {/* Left: 3-bar Toggle + Mobile Logo + Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        {onToggleSidebar && (
          <button
            type="button"
            onClick={onToggleSidebar}
            className="hidden md:inline-flex items-center justify-center rounded-md border border-[#E4E4E0] bg-[#F7F7F5] p-2 text-[#5A606B] hover:bg-[#EFEFEA] hover:text-[#141619] transition cursor-pointer shrink-0"
            title="Thu gọn / Mở rộng Sidebar"
            aria-label="Thu gọn hoặc mở rộng Sidebar"
          >
            <Menu className="h-4 w-4" />
          </button>
        )}

        <Link href="/" className="md:hidden shrink-0">
          <BrandMark className="h-8 w-8" />
        </Link>

        <nav className="flex items-center gap-1.5 text-xs sm:text-[13px] min-w-0" aria-label="Breadcrumb">
          {breadcrumbs.map((crumb, idx) => {
            const isLast = idx === breadcrumbs.length - 1;
            return (
              <React.Fragment key={crumb.label}>
                {idx > 0 && <ChevronRight className="h-3.5 w-3.5 text-[#94A3B8] shrink-0" />}
                {crumb.href && !isLast ? (
                  <Link
                    href={crumb.href}
                    className="text-[#5A606B] hover:text-[#0047AB] hover:underline font-medium whitespace-nowrap transition"
                  >
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="font-bold text-[#141619] truncate">{crumb.label}</span>
                )}
              </React.Fragment>
            );
          })}
        </nav>

        <span className="hidden lg:inline-flex items-center rounded-md border border-[#D4DFEF] bg-[#EDF2FA] px-2 py-0.5 text-[11px] font-semibold text-[#003A8C] whitespace-nowrap shrink-0">
          {isAdmin ? 'Cán bộ Quản trị' : 'Đoàn viên'}
        </span>
      </div>

      {/* Right: Actions & User */}
      <div className="flex items-center gap-2.5 shrink-0">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E4E0] bg-[#F7F7F5] px-3 py-1.5 text-xs font-semibold text-[#141619] hover:bg-[#EFEFEA] transition whitespace-nowrap"
          title="Xem trang chủ công khai"
        >
          <Globe className="h-3.5 w-3.5 text-[#0047AB]" />
          <span className="hidden sm:inline">Trang Chủ</span>
        </Link>

        <Link
          href="/chat"
          className="relative rounded-md border border-transparent p-2 text-[#5A606B] hover:border-[#E4E4E0] hover:bg-[#F7F7F5] hover:text-[#141619] transition"
          title="Tin nhắn & Thông báo"
        >
          <Bell className="h-4 w-4" />
          {bellCount > 0 && (
            <span className="font-mono-num absolute -top-0.5 -right-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-sm bg-[#C81E1E] px-1 text-[10px] font-bold text-white">
              {bellCount > 99 ? '99+' : bellCount}
            </span>
          )}
        </Link>

        <div ref={menuRef} className="relative flex items-center gap-2 border-l border-[#E4E4E0] pl-2.5">
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="flex items-center gap-2 rounded-md px-2 py-1 hover:bg-[#F7F7F5] transition cursor-pointer"
            aria-expanded={menuOpen}
            aria-haspopup="menu"
          >
            <div className="hidden sm:flex flex-col text-right">
              <span className="text-xs font-bold text-[#141619] leading-tight">
                {user?.hoTen || user?.mssv || 'Người dùng'}
              </span>
              <span className="font-mono-num text-[11px] text-[#5A606B]">
                {isAdmin ? 'ADMIN' : `MSSV: ${user?.mssv || 'N/A'}`}
              </span>
            </div>

            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F7F7F5] text-[#141619] border border-[#E4E4E0] overflow-hidden shrink-0">
              {user?.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt="Avatar"
                  className="h-full w-full object-cover"
                />
              ) : isAdmin ? (
                <Shield className="h-4 w-4 text-[#0047AB]" />
              ) : (
                <UserIcon className="h-4 w-4 text-[#5A606B]" />
              )}
            </div>

            <ChevronDown className={`h-3.5 w-3.5 text-[#5A606B] transition-transform ${menuOpen ? 'rotate-180' : ''}`} />
          </button>

          {menuOpen && (
            <div
              role="menu"
              className="absolute right-0 top-full mt-2 w-56 rounded-lg border border-[#E4E4E0] bg-white py-1.5 shadow-lg z-50"
            >
              <div className="border-b border-[#E4E4E0] px-3.5 py-2">
                <p className="truncate text-xs font-bold text-[#141619]">
                  {user?.hoTen || user?.mssv || 'Người dùng'}
                </p>
                <p className="font-mono-num truncate text-[11px] text-[#5A606B]">
                  {isAdmin ? 'Quản trị viên (ADMIN)' : `MSSV: ${user?.mssv || 'N/A'}`}
                </p>
              </div>

              <div className="py-1">
                <Link
                  href={profileHref}
                  onClick={() => setMenuOpen(false)}
                  role="menuitem"
                  className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-[#141619] hover:bg-[#F7F7F5] transition"
                >
                  <UserIcon className="h-3.5 w-3.5 text-[#0047AB]" />
                  <span>Hồ sơ cá nhân</span>
                </Link>
                <Link
                  href={passwordHref}
                  onClick={() => setMenuOpen(false)}
                  role="menuitem"
                  className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-[#141619] hover:bg-[#F7F7F5] transition"
                >
                  <KeyRound className="h-3.5 w-3.5 text-[#0047AB]" />
                  <span>Đổi mật khẩu</span>
                </Link>
              </div>

              <div className="border-t border-[#E4E4E0] pt-1">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    logout();
                  }}
                  className="flex w-full items-center gap-2.5 px-3.5 py-2 text-xs font-semibold text-[#C81E1E] hover:bg-[#FEF2F2] transition cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Đăng xuất</span>
                </button>
              </div>
            </div>
          )}

          <button
            onClick={logout}
            className="flex items-center gap-1.5 rounded-md border border-transparent px-2.5 py-1.5 text-xs font-semibold text-[#5A606B] hover:border-[#F5D0D0] hover:bg-[#FEF2F2] hover:text-[#C81E1E] transition cursor-pointer whitespace-nowrap"
            title="Đăng xuất"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Thoát</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
