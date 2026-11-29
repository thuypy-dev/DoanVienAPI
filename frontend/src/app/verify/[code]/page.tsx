'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { chungNhanApi } from '@/api/chungNhanApi';
import type { VerifyCertificateResponse } from '@/types';
import PublicLayout from '@/components/layout/PublicLayout';
import {
  ShieldCheck,
  AlertCircle,
  QrCode,
  ArrowLeft,
  Search,
} from 'lucide-react';
import Link from 'next/link';

export default function VerifyCertificatePage() {
  const params = useParams();
  const router = useRouter();
  const code = (params?.code as string) || '';

  const [result, setResult] = useState<VerifyCertificateResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [inputCode, setInputCode] = useState(code);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchVerify = async (certCode: string) => {
    if (!certCode) return;
    try {
      setLoading(true);
      const res = await chungNhanApi.verify(certCode);
      setResult(res);
    } catch (err: any) {
      setResult({
        valid: false,
        message: err.response?.data?.message || 'Giấy chứng nhận không tồn tại hoặc đã bị thu hồi.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (code) {
      setInputCode(code);
      fetchVerify(code);
    }
  }, [code]);

  const handleSearchNew = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputCode.trim();
    if (!trimmed) {
      setErrorMsg('Vui lòng nhập mã chứng nhận để kiểm tra.');
      return;
    }
    setErrorMsg(null);
    router.push(`/verify/${encodeURIComponent(trimmed)}`);
  };

  return (
    <PublicLayout>

      {/* Top Banner */}
      <section className="bg-[#0A2540] bg-architectural-grid border-b border-[#1A3A5C] text-white py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#94A3B8] hover:text-white transition mb-3"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Quay về Trang Chủ</span>
          </Link>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-[#93C5FD] mb-1">
                <span className="h-1.5 w-1.5 rounded-xs bg-[#C81E1E]" />
                <span>Kết Quả Xác Thực</span>
              </div>
              <h1 className="text-2xl font-extrabold tracking-tight">
                Kiểm Tra Giấy Chứng Nhận Điện Tử
              </h1>
            </div>

            {/* Inline Search */}
            <form onSubmit={handleSearchNew} noValidate className="flex gap-2 w-full md:w-96">
              <div className="relative flex-1">
                <QrCode className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8]" />
                <input
                  type="text"
                  placeholder="Nhập mã chứng nhận khác..."
                  value={inputCode}
                  onChange={(e) => {
                    setInputCode(e.target.value);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  className="w-full pl-9 pr-3 py-2 text-xs font-mono-num rounded-md border border-white/20 bg-white/10 text-white placeholder-[#94A3B8] focus:outline-none focus:border-white"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 bg-white text-[#0A2540] rounded-md text-xs font-bold hover:bg-[#F7F7F5] transition inline-flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <Search className="w-3.5 h-3.5" />
                <span>Kiểm tra</span>
              </button>
            </form>
          </div>
          {errorMsg && (
            <p className="text-xs text-rose-300 mt-2 font-medium">{errorMsg}</p>
          )}
        </div>
      </section>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        <div className="max-w-xl mx-auto">
          {loading ? (
            <div className="bg-white rounded-lg border border-[#E4E4E0] p-12 text-center text-[#5A606B]">
              <div className="inline-block animate-spin rounded-full h-7 w-7 border-2 border-[#0047AB] border-t-transparent mb-3" />
              <p className="text-sm font-medium text-[#141619]">Đang tra cứu cơ sở dữ liệu Đoàn Trường...</p>
            </div>
          ) : result?.valid && result.data ? (
            <div className="bg-white rounded-lg border border-[#E4E4E0] overflow-hidden">
              {/* Header Success */}
              <div className="bg-[#0E7C53] p-6 text-white text-center space-y-1.5">
                <div className="inline-flex p-2.5 rounded-full bg-white/15 text-white mb-1">
                  <ShieldCheck className="w-8 h-8" />
                </div>
                <h2 className="text-lg font-extrabold uppercase tracking-wide">
                  Giấy Chứng Nhận Hợp Lệ
                </h2>
                <p className="text-xs text-emerald-100 max-w-sm mx-auto">
                  Chứng nhận điện tử chính thức được cấp và lưu trữ trong hệ thống Đoàn TNCS Hồ Chí Minh
                </p>
              </div>

              {/* Details Content */}
              <div className="p-6 space-y-5 text-sm">
                <div className="p-3 bg-[#F7F7F5] rounded-md text-center font-mono-num font-bold text-xs text-[#0A2540] border border-[#E4E4E0]">
                  MÃ TRA CỨU: {result.data.maChungNhan}
                </div>

                {/* Thông tin sinh viên */}
                <div className="space-y-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#5A606B]">
                    Đoàn viên được cấp
                  </span>
                  <div className="bg-[#F7F7F5] p-4 rounded-md border border-[#E4E4E0] space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-[#5A606B]">Họ và tên:</span>
                      <span className="font-bold text-[#141619] text-sm">{result.data.hoTen}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#5A606B]">Mã số sinh viên:</span>
                      <span className="font-mono-num font-semibold text-[#141619]">{result.data.mssv}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#5A606B]">Chi đoàn / Lớp:</span>
                      <span className="font-medium text-[#141619]">{result.data.lop || '-'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#5A606B]">Khoa / Viện:</span>
                      <span className="font-medium text-[#141619]">{result.data.khoa || '-'}</span>
                    </div>
                  </div>
                </div>

                {/* Thông tin hoạt động */}
                <div className="space-y-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#5A606B]">
                    Hoạt động tham gia
                  </span>
                  <div className="bg-[#EDF2FA] border border-[#D4DFEF] p-4 rounded-md space-y-2 text-xs">
                    <div className="font-bold text-[#0A2540] text-sm">{result.data.tenHoatDong}</div>
                    <div className="flex justify-between pt-1">
                      <span className="text-[#5A606B]">Điểm rèn luyện tích lũy:</span>
                      <span className="font-mono-num font-bold text-[#0E7C53]">+{result.data.diemCong} điểm</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#5A606B]">Ngày cấp chứng nhận:</span>
                      <span className="font-mono-num font-medium text-[#141619]">
                        {new Date(result.data.ngayCap).toLocaleDateString('vi-VN')}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Đơn vị cấp */}
                <div className="p-4 rounded-md bg-[#F7F7F5] border border-[#E4E4E0] text-xs text-[#141619] space-y-1 text-center">
                  <p className="font-bold">{result.data.donViCap}</p>
                  <p className="text-[11px] text-[#5A606B]">Ký duyệt bởi: {result.data.nguoiKy}</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-lg border border-rose-200 p-8 text-center space-y-4">
              <div className="inline-flex p-3 rounded-full bg-rose-50 text-[#C81E1E] mb-1">
                <AlertCircle className="w-10 h-10" />
              </div>
              <h2 className="text-lg font-extrabold text-[#141619]">Chứng Nhận Không Hợp Lệ</h2>
              <p className="text-xs text-[#C81E1E] max-w-sm mx-auto font-medium">
                {result?.message || 'Không tìm thấy thông tin chứng nhận tương ứng trên hệ thống.'}
              </p>
              <p className="text-[11px] text-[#5A606B] max-w-xs mx-auto">
                Vui lòng kiểm tra lại chính xác ký tự trên mã chứng nhận hoặc liên hệ Văn phòng Đoàn trường để được hỗ trợ.
              </p>
            </div>
          )}
        </div>
      </main>
    </PublicLayout>
  );
}
