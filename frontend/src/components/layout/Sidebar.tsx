'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import BrandMark from '../common/BrandMark';
import {
  LayoutDashboard,
  CalendarDays,
  Users,
  MessageSquare,
  Award,
  UserCheck,
  CheckCircle2,
  Wallet,
  FolderArchive,
  Star,
  ShieldCheck,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
} from 'lucide-react';

interface SidebarLinkItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  roles?: string[];
}

interface SidebarProps {
  collapsed?: boolean;
  onToggle?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed: controlledCollapsed,
  onToggle,
}) => {
  const { isAdmin, user } = useAuth();
  const pathname = usePathname();
  const [internalCollapsed, setInternalCollapsed] = useState(false);

  const collapsed = controlledCollapsed ?? internalCollapsed;

  useEffect(() => {
    if (controlledCollapsed === undefined && typeof window !== 'undefined') {
      const saved = localStorage.getItem('sidebar_collapsed');
      if (saved === 'true') setInternalCollapsed(true);
    }
  }, [controlledCollapsed]);

  const toggleCollapse = () => {
    if (onToggle) {
      onToggle();
      return;
    }
    setInternalCollapsed((prev) => {
      const next = !prev;
      if (typeof window !== 'undefined') {
        localStorage.setItem('sidebar_collapsed', String(next));
      }
      return next;
    });
  };

  const allAdminLinks: SidebarLinkItem[] = [
    {
      to: '/admin',
      label: 'Tổng quan Thống kê',
      icon: LayoutDashboard,
    },
    {
      to: '/admin/hoat-dong',
      label: 'Quản lý Hoạt động',
      icon: CalendarDays,
      roles: ['SuperAdmin', 'BiThu', 'PhoBiThu', 'CanBoPhongTrao', 'PhongTrao', 'UyVienBCH'],
    },
    {
      to: '/admin/sinh-vien',
      label: 'Hồ sơ Đoàn viên',
      icon: Users,
      roles: ['SuperAdmin', 'BiThu', 'PhoBiThu', 'CanBoVanPhong', 'VanPhongDoan', 'UyVienBCH'],
    },
    {
      to: '/admin/doan-phi',
      label: 'Thu Đoàn phí',
      icon: Wallet,
      roles: ['SuperAdmin', 'BiThu', 'ThuQuy', 'TaiChinh'],
    },
    {
      to: '/admin/so-doan',
      label: 'Lưu trữ Sổ đoàn',
      icon: FolderArchive,
      roles: ['SuperAdmin', 'BiThu', 'CanBoVanPhong', 'VanPhongDoan'],
    },
    {
      to: '/admin/xep-loai',
      label: 'Bình bầu & Xếp loại',
      icon: Star,
      roles: ['SuperAdmin', 'BiThu', 'PhoBiThu', 'UyVienBCH'],
    },
    {
      to: '/admin/chung-nhan',
      label: 'Cấp Chứng nhận',
      icon: Award,
      roles: ['SuperAdmin', 'BiThu', 'PhoBiThu', 'CanBoPhongTrao', 'PhongTrao', 'CanBoVanPhong', 'VanPhongDoan'],
    },
    {
      to: '/chat',
      label: 'Kênh Hỗ trợ Đoàn viên',
      icon: MessageSquare,
    },
    {
      to: '/admin/settings',
      label: 'Cài đặt Hệ thống',
      icon: Settings,
      roles: ['SuperAdmin', 'BiThu'],
    },
  ];

  const studentLinks: SidebarLinkItem[] = [
    { to: '/portal', label: 'Trang chủ Hoạt động', icon: CalendarDays },
    { to: '/portal/lich-su', label: 'Lịch sử & Điểm danh', icon: CheckCircle2 },
    { to: '/portal/doan-phi', label: 'Đoàn phí của tôi', icon: Wallet },
    { to: '/portal/so-doan', label: 'Sổ đoàn của tôi', icon: FolderArchive },
    { to: '/portal/xep-loai', label: 'Xếp loại thi đua', icon: Star },
    { to: '/portal/chung-nhan', label: 'Chứng nhận của tôi', icon: Award },
    { to: '/portal/profile', label: 'Hồ sơ cá nhân', icon: UserCheck },
    { to: '/chat', label: 'Kênh Hỗ trợ Trực tuyến', icon: MessageSquare },
  ];

  const chucVu = user?.chucVuDoan || (user?.mssv === 'ADMIN' ? 'BiThu' : 'DoanVien');
  const isSuperAdmin = user?.mssv === 'ADMIN' || chucVu === 'BiThu' || chucVu === 'SuperAdmin' || !user?.chucVuDoan;

  const filteredAdminLinks = allAdminLinks.filter((item) => {
    if (isSuperAdmin) return true;
    if (!item.roles || item.roles.length === 0) return true;
    return item.roles.includes(chucVu);
  });

  const links = isAdmin ? filteredAdminLinks : studentLinks;

  const getPositionTitle = (pos?: string) => {
    switch (pos) {
      case 'BiThu':
      case 'SuperAdmin':
        return 'Bí thư Đoàn (Toàn quyền)';
      case 'PhoBiThu':
        return 'Phó Bí thư Đoàn';
      case 'CanBoPhongTrao':
      case 'PhongTrao':
        return 'Cán bộ Ban Phong trào';
      case 'ThuQuy':
      case 'TaiChinh':
        return 'Cán bộ Thủ quỹ - Đoàn phí';
      case 'CanBoVanPhong':
      case 'VanPhongDoan':
        return 'Cán bộ Văn phòng Đoàn';
      case 'UyVienBCH':
        return 'Ủy viên BCH Đoàn';
      default:
        return 'Cán bộ Quản trị';
    }
  };

  return (
    <aside
      className={`hidden md:flex shrink-0 border-r border-[#E4E4E0] bg-white h-screen sticky top-0 flex-col justify-between transition-all duration-200 ${
        collapsed ? 'w-[68px]' : 'w-64'
      }`}
    >
      {/* Logo trên cùng */}
      <div className="h-16 shrink-0 border-b border-[#E4E4E0] flex items-center px-3.5">
        <Link
          href="/"
          className={`flex items-center gap-2.5 w-full ${collapsed ? 'justify-center' : ''}`}
          title="Về trang chủ"
        >
          <BrandMark className="h-8 w-8 shrink-0" />
          {!collapsed && (
            <div className="leading-tight overflow-hidden">
              <div className="font-extrabold text-sm tracking-tight text-[#0A2540] truncate">
                ĐOÀN VIÊN PORTAL
              </div>
              <div className="text-[10px] font-medium text-[#5A606B] truncate">
                {isAdmin ? 'Quản trị Nghiệp vụ' : 'Cổng Đoàn Viên'}
              </div>
            </div>
          )}
        </Link>
      </div>

      {/* Menu điều hướng */}
      <div className={`flex-1 overflow-y-auto space-y-4 ${collapsed ? 'p-2.5' : 'p-3.5'}`}>
        {isAdmin && !collapsed && (
          <div className="px-3 py-2.5 rounded-md bg-[#F7F7F5] border border-[#E4E4E0] flex items-center gap-2.5">
            <ShieldCheck className="h-4 w-4 text-[#0047AB] shrink-0" />
            <div className="overflow-hidden">
              <p className="text-[10px] font-semibold text-[#5A606B] uppercase tracking-wider">Vai trò</p>
              <p className="text-xs font-bold text-[#0A2540] truncate">
                {getPositionTitle(user?.chucVuDoan || (user?.mssv === 'ADMIN' ? 'BiThu' : undefined))}
              </p>
            </div>
          </div>
        )}

        <div>
          {!collapsed && (
            <p className="px-2.5 mb-2 text-[11px] font-bold uppercase tracking-wider text-[#5A606B]">
              {isAdmin ? 'Không gian Quản trị' : 'Danh mục Đoàn viên'}
            </p>
          )}
          <nav className="space-y-1">
            {links.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.to === '/admin' || item.to === '/portal'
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

        {!isAdmin && !collapsed && (
          <div className="rounded-md border border-[#E4E4E0] bg-[#F7F7F5] p-3.5">
            <div className="flex items-center justify-between text-[#5A606B] font-semibold text-[11px] uppercase tracking-wider mb-1.5">
              <span>Điểm rèn luyện</span>
              <Award className="h-3.5 w-3.5 text-[#0047AB]" />
            </div>
            <div className="font-mono-num text-2xl font-bold text-[#0A2540]">
              {user?.diemRenLuyenTichLuy ?? 0}
              <span className="font-sans text-xs font-medium text-[#5A606B] ml-1.5">điểm</span>
            </div>
            <p className="text-[11px] text-[#5A606B] mt-1.5 pt-1.5 border-t border-[#E4E4E0]">
              Chi đoàn: <span className="font-mono-num font-semibold text-[#141619]">{user?.lop || 'Chưa cập nhật'}</span>
            </p>
          </div>
        )}
      </div>

      {/* Nút thu gọn dưới đáy */}
      <div className={`shrink-0 border-t border-[#E4E4E0] space-y-2 ${collapsed ? 'p-2.5' : 'p-3.5'}`}>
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

        {!collapsed && (
          <div className="text-[11px] text-[#5A606B] flex items-center justify-between px-1">
            <span>Đoàn TNCS Hồ Chí Minh</span>
            <span className="font-mono-num">&copy; {new Date().getFullYear()}</span>
          </div>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
