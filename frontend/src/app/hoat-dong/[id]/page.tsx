'use client';

import React, { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { hoatDongApi } from '../../../api/hoatDongApi';
import { useAuth } from '../../../context/AuthContext';
import type { HoatDong } from '../../../types';
import PublicLayout from '../../../components/layout/PublicLayout';
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Clock,
  Award,
  Users,
  CheckCircle2,
  ShieldAlert,
  Share2,
  Check,
  QrCode,
  Maximize2,
  X,
} from 'lucide-react';

export default function PublicActivityDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const activityId = Number(id);
  const router = useRouter();
  const { isAuthenticated } = useAuth();

  const [activity, setActivity] = useState<HoatDong | null>(null);
  const [loading, setLoading] = useState(true);
  const [isRegistered, setIsRegistered] = useState(false);
  const [registering, setRegistering] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const list = await hoatDongApi.getAll();
        const found = list.find((item) => item.id === activityId) || null;
        setActivity(found);

        if (isAuthenticated && found) {
          try {
            const history = await hoatDongApi.getLichSu();
            setIsRegistered(history.some((h) => h.hoatDongId === found.id));
          } catch {
            // Không phải sinh viên
          }
        }
      } catch (err) {
        console.error('Lỗi tải chi tiết hoạt động:', err);
      } finally {
        setLoading(false);
      }
    };

    if (activityId) {
      loadData();
    }
  }, [activityId, isAuthenticated]);

  const handleRegister = async () => {
    if (!activity) return;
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
      setRegistering(true);
      setFeedbackMsg(null);
      await hoatDongApi.dangKy(activity.id);
      setIsRegistered(true);
      setActivity((prev) =>
        prev ? { ...prev, soLuongDaDangKy: (prev.soLuongDaDangKy || 0) + 1 } : prev
      );
      setFeedbackMsg({
        type: 'success',
        text: `Đăng ký thành công hoạt động "${activity.tenHoatDong}"!`,
      });
    } catch (err: any) {
      setFeedbackMsg({
        type: 'error',
        text: err.response?.data?.message || err.response?.data || 'Đăng ký không thành công.',
      });
    } finally {
      setRegistering(false);
    }
  };

  const handleCopyLink = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const getLoaiLabel = (loai?: string) => {
    switch (loai) {
      case 'TinhNguyen':
        return 'Tình nguyện';
      case 'HocThuat':
        return 'Học thuật';
      case 'VanTheMy':
        return 'Văn thể mỹ';
      case 'ChinhTriTuTuong':
        return 'Chính trị';
      default:
        return 'Phong trào';
    }
  };

  if (loading) {
    return (
      <PublicLayout>
        <div className="flex items-center justify-center py-24">
          <div className="text-center">
            <div className="inline-block h-7 w-7 animate-spin rounded-full border-2 border-[#0047AB] border-t-transparent mb-3" />
            <p className="text-sm font-medium text-[#5A606B]">Đang tải thông tin hoạt động...</p>
          </div>
        </div>
      </PublicLayout>
    );
  }

  if (!activity) {
    return (
      <PublicLayout>
        <div className="max-w-7xl mx-auto w-full px-4 py-16">
          <div className="max-w-lg mx-auto rounded-lg border border-[#E4E4E0] bg-white p-10 text-center space-y-4">
            <Calendar className="h-10 w-10 text-[#94A3B8] mx-auto" />
            <h1 className="text-lg font-extrabold text-[#141619]">Không tìm thấy hoạt động</h1>
            <p className="text-xs text-[#5A606B]">
              Hoạt động này có thể đã bị xóa hoặc đường dẫn không hợp lệ.
            </p>
            <Link
              href="/hoat-dong"
              className="inline-flex items-center gap-1.5 rounded-md bg-[#0047AB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#003A8C] transition"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Xem danh sách hoạt động</span>
            </Link>
          </div>
        </div>
      </PublicLayout>
    );
  }

  const isPast = new Date(activity.thoiGianKetThuc) < new Date();
  const limit = activity.soLuongGioiHan || 0;
  const count = activity.soLuongDaDangKy || 0;
  const isFull = limit > 0 && count >= limit;
  const fillRatio = limit > 0 ? Math.min(100, Math.round((count / limit) * 100)) : 0;

  return (
    <PublicLayout>

      {/* Header Banner */}
      <section className="bg-[#0A2540] bg-architectural-grid border-b border-[#1A3A5C] text-white py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <Link
            href="/hoat-dong"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#94A3B8] hover:text-white transition mb-4"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Quay lại Danh sách hoạt động</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2 mb-2.5">
            <span className="rounded-sm bg-white/15 border border-white/20 px-2.5 py-0.5 text-[11px] font-bold text-white">
              {getLoaiLabel(activity.loaiHoatDong)}
            </span>
            <span className="font-mono-num inline-flex items-center gap-1 rounded-sm bg-amber-400 px-2.5 py-0.5 text-[11px] font-bold text-[#0A2540]">
              <Award className="h-3 w-3" />
              +{activity.diemCong} ĐRL
            </span>
            <span className="font-mono-num rounded-sm bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#CBD5E1]">
              ID #{activity.id}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-snug">
            {activity.tenHoatDong}
          </h1>
        </div>
      </section>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-6">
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

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Content */}
          <div className="lg:col-span-8 space-y-6">
            {/* Image */}
            <div className="rounded-lg border border-[#E4E4E0] bg-white overflow-hidden">
              <div className="h-64 sm:h-80 w-full bg-[#0A2540] bg-architectural-grid overflow-hidden">
                {activity.imageUrl ? (
                  <img
                    src={activity.imageUrl}
                    alt={activity.tenHoatDong}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="h-full w-full flex items-center justify-center text-white/50">
                    <Calendar className="h-14 w-14" />
                  </div>
                )}
              </div>

              <div className="p-6 space-y-4">
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#5A606B]">
                  Kế hoạch &amp; Nội dung chi tiết
                </h2>
                <p className="text-sm text-[#141619] whitespace-pre-wrap leading-relaxed">
                  {activity.moTa || 'Ban tổ chức đang cập nhật nội dung chi tiết cho hoạt động này.'}
                </p>
              </div>
            </div>
          </div>

          {/* Right Action Sidebar */}
          <div className="lg:col-span-4 space-y-5">
            <div className="rounded-lg border border-[#E4E4E0] bg-white p-5 space-y-4">
              <div className="text-xs font-bold uppercase tracking-wider text-[#5A606B]">
                Thông tin tổ chức
              </div>

              <div className="space-y-3 text-xs">
                <div className="flex items-start gap-2.5">
                  <MapPin className="h-4 w-4 text-[#C81E1E] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-[#5A606B]">Địa điểm</div>
                    <div className="font-bold text-[#141619] mt-0.5">
                      {activity.diaDiem || 'Thông báo sau'}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Clock className="h-4 w-4 text-[#0047AB] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-[#5A606B]">Thời gian bắt đầu</div>
                    <div className="font-mono-num font-bold text-[#141619] mt-0.5">
                      {new Date(activity.thoiGianBatDau).toLocaleString('vi-VN')}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Calendar className="h-4 w-4 text-[#0047AB] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-[#5A606B]">Thời gian kết thúc</div>
                    <div className="font-mono-num font-bold text-[#141619] mt-0.5">
                      {new Date(activity.thoiGianKetThuc).toLocaleString('vi-VN')}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Users className="h-4 w-4 text-[#0E7C53] shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[#5A606B]">Số lượng tham gia</span>
                      <span className="font-mono-num font-bold text-[#141619]">
                        {limit > 0 ? `${count} / ${limit}` : `${count} (Không giới hạn)`}
                      </span>
                    </div>
                    {limit > 0 && (
                      <div className="mt-1.5 h-1.5 w-full rounded-full bg-[#EFEFEA] overflow-hidden">
                        <div
                          className={`h-full transition-all ${
                            fillRatio >= 80 ? 'bg-[#B45309]' : 'bg-[#0047AB]'
                          }`}
                          style={{ width: `${fillRatio}%` }}
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-[#E4E4E0] space-y-2.5">
                {isRegistered ? (
                  <div className="w-full inline-flex items-center justify-center gap-1.5 rounded-md bg-emerald-50 border border-emerald-200 py-2.5 text-xs font-bold text-emerald-800">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Bạn đã đăng ký hoạt động này</span>
                  </div>
                ) : isPast ? (
                  <button
                    disabled
                    className="w-full rounded-md bg-[#F7F7F5] border border-[#E4E4E0] py-2.5 text-xs font-semibold text-[#94A3B8] cursor-not-allowed"
                  >
                    Hoạt động đã kết thúc
                  </button>
                ) : isFull ? (
                  <button
                    disabled
                    className="w-full rounded-md bg-[#F7F7F5] border border-[#E4E4E0] py-2.5 text-xs font-semibold text-[#94A3B8] cursor-not-allowed"
                  >
                    Đã đủ số lượng đăng ký
                  </button>
                ) : (
                  <button
                    onClick={handleRegister}
                    disabled={registering}
                    className="w-full rounded-md bg-[#0047AB] py-2.5 text-xs font-bold text-white hover:bg-[#003A8C] transition disabled:opacity-60 cursor-pointer"
                  >
                    {registering ? 'Đang gửi đăng ký...' : 'Đăng Ký Tham Gia Ngay'}
                  </button>
                )}

                <button
                  onClick={handleCopyLink}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-md border border-[#E4E4E0] bg-[#F7F7F5] py-2 text-xs font-semibold text-[#141619] hover:bg-[#EFEFEA] transition cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#0E7C53]" />
                      <span>Đã sao chép đường dẫn</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="h-3.5 w-3.5" />
                      <span>Chia sẻ link hoạt động</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* QR Box */}
            <div
              onClick={() => setShowQrModal(true)}
              className="rounded-lg border border-[#E4E4E0] bg-white p-5 flex items-center justify-between gap-4 hover:border-[#0047AB] transition cursor-pointer group"
              title="Bấm để phóng to mã QR"
            >
              <div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#141619] group-hover:text-[#0047AB] transition">
                  <QrCode className="h-4 w-4 text-[#0047AB]" />
                  <span>Mã QR Điểm Danh</span>
                </div>
                <p className="text-[11px] text-[#5A606B] mt-1">
                  Quét bằng App Android khi tham gia sự kiện để nhận +{activity.diemCong} ĐRL.
                </p>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0047AB] mt-2">
                  <Maximize2 className="h-3 w-3" />
                  <span>Bấm vào để phóng to</span>
                </span>
              </div>
              <img
                src={hoatDongApi.getQrCodeUrl(activity.id)}
                alt="QR Code"
                className="h-20 w-20 rounded-sm border border-[#E4E4E0] bg-white p-1 shrink-0 group-hover:scale-105 transition"
              />
            </div>
          </div>
        </div>
      </main>

      {/* Modal Phóng To Mã QR */}
      {showQrModal && (
        <div
          onClick={() => setShowQrModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A2540]/75 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-lg border border-[#E4E4E0] bg-white p-6 text-center space-y-4 relative"
          >
            <button
              type="button"
              onClick={() => setShowQrModal(false)}
              className="absolute top-3.5 right-3.5 rounded-md p-1.5 text-[#5A606B] hover:bg-[#F7F7F5] hover:text-[#141619] transition cursor-pointer"
              aria-label="Đóng"
            >
              <X className="h-5 w-5" />
            </button>

            <div>
              <div className="font-mono-num text-[11px] font-bold uppercase tracking-wider text-[#0047AB]">
                Mã QR Điểm Danh • ID #{activity.id}
              </div>
              <h3 className="text-base font-extrabold text-[#141619] mt-1 line-clamp-2">
                {activity.tenHoatDong}
              </h3>
            </div>

            <div className="inline-block p-4 rounded-lg border border-[#E4E4E0] bg-white">
              <img
                src={hoatDongApi.getQrCodeUrl(activity.id)}
                alt="QR Code Phóng To"
                className="w-64 h-64 sm:w-72 sm:h-72 object-contain mx-auto"
              />
            </div>

            <p className="text-xs text-[#5A606B]">
              Đưa camera App Android vào mã QR phía trên để điểm danh và nhận{' '}
              <strong className="font-mono-num text-[#0E7C53]">+{activity.diemCong} ĐRL</strong>.
            </p>

            <button
              type="button"
              onClick={() => setShowQrModal(false)}
              className="w-full rounded-md bg-[#0047AB] py-2.5 text-xs font-semibold text-white hover:bg-[#003A8C] transition cursor-pointer"
            >
              Đóng
            </button>
          </div>
        </div>
      )}
    </PublicLayout>
  );
}
