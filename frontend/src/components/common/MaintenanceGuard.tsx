'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { settingsApi, type SystemSettings } from '../../api/settingsApi';
import { useAuth } from '../../context/AuthContext';
import { Wrench, Clock, Mail, Phone, Shield } from 'lucide-react';
import BrandMark from './BrandMark';

interface MaintenanceGuardProps {
  children: React.ReactNode;
}

export const MaintenanceGuard: React.FC<MaintenanceGuardProps> = ({ children }) => {
  const { isAdmin } = useAuth();
  const [settings, setSettings] = useState<SystemSettings | null>(null);

  useEffect(() => {
    let mounted = true;
    settingsApi
      .getPublic()
      .then((data) => {
        if (mounted) setSettings(data);
      })
      .catch(() => {
        // Bỏ qua nếu backend chưa khởi động hoặc không tải được settings
      });
    return () => {
      mounted = false;
    };
  }, []);

  if (settings?.isMaintenanceMode && !isAdmin) {
    return (
      <div className="min-h-screen bg-[#F7F7F5] bg-paper-grid flex items-center justify-center p-4 text-[#141619]">
        <div className="w-full max-w-lg rounded-lg border border-[#E4E4E0] bg-white p-8 space-y-6">
          <div className="flex items-center justify-between border-b border-[#E4E4E0] pb-4">
            <div className="flex items-center gap-2.5">
              <BrandMark className="h-8 w-8 shrink-0" />
              <span className="font-extrabold text-sm text-[#0A2540] uppercase tracking-tight">
                {settings.tenDonVi || 'Đoàn Thanh Niên'}
              </span>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-sm bg-amber-50 border border-amber-200 px-2.5 py-1 text-[11px] font-bold text-amber-800">
              <Wrench className="h-3.5 w-3.5" />
              Đang bảo trì
            </span>
          </div>

          <div className="space-y-3">
            <h1 className="text-2xl font-extrabold text-[#141619] tracking-tight">
              Hệ Thống Đang Bảo Trì &amp; Nâng Cấp
            </h1>
            <p className="text-sm text-[#5A606B] leading-relaxed">
              {settings.maintenanceMessage ||
                'Hệ thống đang được bảo trì định kỳ để nâng cao chất lượng phục vụ. Vui lòng quay lại sau.'}
            </p>
          </div>

          {settings.maintenanceEndTime && (
            <div className="flex items-center gap-2.5 rounded-md bg-[#F7F7F5] border border-[#E4E4E0] px-4 py-3 text-xs">
              <Clock className="h-4 w-4 text-[#0047AB] shrink-0" />
              <span className="text-[#5A606B]">Thời gian dự kiến hoàn thành:</span>
              <span className="font-mono-num font-bold text-[#141619]">
                {settings.maintenanceEndTime}
              </span>
            </div>
          )}

          <div className="pt-4 border-t border-[#E4E4E0] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#5A606B]">
            <div className="space-y-1">
              {settings.emailLienHe && (
                <div className="flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5" />
                  <span>{settings.emailLienHe}</span>
                </div>
              )}
              {settings.hotline && (
                <div className="flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5" />
                  <span className="font-mono-num">{settings.hotline}</span>
                </div>
              )}
            </div>

            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E4E0] bg-[#F7F7F5] px-3 py-2 text-xs font-semibold text-[#141619] hover:bg-[#EFEFEA] transition self-start sm:self-auto"
            >
              <Shield className="h-3.5 w-3.5 text-[#0047AB]" />
              <span>Đăng nhập Quản trị</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

export default MaintenanceGuard;
