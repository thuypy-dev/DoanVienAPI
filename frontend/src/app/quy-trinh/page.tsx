'use client';

import React from 'react';
import Link from 'next/link';
import PublicLayout from '../../components/layout/PublicLayout';
import {
  QrCode,
  Award,
  Wallet,
  FolderArchive,
  Star,
  ArrowRight,
  Check,
} from 'lucide-react';

export default function QuyTrinhPage() {
  return (
    <PublicLayout>

      {/* Header Banner */}
      <section className="bg-[#0A2540] bg-architectural-grid border-b border-[#1A3A5C] text-white py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-[#93C5FD] mb-1.5">
            <span className="h-1.5 w-1.5 rounded-xs bg-[#C81E1E]" />
            <span>Hướng dẫn &amp; Quy chế</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Quy Trình Tham Gia &amp; Tính Điểm Rèn Luyện
          </h1>
          <p className="text-xs sm:text-sm text-[#CBD5E1] mt-1.5 max-w-2xl">
            Quy định thống nhất về đăng ký hoạt động, điểm danh QR, bình bầu xếp loại đoàn viên và cấp giấy chứng nhận điện tử.
          </p>
        </div>
      </section>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* 3 Bước Tham Gia */}
        <section className="rounded-lg border border-[#E4E4E0] bg-white overflow-hidden">
          <div className="px-6 py-5 border-b border-[#E4E4E0]">
            <span className="font-mono-num text-[11px] font-bold uppercase tracking-wider text-[#0047AB]">
              Quy trình chuẩn
            </span>
            <h2 className="text-lg font-extrabold text-[#141619] mt-0.5">
              3 Bước Tích Lũy Điểm Rèn Luyện
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#E4E4E0]">
            <div className="p-6">
              <div className="font-mono-num text-2xl font-bold text-[#0047AB] mb-2">01</div>
              <h3 className="font-bold text-sm text-[#141619]">Đăng Ký Hoạt Động</h3>
              <p className="text-xs text-[#5A606B] mt-2 leading-relaxed">
                Truy cập mục <strong>Hoạt Động Mới</strong>, chọn phong trào phù hợp và bấm &quot;Đăng Ký&quot; bằng tài khoản MSSV.
              </p>
            </div>
            <div className="p-6">
              <div className="font-mono-num text-2xl font-bold text-[#0047AB] mb-2">02</div>
              <h3 className="font-bold text-sm text-[#141619]">Quét Mã QR Check-in</h3>
              <p className="text-xs text-[#5A606B] mt-2 leading-relaxed">
                Tại sự kiện, dùng <strong>Ứng dụng Android Quản lý Đoàn viên</strong> quét mã QR của Ban Tổ chức để xác nhận có mặt.
              </p>
            </div>
            <div className="p-6">
              <div className="font-mono-num text-2xl font-bold text-[#0E7C53] mb-2">03</div>
              <h3 className="font-bold text-sm text-[#141619]">Nhận Điểm &amp; Chứng Nhận</h3>
              <p className="text-xs text-[#5A606B] mt-2 leading-relaxed">
                Điểm rèn luyện tự động cộng vào hồ sơ cá nhân và hệ thống cấp <strong>Giấy chứng nhận điện tử</strong> có mã QR xác thực.
              </p>
            </div>
          </div>
        </section>

        {/* Phân loại hoạt động & Thang điểm */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-lg border border-[#E4E4E0] bg-white p-6 space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-[#E4E4E0]">
              <Award className="w-5 h-5 text-[#0047AB]" />
              <h2 className="text-base font-extrabold text-[#141619]">Nhóm Hoạt Động &amp; Quy Đổi Điểm</h2>
            </div>

            <div className="divide-y divide-[#E4E4E0] text-xs">
              <div className="py-3 flex items-center justify-between">
                <div>
                  <div className="font-bold text-[#141619]">Tình nguyện &amp; Cộng đồng</div>
                  <div className="text-[#5A606B]">Chủ Nhật Xanh, Tiếp sức mùa thi, Hiến máu</div>
                </div>
                <span className="font-mono-num font-bold text-[#0E7C53]">+20 đến +50 ĐRL</span>
              </div>
              <div className="py-3 flex items-center justify-between">
                <div>
                  <div className="font-bold text-[#141619]">Học thuật &amp; Kỹ năng mềm</div>
                  <div className="text-[#5A606B]">Hội thảo chuyên đề, Cuộc thi học thuật</div>
                </div>
                <span className="font-mono-num font-bold text-[#0047AB]">+15 đến +40 ĐRL</span>
              </div>
              <div className="py-3 flex items-center justify-between">
                <div>
                  <div className="font-bold text-[#141619]">Chính trị &amp; Tư tưởng</div>
                  <div className="text-[#5A606B]">Về nguồn, Rung chuông vàng, Học tập nghị quyết</div>
                </div>
                <span className="font-mono-num font-bold text-[#C81E1E]">+30 đến +60 ĐRL</span>
              </div>
              <div className="py-3 flex items-center justify-between">
                <div>
                  <div className="font-bold text-[#141619]">Văn hóa - Thể thao - Mỹ thuật</div>
                  <div className="text-[#5A606B]">Hội thao truyền thống, Giao lưu văn nghệ</div>
                </div>
                <span className="font-mono-num font-bold text-[#B45309]">+10 đến +40 ĐRL</span>
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-[#E4E4E0] bg-white p-6 space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-[#E4E4E0]">
              <Star className="w-5 h-5 text-[#0047AB]" />
              <h2 className="text-base font-extrabold text-[#141619]">Nghiệp Vụ Đoàn Viên Trên Cổng</h2>
            </div>

            <ul className="space-y-3 text-xs text-[#5A606B]">
              <li className="flex items-start gap-2.5">
                <Wallet className="w-4 h-4 text-[#0047AB] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[#141619]">Đoàn phí trực tuyến:</strong> Tra cứu kỳ thu theo năm học, thanh toán qua VietQR và lưu biên lai điện tử.
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <FolderArchive className="w-4 h-4 text-[#0047AB] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[#141619]">Quản lý Sổ đoàn:</strong> Xem vị trí lưu kho tại Văn phòng Đoàn và gửi yêu cầu rút sổ sinh hoạt hè / tốt nghiệp.
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#0E7C53] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[#141619]">Bình bầu &amp; Xếp loại:</strong> Tự đánh giá rèn luyện cuối năm học theo thang điểm 100, xét danh hiệu Đoàn viên Ưu tú.
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <QrCode className="w-4 h-4 text-[#0E7C53] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[#141619]">Chứng nhận điện tử:</strong> Tự động cấp khi hoàn tất điểm danh và hỗ trợ xác thực công khai không cần đăng nhập.
                </div>
              </li>
            </ul>

            <div className="pt-3 border-t border-[#E4E4E0] flex flex-wrap gap-2.5">
              <Link
                href="/hoat-dong"
                className="inline-flex items-center gap-1.5 rounded-md bg-[#0047AB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#003A8C] transition"
              >
                <span>Xem hoạt động đang mở</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/verify"
                className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E4E0] bg-[#F7F7F5] px-4 py-2 text-xs font-semibold text-[#141619] hover:bg-[#EFEFEA] transition"
              >
                <span>Tra cứu chứng nhận</span>
              </Link>
            </div>
          </div>
        </section>
      </main>
    </PublicLayout>
  );
}
