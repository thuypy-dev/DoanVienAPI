'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { MapPin, Phone, Mail, Check } from 'lucide-react';
import BrandMark from '../common/BrandMark';
import { settingsApi, SystemSettings } from '../../api/settingsApi';

export const PublicFooter: React.FC = () => {
  const [settings, setSettings] = useState<Partial<SystemSettings>>({});

  useEffect(() => {
    let active = true;
    settingsApi
      .getPublic()
      .then((data) => {
        if (active && data) setSettings(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const tenDonVi = settings.tenDonVi || 'Đoàn Thanh Niên - Hội Sinh Viên';
  const diaChi = settings.diaChiVanPhong || 'Văn phòng Đoàn Thanh niên - Tầng 1';
  const email = settings.emailLienHe || 'doanthanhnien@university.edu.vn';
  const hotline = settings.hotline || '(028) 3899 9999';

  return (
    <footer className="border-t border-[#E4E4E0] bg-white text-[#5A606B]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2.5">
              <BrandMark className="h-7 w-7 shrink-0" />
              <span className="font-extrabold text-[#0A2540] tracking-tight text-sm uppercase">
                {tenDonVi}
              </span>
            </div>
            <p className="text-xs text-[#5A606B] max-w-sm leading-relaxed">
              Hệ thống quản lý hoạt động phong trào, điểm danh mã QR, thu đoàn phí, quản lý sổ đoàn
              và cấp giấy chứng nhận điện tử cho đoàn viên, thanh niên.
            </p>
            <div className="pt-1 font-mono-num text-[11px] text-[#5A606B]">
              Web Portal • Ứng dụng Android • REST API
            </div>
          </div>

          <div>
            <h4 className="font-bold text-[#141619] text-[11px] uppercase tracking-wider mb-3">
              Nghiệp Vụ Chính
            </h4>
            <ul className="space-y-2 text-xs text-[#5A606B]">
              <li>
                <Link href="/hoat-dong" className="flex items-center gap-2 hover:text-[#0047AB] transition">
                  <Check className="h-3.5 w-3.5 text-[#0047AB]" />
                  <span>Hoạt động &amp; Điểm danh QR</span>
                </Link>
              </li>
              <li>
                <Link href="/portal/doan-phi" className="flex items-center gap-2 hover:text-[#0047AB] transition">
                  <Check className="h-3.5 w-3.5 text-[#0047AB]" />
                  <span>Đoàn phí &amp; Sổ đoàn điện tử</span>
                </Link>
              </li>
              <li>
                <Link href="/portal/xep-loai" className="flex items-center gap-2 hover:text-[#0047AB] transition">
                  <Check className="h-3.5 w-3.5 text-[#0047AB]" />
                  <span>Bình bầu xếp loại Đoàn viên</span>
                </Link>
              </li>
              <li>
                <Link href="/verify" className="flex items-center gap-2 hover:text-[#0047AB] transition">
                  <Check className="h-3.5 w-3.5 text-[#0047AB]" />
                  <span>Xác thực Giấy chứng nhận</span>
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-[#141619] text-[11px] uppercase tracking-wider mb-3">
              Văn Phòng Đoàn
            </h4>
            <div className="space-y-2 text-xs text-[#5A606B]">
              <div className="flex items-start gap-2">
                <MapPin className="h-3.5 w-3.5 text-[#5A606B] shrink-0 mt-0.5" />
                <span>{diaChi}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-[#5A606B] shrink-0" />
                <span>{email}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-[#5A606B] shrink-0" />
                <span className="font-mono-num">{hotline}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-[#E4E4E0] flex flex-col sm:flex-row items-center justify-between text-xs text-[#5A606B] gap-2">
          <div>&copy; {new Date().getFullYear()} {tenDonVi}. Tất cả các quyền được bảo lưu.</div>
          <div className="flex items-center gap-4">
            <Link href="/verify" className="hover:text-[#141619] transition">Tra cứu chứng nhận</Link>
            <Link href="/chat" className="hover:text-[#141619] transition">Hỗ trợ</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default PublicFooter;
