'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { hoatDongApi } from '../api/hoatDongApi';
import { useAuth } from '../context/AuthContext';
import type { HoatDong } from '../types';
import PublicLayout from '../components/layout/PublicLayout';
import {
  Calendar,
  MapPin,
  Clock,
  Award,
  Search,
  QrCode,
  CheckCircle2,
  ArrowRight,
  UserCheck,
  ShieldAlert,
  ShieldCheck,
  MessageSquare,
  Users,
} from 'lucide-react';

export default function HomePage() {
  const [hoatDongs, setHoatDongs] = useState<HoatDong[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  const { isAuthenticated } = useAuth();
  const [registeringId, setRegisteringId] = useState<number | null>(null);
  const [myRegisteredIds, setMyRegisteredIds] = useState<number[]>([]);
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const router = useRouter();

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const list = await hoatDongApi.getAll();
        setHoatDongs(list);

        if (isAuthenticated) {
          try {
            const history = await hoatDongApi.getLichSu();
            setMyRegisteredIds(history.map((h) => h.hoatDongId));
          } catch {
            // Không phải tài khoản sinh viên
          }
        }
      } catch (err) {
        console.error('Lỗi tải hoạt động:', err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [isAuthenticated]);

  const handleRegisterActivity = async (hd: HoatDong) => {
    if (!isAuthenticated) {
      setFeedbackMsg({
        type: 'error',
        text: 'Vui lòng đăng nhập bằng tài khoản đoàn viên để đăng ký tham gia hoạt động này!',
      });
      setTimeout(() => {
        router.push('/login');
      }, 1500);
      return;
    }

    try {
      setRegisteringId(hd.id);
      setFeedbackMsg(null);
      await hoatDongApi.dangKy(hd.id);
      setMyRegisteredIds((prev) => [...prev, hd.id]);
      setHoatDongs((prev) =>
        prev.map((item) =>
          item.id === hd.id
            ? { ...item, soLuongDaDangKy: (item.soLuongDaDangKy || 0) + 1 }
            : item
        )
      );
      setFeedbackMsg({
        type: 'success',
        text: `Đăng ký thành công hoạt động "${hd.tenHoatDong}"! Điểm rèn luyện sẽ được cộng khi bạn điểm danh.`,
      });
    } catch (err: any) {
      setFeedbackMsg({
        type: 'error',
        text: err.response?.data?.message || err.response?.data || 'Đăng ký không thành công.',
      });
    } finally {
      setRegisteringId(null);
    }
  };

  const now = new Date();
  const upcomingOrActive = hoatDongs.filter((hd) => new Date(hd.thoiGianKetThuc) >= now);
  const baseList = upcomingOrActive.length > 0 ? upcomingOrActive : hoatDongs;

  const displayedHoatDongs = baseList
    .filter((hd) => {
      const q = searchTerm.trim().toLowerCase();
      if (!q) return true;
      return (
        hd.tenHoatDong.toLowerCase().includes(q) ||
        hd.diaDiem?.toLowerCase().includes(q) ||
        hd.moTa?.toLowerCase().includes(q)
      );
    })
    .slice(0, 6);

  return (
    <PublicLayout>

      {/* Banner đầu trang */}
      <section className="bg-[#0A2540] bg-architectural-grid border-b border-[#1A3A5C] text-white py-14 sm:py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 border border-white/15 bg-white/5 px-3 py-1 rounded-sm text-[11px] font-bold uppercase tracking-widest text-[#E2E8F0]">
              <span className="h-2 w-2 rounded-xs bg-[#C81E1E]" />
              <span>Năm học Thanh Niên Tình Nguyện &amp; Sáng Tạo</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.15] text-white">
              Cổng Đăng Ký Hoạt Động &amp; Quản Lý Rèn Luyện Đoàn Viên
            </h1>

            <p className="max-w-xl text-sm sm:text-base text-[#CBD5E1] leading-relaxed">
              Theo dõi các phong trào tình nguyện, hội thảo kỹ năng, điểm danh QR tức thì và
              tra cứu đoàn phí, sổ đoàn, giấy chứng nhận điện tử trên cùng một hệ thống.
            </p>

            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <Link
                href="/hoat-dong"
                className="inline-flex items-center justify-center gap-2 rounded-md bg-white px-5 py-3 text-xs sm:text-sm font-bold text-[#0A2540] hover:bg-[#F7F7F5] transition"
              >
                <span>Xem tất cả hoạt động</span>
                <ArrowRight className="h-4 w-4" />
              </Link>

              {!isAuthenticated && (
                <Link
                  href="/register"
                  className="inline-flex items-center justify-center gap-2 rounded-md border border-white/25 bg-transparent px-5 py-3 text-xs sm:text-sm font-semibold text-white hover:bg-white/10 transition"
                >
                  <UserCheck className="h-4 w-4" />
                  <span>Đăng ký tài khoản đoàn viên</span>
                </Link>
              )}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-lg border border-white/15 bg-[#0F2F4F] overflow-hidden">
              <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between">
                <span className="font-mono-num text-[11px] font-bold uppercase tracking-wider text-[#94A3B8]">
                  BẢNG TIN HỆ THỐNG
                </span>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Đang hoạt động
                </span>
              </div>

              <div className="divide-y divide-white/10">
                <div className="px-5 py-4 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-semibold text-white">Phong trào trong năm học</div>
                    <div className="text-[11px] text-[#94A3B8] mt-0.5">
                      {upcomingOrActive.length} hoạt động sắp / đang diễn ra
                    </div>
                  </div>
                  <div className="font-mono-num text-2xl font-bold text-white">
                    {hoatDongs.length}
                  </div>
                </div>

                <div className="px-5 py-3.5 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <QrCode className="h-4 w-4 text-[#93C5FD] shrink-0" />
                    <div>
                      <div className="text-xs font-semibold text-white">Điểm danh bằng mã QR</div>
                      <div className="text-[11px] text-[#94A3B8]">Đồng bộ App Android &amp; Cổng Web</div>
                    </div>
                  </div>
                  <span className="font-mono-num text-[11px] font-semibold text-[#93C5FD]">Tức thì</span>
                </div>

                <Link
                  href="/verify"
                  className="px-5 py-3.5 flex items-center justify-between hover:bg-white/5 transition group"
                >
                  <div className="flex items-center gap-3">
                    <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
                    <div>
                      <div className="text-xs font-semibold text-white group-hover:text-emerald-300 transition">
                        Tra cứu Giấy chứng nhận điện tử
                      </div>
                      <div className="text-[11px] text-[#94A3B8]">Xác thực công khai bằng mã QR</div>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-[#94A3B8] group-hover:text-white transition" />
                </Link>

                <Link
                  href="/chat"
                  className="px-5 py-3.5 flex items-center justify-between hover:bg-white/5 transition group"
                >
                  <div className="flex items-center gap-3">
                    <MessageSquare className="h-4 w-4 text-[#CBD5E1] shrink-0" />
                    <div>
                      <div className="text-xs font-semibold text-white">Kênh Hỗ trợ Đoàn viên</div>
                      <div className="text-[11px] text-[#94A3B8]">Giải đáp trực tuyến cùng Ban Tổ chức</div>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-[#94A3B8] group-hover:text-white transition" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <main id="hoat-dong" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex-1 w-full space-y-8">
        {feedbackMsg && (
          <div
            className={`flex items-start gap-3 rounded-md p-4 text-sm font-semibold border ${
              feedbackMsg.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-rose-50 border-rose-200 text-rose-800'
            }`}
          >
            {feedbackMsg.type === 'success' ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <ShieldAlert className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
            )}
            <span>{feedbackMsg.text}</span>
          </div>
        )}

        {/* Section Title & Search */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E4E4E0] pb-6">
          <div>
            <div className="font-mono-num text-[11px] font-bold uppercase tracking-wider text-[#0047AB] mb-1">
              Hoạt động sắp &amp; đang diễn ra
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#141619] tracking-tight">
              Hoạt Động Đang Mở Đăng Ký
            </h2>
            <p className="text-xs sm:text-sm text-[#5A606B] mt-1">
              Hiển thị các hoạt động mới nhất còn hạn đăng ký. Bấm vào sự kiện để xem kế hoạch chi tiết.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="flex items-center gap-2.5 rounded-md border border-[#D4D4CE] bg-white px-3.5 py-2 w-full md:w-72 focus-within:border-[#0047AB]">
              <Search className="h-4 w-4 text-[#5A606B] shrink-0" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Tìm tên hoạt động, địa điểm..."
                className="w-full text-xs sm:text-sm text-[#141619] placeholder-[#94A3B8] focus:outline-none bg-transparent"
              />
            </div>

            <Link
              href="/hoat-dong"
              className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[#E4E4E0] bg-white px-4 py-2 text-xs font-semibold text-[#0047AB] hover:bg-[#EDF2FA] transition whitespace-nowrap"
            >
              <span>Xem tất cả ({hoatDongs.length})</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Activities Grid */}
        {loading ? (
          <div className="py-24 text-center">
            <div className="inline-block h-7 w-7 animate-spin rounded-full border-2 border-[#0047AB] border-t-transparent mb-3" />
            <p className="text-sm font-medium text-[#5A606B]">Đang tải danh sách hoạt động...</p>
          </div>
        ) : displayedHoatDongs.length === 0 ? (
          <div className="py-20 text-center rounded-lg border border-dashed border-[#D4D4CE] bg-white p-8">
            <Calendar className="mx-auto h-10 w-10 text-[#94A3B8] mb-3" />
            <h3 className="text-base font-bold text-[#141619]">Không tìm thấy hoạt động nào</h3>
            <p className="text-xs text-[#5A606B] mt-1">
              Thử tìm kiếm với từ khóa khác hoặc xem danh sách đầy đủ các hoạt động đã tổ chức.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedHoatDongs.map((hd) => {
              const isRegistered = myRegisteredIds.includes(hd.id);
              const isPast = new Date(hd.thoiGianKetThuc) < now;
              const limit = hd.soLuongGioiHan || 0;
              const count = hd.soLuongDaDangKy || 0;
              const isFull = limit > 0 && count >= limit;
              const isAlmostFull = limit > 0 && !isFull && count / limit >= 0.8;

              return (
                <div
                  key={hd.id}
                  className="rounded-lg border border-[#E4E4E0] bg-white overflow-hidden hover:border-[#0047AB] transition-colors flex flex-col justify-between group"
                >
                  <Link
                    href={`/hoat-dong/${hd.id}`}
                    className="relative h-44 w-full bg-[#EFEFEA] overflow-hidden border-b border-[#E4E4E0] block"
                  >
                    {hd.imageUrl ? (
                      <img
                        src={hd.imageUrl}
                        alt={hd.tenHoatDong}
                        className="h-full w-full object-cover group-hover:scale-[1.02] transition duration-300"
                      />
                    ) : (
                      <div className="h-full w-full bg-[#0A2540] bg-architectural-grid flex items-center justify-center text-white/60">
                        <Calendar className="h-10 w-10" />
                      </div>
                    )}

                    {isAlmostFull && (
                      <div className="absolute top-3 left-3">
                        <span className="rounded-sm bg-[#B45309] px-2 py-0.5 text-[11px] font-bold text-white">
                          Sắp hết chỗ
                        </span>
                      </div>
                    )}

                    <div className="absolute top-3 right-3">
                      <span className="font-mono-num inline-flex items-center gap-1 rounded-sm bg-[#0A2540] border border-white/15 px-2.5 py-1 text-xs font-bold text-white">
                        <Award className="h-3.5 w-3.5 text-amber-400" />
                        +{hd.diemCong} ĐRL
                      </span>
                    </div>
                  </Link>

                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <Link
                        href={`/hoat-dong/${hd.id}`}
                        className="block text-base font-bold text-[#141619] group-hover:text-[#0047AB] transition line-clamp-2 leading-snug"
                      >
                        {hd.tenHoatDong}
                      </Link>
                      {hd.moTa && (
                        <p className="text-xs text-[#5A606B] mt-2 line-clamp-2 leading-relaxed">
                          {hd.moTa}
                        </p>
                      )}

                      <div className="mt-4 space-y-1.5 text-xs text-[#5A606B]">
                        <div className="flex items-center gap-2">
                          <MapPin className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{hd.diaDiem || 'Địa điểm thông báo sau'}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="h-3.5 w-3.5 shrink-0" />
                          <span className="font-mono-num">
                            {new Date(hd.thoiGianBatDau).toLocaleString('vi-VN', {
                              dateStyle: 'short',
                              timeStyle: 'short',
                            })}
                          </span>
                        </div>
                        {limit > 0 && (
                          <div className="flex items-center gap-2">
                            <Users className="h-3.5 w-3.5 shrink-0" />
                            <span className="font-mono-num">
                              Suất đăng ký: <strong className="text-[#141619]">{count}/{limit}</strong>
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="mt-5 pt-4 border-t border-[#E4E4E0] flex items-center gap-2">
                      <Link
                        href={`/hoat-dong/${hd.id}`}
                        className="flex-1 text-center rounded-md border border-[#E4E4E0] bg-white py-2 text-xs font-semibold text-[#141619] hover:bg-[#F7F7F5] transition"
                      >
                        Chi tiết
                      </Link>

                      {isRegistered ? (
                        <div className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-md bg-emerald-50 border border-emerald-200 py-2 text-xs font-semibold text-emerald-800">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>Đã đăng ký</span>
                        </div>
                      ) : isPast ? (
                        <button
                          disabled
                          className="flex-1 rounded-md bg-[#F7F7F5] border border-[#E4E4E0] py-2 text-xs font-medium text-[#94A3B8] cursor-not-allowed"
                        >
                          Đã kết thúc
                        </button>
                      ) : isFull ? (
                        <button
                          disabled
                          className="flex-1 rounded-md bg-[#F7F7F5] border border-[#E4E4E0] py-2 text-xs font-medium text-[#94A3B8] cursor-not-allowed"
                        >
                          Hết suất
                        </button>
                      ) : (
                        <button
                          onClick={() => handleRegisterActivity(hd)}
                          disabled={registeringId === hd.id}
                          className="flex-1 rounded-md bg-[#0047AB] py-2 text-xs font-semibold text-white hover:bg-[#003A8C] transition disabled:opacity-50 cursor-pointer"
                        >
                          {registeringId === hd.id ? 'Đang gửi...' : 'Đăng Ký'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Section: 3 Bước Tham Gia Hoạt Động */}
        <section id="ve-chung-toi" className="pt-8">
          <div className="rounded-lg border border-[#E4E4E0] bg-white overflow-hidden">
            <div className="px-6 py-6 sm:px-8 border-b border-[#E4E4E0] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="font-mono-num text-[11px] font-bold uppercase tracking-wider text-[#0047AB]">
                  Quy trình ghi nhận
                </span>
                <h2 className="text-xl font-extrabold text-[#141619] mt-0.5">
                  3 Bước Nhận Điểm Rèn Luyện Đoàn Viên
                </h2>
              </div>
              <Link
                href="/quy-trinh"
                className="text-xs font-semibold text-[#0047AB] hover:underline inline-flex items-center gap-1"
              >
                <span>Xem chi tiết quy chế</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#E4E4E0]">
              <div className="p-6 sm:p-8">
                <div className="font-mono-num text-2xl font-bold text-[#0047AB] mb-3">01</div>
                <h3 className="font-bold text-sm text-[#141619]">Đăng Ký Tài Khoản &amp; Hoạt Động</h3>
                <p className="text-xs text-[#5A606B] mt-2 leading-relaxed">
                  Đoàn viên đăng nhập bằng MSSV, duyệt danh sách phong trào đang mở trên cổng và xác nhận tham gia.
                </p>
              </div>

              <div className="p-6 sm:p-8">
                <div className="font-mono-num text-2xl font-bold text-[#0047AB] mb-3">02</div>
                <h3 className="font-bold text-sm text-[#141619]">Điểm Danh Bằng Mã QR</h3>
                <p className="text-xs text-[#5A606B] mt-2 leading-relaxed">
                  Tại buổi tổ chức, quét mã QR qua ứng dụng Android hoặc nhập mã hoạt động trên cổng Web để hoàn tất check-in.
                </p>
              </div>

              <div className="p-6 sm:p-8">
                <div className="font-mono-num text-2xl font-bold text-[#0E7C53] mb-3">03</div>
                <h3 className="font-bold text-sm text-[#141619]">Tự Động Cộng Điểm &amp; Cấp Chứng Nhận</h3>
                <p className="text-xs text-[#5A606B] mt-2 leading-relaxed">
                  Ngay sau khi điểm danh, điểm rèn luyện được cộng vào hồ sơ và hệ thống tự động cấp Giấy chứng nhận điện tử có mã QR.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </PublicLayout>
  );
}
