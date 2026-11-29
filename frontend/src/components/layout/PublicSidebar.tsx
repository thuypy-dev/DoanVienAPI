'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import BrandMark from '../common/BrandMark';
import {
  Home,
  CalendarDays,
  BookOpen,
  ShieldCheck,
  MessageSquare,
  LogIn,
  UserPlus,
  Shield,
  User,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';

export const PublicSidebar: React.FC = () => {
  const pathname = usePathname();
  const { isAuthenticated, isAdmin } = useAuth();
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('public_sidebar_collapsed');
      if (saved === 'true') setCollapsed(true);
    }
  }, []);

  const toggleCollapse = () => {
    setCollapsed((prev) => {
      const next = !prev;
      if (typeof window !== 'undefined') {
        localStorage.setItem('public_sidebar_collapsed', String(next));
      }
      return next;
    });
  };

  const navItems = [
    { to: '/', label: 'Trang Chủ', icon: Home, matchExact: true },
    { to: '/hoat-dong', label: 'Hoạt Động Mới', icon: CalendarDays, matchExact: false },
    { to: '/quy-trinh', label: 'Quy Trình Rèn Luyện', icon: BookOpen, matchExact: false },
    { to: '/verify', label: 'Tra Cứu Chứng Nhận', icon: ShieldCheck, matchExact: false },
    { to: '/chat', label: 'Kênh Hỗ Trợ', icon: MessageSquare, matchExact: false },
  ];

  return (
    <aside
      className={`hidden md:flex shrink-0 border-r border-[#E4E4E0] bg-white h-screen sticky top-0 flex-col justify-between transition-all duration-200 ${
        collapsed ? 'w-[68px]' : 'w-64'
      }`}
    >
      {/* Top Brand Header aligned with Topbar h-16 */}
      <div className="h-16 shrink-0 border-b border-[#E4E4E0] flex items-center px-3.5">
        <Link
          href="/"
          className={`flex items-center gap-2.5 w-full ${collapsed ? 'justify-center' : ''}`}
          title="Đoàn Thanh Niên"
        >
          <BrandMark className="h-8 w-8 shrink-0" />
          {!collapsed && (
            <div className="leading-tight overflow-hidden">
              <div className="font-extrabold text-sm tracking-tight text-[#0A2540] truncate">
                ĐOÀN THANH NIÊN
              </div>
              <div className="text-[10px] font-medium text-[#5A606B] truncate">
                Cổng Hoạt Động &amp; Rèn Luyện
              </div>
            </div>
          )}
        </Link>
      </div>

      {/* Scrollable Middle */}
      <div className={`flex-1 overflow-y-auto space-y-5 ${collapsed ? 'p-2.5' : 'p-3.5'}`}>
        {!collapsed && (
          <div className="px-3 py-2 rounded-md bg-[#F7F7F5] border border-[#E4E4E0] flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#0E7C53] shrink-0" />
            <div className="overflow-hidden">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#5A606B]">Trạng thái</div>
              <div className="text-xs font-semibold text-[#0E7C53] truncate">Hệ thống sẵn sàng</div>
            </div>
          </div>
        )}

        <div>
          {!collapsed && (
            <p className="px-2.5 mb-2 text-[11px] font-bold uppercase tracking-wider text-[#5A606B]">
              Cổng Thông Tin
            </p>
          )}
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = item.matchExact
                ? pathname === item.to
                : pathname?.startsWith(item.to);
              return (
                <Link
                  key={item.to}
                  href={item.to}
                  title={collapsed ? item.label : undefined}
                  className={`flex items-center rounded-md text-[13px] font-medium transition border-l-2 ${
                    collapsed ? 'justify-center px-2 py-2.5' : 'gap-2.5 px-3 py-2'
                  } ${
                    isActive
                      ? 'border-[#0047AB] bg-[#EDF2FA] text-[#003A8C] font-semibold'
                      : 'border-transparent text-[#5A606B] hover:bg-[#F7F7F5] hover:text-[#141619]'
                  }`}
                >
                  <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-[#0047AB]' : 'text-[#5A606B]'}`} />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="pt-3 border-t border-[#E4E4E0]">
          {!collapsed && (
            <p className="px-2.5 mb-2 text-[11px] font-bold uppercase tracking-wider text-[#5A606B]">
              Truy Cập Nhanh
            </p>
          )}
          {isAuthenticated ? (
            <Link
              href={isAdmin ? '/admin' : '/portal'}
              title={collapsed ? (isAdmin ? 'Trang Quản Trị' : 'Cổng Sinh Viên') : undefined}
              className={`flex items-center rounded-md bg-[#0A2540] text-white text-xs font-semibold hover:bg-[#14395F] transition ${
                collapsed ? 'justify-center p-2.5' : 'gap-2.5 px-3 py-2.5'
              }`}
            >
              {isAdmin ? <Shield className="h-4 w-4 shrink-0" /> : <User className="h-4 w-4 shrink-0" />}
              {!collapsed && (
                <span className="truncate">{isAdmin ? 'Trang Quản Trị' : 'Cổng Sinh Viên'}</span>
              )}
            </Link>
          ) : (
            <div className="space-y-1.5">
              <Link
                href="/login"
                title={collapsed ? 'Đăng Nhập' : undefined}
                className={`flex items-center rounded-md border border-[#E4E4E0] bg-white text-xs font-semibold text-[#141619] hover:bg-[#F7F7F5] transition ${
                  collapsed ? 'justify-center p-2.5' : 'gap-2.5 px-3 py-2'
                }`}
              >
                <LogIn className="h-4 w-4 shrink-0 text-[#5A606B]" />
                {!collapsed && <span>Đăng Nhập</span>}
              </Link>
              <Link
                href="/register"
                title={collapsed ? 'Đăng Ký Đoàn Viên' : undefined}
                className={`flex items-center rounded-md bg-[#0047AB] text-xs font-semibold text-white hover:bg-[#003A8C] transition ${
                  collapsed ? 'justify-center p-2.5' : 'gap-2.5 px-3 py-2'
                }`}
              >
                <UserPlus className="h-4 w-4 shrink-0" />
                {!collapsed && <span>Đăng Ký</span>}
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Collapse Footer */}
      <div className={`shrink-0 border-t border-[#E4E4E0] ${collapsed ? 'p-2.5' : 'p-3.5'}`}>
        <button
          type="button"
          onClick={toggleCollapse}
          title={collapsed ? 'Mở rộng thanh bên' : 'Thu gọn thanh bên'}
          className={`w-full flex items-center rounded-md border border-[#E4E4E0] bg-[#F7F7F5] py-2 text-xs font-semibold text-[#5A606B] hover:bg-[#EFEFEA] hover:text-[#141619] transition cursor-pointer ${
            collapsed ? 'justify-center px-2' : 'justify-center gap-2 px-3'
          }`}
        >
          {collapsed ? (
            <PanelLeftOpen className="h-4 w-4 shrink-0" />
          ) : (
            <>
              <PanelLeftClose className="h-4 w-4 shrink-0" />
              <span>Thu gọn Sidebar</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
};

export default PublicSidebar;
