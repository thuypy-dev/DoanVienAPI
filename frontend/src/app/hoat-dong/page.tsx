'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { hoatDongApi } from '../../api/hoatDongApi';
import { useAuth } from '../../context/AuthContext';
import type { HoatDong } from '../../types';
import PublicLayout from '../../components/layout/PublicLayout';
import {
  Calendar,
  MapPin,
  Clock,
  Award,
  Search,
  CheckCircle2,
  ShieldAlert,
  Users,
} from 'lucide-react';

const LOAI_OPTIONS = [
  { value: 'ALL', label: 'Tất cả' },
  { value: 'TinhNguyen', label: 'Tình nguyện' },
  { value: 'HocThuat', label: 'Học thuật' },
  { value: 'VanTheMy', label: 'Văn thể mỹ' },
  { value: 'ChinhTriTuTuong', label: 'Chính trị' },
];

export default function HoatDongListPage() {
  const [hoatDongs, setHoatDongs] = useState<HoatDong[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loaiFilter, setLoaiFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'OPEN' | 'ENDED'>('ALL');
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
      setFeedbackMsg({
        type: 'success',
        text: `Đăng ký thành công hoạt động "${hd.tenHoatDong}"!`,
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

  const filteredHoatDongs = hoatDongs.filter((hd) => {
    const matchSearch =
      hd.tenHoatDong.toLowerCase().includes(searchTerm.toLowerCase()) ||
      hd.diaDiem?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      hd.moTa?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchLoai = loaiFilter === 'ALL' || hd.loaiHoatDong === loaiFilter;

    const isPast = new Date(hd.thoiGianKetThuc) < new Date();
    const matchStatus =
      statusFilter === 'ALL' ||
      (statusFilter === 'OPEN' && !isPast) ||
      (statusFilter === 'ENDED' && isPast);

    return matchSearch && matchLoai && matchStatus;
  });

  return (
    <PublicLayout>

      {/* Header Banner */}
      <section className="bg-[#0A2540] bg-architectural-grid border-b border-[#1A3A5C] text-white py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-[#93C5FD] mb-1.5">
              <span className="h-1.5 w-1.5 rounded-xs bg-[#C81E1E]" />
              <span>Danh mục phong trào</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Hoạt Động Mới &amp; Đang Mở Đăng Ký
            </h1>
            <p className="text-xs sm:text-sm text-[#CBD5E1] mt-1 max-w-2xl">
              Lọc theo lĩnh vực hoạt động, tìm kiếm địa điểm và đăng ký tham gia trực tuyến.
            </p>
          </div>
          <div className="font-mono-num text-xs bg-white/10 border border-white/15 rounded-md px-3.5 py-2 text-[#E2E8F0]">
            Tổng cộng: <strong className="text-white">{filteredHoatDongs.length}</strong> hoạt động
          </div>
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

        {/* Filter & Search Bar */}
        <div className="bg-white rounded-lg border border-[#E4E4E0] p-4 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            {/* Category Tabs */}
            <div className="flex flex-wrap items-center gap-1.5">
              {LOAI_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setLoaiFilter(opt.value)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition cursor-pointer ${
                    loaiFilter === opt.value
                      ? 'bg-[#0047AB] text-white'
                      : 'bg-[#F7F7F5] text-[#5A606B] hover:text-[#141619] border border-[#E4E4E0]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* Search & Status */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <div className="flex rounded-md border border-[#E4E4E0] bg-[#F7F7F5] p-0.5 text-xs font-semibold">
                {(['ALL', 'OPEN', 'ENDED'] as const).map((st) => (
                  <button
                    key={st}
                    onClick={() => setStatusFilter(st)}
                    className={`px-3 py-1.5 rounded-sm transition cursor-pointer ${
                      statusFilter === st
                        ? 'bg-white text-[#141619] border border-[#E4E4E0]'
                        : 'text-[#5A606B] hover:text-[#141619]'
                    }`}
                  >
                    {st === 'ALL' ? 'Tất cả' : st === 'OPEN' ? 'Đang mở' : 'Đã kết thúc'}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 rounded-md border border-[#D4D4CE] bg-white px-3 py-2 w-full sm:w-64 focus-within:border-[#0047AB]">
                <Search className="h-4 w-4 text-[#5A606B] shrink-0" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Tìm hoạt động, địa điểm..."
                  className="w-full text-xs text-[#141619] placeholder-[#94A3B8] focus:outline-none bg-transparent"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="py-24 text-center">
            <div className="inline-block h-7 w-7 animate-spin rounded-full border-2 border-[#0047AB] border-t-transparent mb-3" />
            <p className="text-sm font-medium text-[#5A606B]">Đang tải danh sách hoạt động...</p>
          </div>
        ) : filteredHoatDongs.length === 0 ? (
          <div className="py-20 text-center rounded-lg border border-dashed border-[#D4D4CE] bg-white p-8">
            <Calendar className="mx-auto h-10 w-10 text-[#94A3B8] mb-3" />
            <h3 className="text-base font-bold text-[#141619]">Không có hoạt động phù hợp</h3>
            <p className="text-xs text-[#5A606B] mt-1">
              Thử đổi bộ lọc danh mục hoặc từ khóa tìm kiếm khác.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredHoatDongs.map((hd) => {
              const isRegistered = myRegisteredIds.includes(hd.id);
              const isPast = new Date(hd.thoiGianKetThuc) < new Date();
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

                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                      <span className="rounded-sm bg-white/95 border border-[#E4E4E0] px-2 py-0.5 text-[11px] font-bold text-[#141619]">
                        {getLoaiLabel(hd.loaiHoatDong)}
                      </span>
                      {isAlmostFull && (
                        <span className="rounded-sm bg-[#B45309] px-2 py-0.5 text-[11px] font-bold text-white">
                          Sắp hết chỗ
                        </span>
                      )}
                    </div>

                    <div className="absolute top-3 right-3">
                      <span className="font-mono-num inline-flex items-center gap-1 rounded-sm bg-[#0A2540] border border-white/15 px-2.5 py-0.5 text-xs font-bold text-white">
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
                        {hd.soLuongGioiHan && hd.soLuongGioiHan > 0 && (
                          <div className="flex items-center gap-2">
                            <Users className="h-3.5 w-3.5 shrink-0" />
                            <span className="font-mono-num">
                              Đã đăng ký: {hd.soLuongDaDangKy || 0} / {hd.soLuongGioiHan}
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
      </main>
    </PublicLayout>
  );
}
