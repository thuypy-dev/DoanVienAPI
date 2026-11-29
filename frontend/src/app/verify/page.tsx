'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { QrCode, Search, Award, ArrowLeft, ShieldCheck, AlertCircle } from 'lucide-react';
import PublicLayout from '../../components/layout/PublicLayout';

export default function VerifyGeneralPage() {
  const router = useRouter();
  const [inputCode, setInputCode] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputCode.trim();
    if (!trimmed) {
      setErrorMsg('Vui lòng nhập mã chứng nhận để tiến hành tra cứu.');
      return;
    }
    setErrorMsg(null);
    router.push(`/verify/${encodeURIComponent(trimmed)}`);
  };

  return (
    <PublicLayout>

      {/* Top Banner */}
      <section className="bg-[#0A2540] bg-architectural-grid border-b border-[#1A3A5C] text-white py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#94A3B8] hover:text-white transition mb-4"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Quay về Trang Chủ</span>
          </Link>
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-[#93C5FD] mb-1.5">
            <span className="h-1.5 w-1.5 rounded-xs bg-[#C81E1E]" />
            <span>Cổng Xác Thực Công Khai</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Tra Cứu Giấy Chứng Nhận Điện Tử
          </h1>
          <p className="text-xs sm:text-sm text-[#CBD5E1] mt-1.5 max-w-2xl">
            Kiểm tra tính hợp lệ và thông tin chi tiết của Giấy chứng nhận tham gia hoạt động phong trào Đoàn TNCS Hồ Chí Minh.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        <div className="max-w-lg mx-auto">
          <div className="bg-white rounded-lg border border-[#E4E4E0] p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-3 pb-4 border-b border-[#E4E4E0]">
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-[#EDF2FA] text-[#0047AB] shrink-0">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-[#141619]">Nhập mã chứng nhận</h2>
                <p className="text-xs text-[#5A606B]">
                  Mã được in ở góc dưới bên trái trên mỗi giấy chứng nhận
                </p>
              </div>
            </div>

            {errorMsg && (
              <div className="flex items-start gap-2 rounded-md bg-rose-50 border border-rose-200 p-3 text-xs font-semibold text-rose-800">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSearch} noValidate className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5A606B] mb-1.5">
                  Mã tra cứu điện tử
                </label>
                <div className="relative">
                  <QrCode className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8]" />
                  <input
                    type="text"
                    placeholder="Ví dụ: CN-2026-HD1-2280603134"
                    value={inputCode}
                    onChange={(e) => {
                      setInputCode(e.target.value);
                      if (errorMsg) setErrorMsg(null);
                    }}
                    className="w-full pl-9 pr-4 py-2.5 text-sm font-mono-num rounded-md border border-[#D4D4CE] bg-white text-[#141619] placeholder-[#94A3B8] focus:outline-none focus:border-[#0047AB] transition"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 px-4 bg-[#0047AB] text-white rounded-md text-sm font-semibold hover:bg-[#003A8C] transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <Search className="w-4 h-4" />
                <span>Tra cứu xác thực</span>
              </button>
            </form>

            <div className="pt-4 border-t border-[#E4E4E0] flex items-center justify-center gap-1.5 text-xs text-[#0E7C53] font-semibold">
              <ShieldCheck className="w-4 h-4" />
              <span>Dữ liệu xác thực trực tiếp từ hệ thống Đoàn Trường</span>
            </div>
          </div>
        </div>
      </main>
    </PublicLayout>
  );
}
