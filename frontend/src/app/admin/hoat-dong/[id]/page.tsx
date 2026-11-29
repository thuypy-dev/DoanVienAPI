'use client';

import React, { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { hoatDongApi } from '../../../../api/hoatDongApi';
import { chungNhanApi } from '../../../../api/chungNhanApi';
import type { HoatDong, DangKyHoatDong } from '../../../../types';
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  Award,
  Users,
  FileSpreadsheet,
  CheckCircle,
  Hourglass,
  Search,
  QrCode,
  Printer,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

export default function AdminActivityDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const activityId = Number(id);

  const [activity, setActivity] = useState<HoatDong | null>(null);
  const [registrations, setRegistrations] = useState<DangKyHoatDong[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'DaThamGia' | 'ChoDuyet'>('ALL');
  const [actionMsg, setActionMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [issuingCerts, setIssuingCerts] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const [allActivities, regList] = await Promise.all([
        hoatDongApi.getAll(),
        hoatDongApi.getDanhSachDangKy(activityId),
      ]);
      const found = allActivities.find((a) => a.id === activityId) || null;
      setActivity(found);
      setRegistrations(regList);
    } catch (err) {
      console.error('Lỗi tải chi tiết hoạt động:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activityId) {
      loadData();
    }
  }, [activityId]);

  const handleCheckInAdmin = async (dangKyId: number) => {
    if (!window.confirm('Xác nhận sinh viên này đã tham gia hoạt động và cộng điểm?')) return;
    try {
      await hoatDongApi.checkInAdmin(dangKyId);
      setRegistrations((prev) =>
        prev.map((r) => (r.id === dangKyId ? { ...r, trangThai: 'DaThamGia' } : r))
      );
      setActionMsg({ type: 'success', text: 'Check-in thành công và đã cộng điểm rèn luyện!' });
    } catch (err: any) {
      setActionMsg({
        type: 'error',
        text: err.response?.data?.message || err.response?.data || 'Check-in thất bại!',
      });
    }
  };

  const handleExportExcel = async () => {
    if (!activity) return;
    try {
      const blob = await hoatDongApi.exportExcel(activity.id);
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute(
        'download',
        `DanhSach_HD${activity.id}_${new Date().toISOString().slice(0, 10)}.xlsx`
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      setActionMsg({ type: 'error', text: 'Xuất file Excel thất bại!' });
    }
  };

  const handleBatchCertificates = async () => {
    if (!activity) return;
    if (!window.confirm(`Cấp giấy chứng nhận hàng loạt cho toàn bộ sinh viên đã check-in của "${activity.tenHoatDong}"?`)) {
      return;
    }
    try {
      setIssuingCerts(true);
      const res = await chungNhanApi.capHangLoat({ hoatDongId: activity.id });
      setActionMsg({ type: 'success', text: res.message || 'Đã cấp chứng nhận hàng loạt thành công!' });
    } catch (err: any) {
      setActionMsg({
        type: 'error',
        text: err.response?.data?.message || err.response?.data || 'Không thể cấp chứng nhận hàng loạt.',
      });
    } finally {
      setIssuingCerts(false);
    }
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleString('vi-VN', {
      dateStyle: 'short',
      timeStyle: 'short',
    });
  };

  const getStatusBadge = (hd: HoatDong) => {
    const now = new Date();
    const start = new Date(hd.thoiGianBatDau);
    const end = new Date(hd.thoiGianKetThuc);
    if (now < start) {
      return <span className="rounded-sm bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-xs font-semibold text-amber-800">Sắp diễn ra</span>;
    }
    if (now > end) {
      return <span className="rounded-sm bg-slate-100 border border-slate-200 px-2.5 py-0.5 text-xs font-semibold text-slate-600">Đã kết thúc</span>;
    }
    return <span className="rounded-sm bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">Đang diễn ra</span>;
  };

  const filteredRegistrations = registrations.filter((reg) => {
    const matchSearch =
      reg.mssv?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      reg.hoTen?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      reg.lop?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus =
      statusFilter === 'ALL' ||
      (statusFilter === 'DaThamGia' && reg.trangThai === 'DaThamGia') ||
      (statusFilter === 'ChoDuyet' && reg.trangThai !== 'DaThamGia');
    return matchSearch && matchStatus;
  });

  const checkedInCount = registrations.filter((r) => r.trangThai === 'DaThamGia').length;
  const pendingCount = registrations.length - checkedInCount;

  if (loading) {
    return (
      <div className="py-24 text-center">
        <div className="inline-block h-7 w-7 animate-spin rounded-full border-2 border-[#0047AB] border-t-transparent mb-3" />
        <p className="text-sm text-[#5A606B]">Đang tải chi tiết hoạt động...</p>
      </div>
    );
  }

  if (!activity) {
    return (
      <div className="rounded-lg border border-[#E4E4E0] bg-white p-10 text-center space-y-3">
        <AlertCircle className="h-10 w-10 text-[#C81E1E] mx-auto" />
        <h2 className="text-lg font-bold text-[#141619]">Không tìm thấy hoạt động #{id}</h2>
        <Link
          href="/admin/hoat-dong"
          className="inline-flex items-center gap-1.5 rounded-md bg-[#0047AB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#003A8C]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Quay lại Danh sách hoạt động
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Breadcrumb & Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs text-[#5A606B] mb-2">
            <Link href="/admin" className="hover:text-[#0047AB] transition">Tổng quan</Link>
            <span>/</span>
            <Link href="/admin/hoat-dong" className="hover:text-[#0047AB] transition">Quản lý Hoạt động</Link>
            <span>/</span>
            <span className="font-mono-num font-semibold text-[#141619]">#{activity.id}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#141619]">
              {activity.tenHoatDong}
            </h1>
            {getStatusBadge(activity)}
            <span className="font-mono-num rounded-sm bg-[#0A2540] px-2.5 py-0.5 text-xs font-bold text-white">
              +{activity.diemCong} ĐRL
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
          <Link
            href="/admin/hoat-dong"
            className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E4E0] bg-white px-3.5 py-2 text-xs font-semibold text-[#141619] hover:bg-[#F7F7F5] transition whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Quay lại
          </Link>

          <button
            onClick={handleExportExcel}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E4E0] bg-white px-3.5 py-2 text-xs font-semibold text-[#141619] hover:bg-[#F7F7F5] transition whitespace-nowrap cursor-pointer"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-[#0E7C53]" />
            Xuất Excel
          </button>

          <button
            onClick={handleBatchCertificates}
            disabled={issuingCerts || checkedInCount === 0}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#0047AB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#003A8C] transition disabled:opacity-50 whitespace-nowrap cursor-pointer"
          >
            <Award className="h-3.5 w-3.5" />
            {issuingCerts ? 'Đang cấp...' : 'Cấp Chứng Nhận'}
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {actionMsg && (
        <div
          className={`flex items-center gap-2.5 rounded-md border p-3.5 text-xs font-semibold ${
            actionMsg.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {actionMsg.type === 'success' ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
          )}
          <span>{actionMsg.text}</span>
        </div>
      )}

      {/* Overview Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Details & Stats */}
        <div className="lg:col-span-8 space-y-6">
          <div className="rounded-lg border border-[#E4E4E0] bg-white p-6 space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#5A606B]">
              Thông tin tổ chức
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="flex items-start gap-2.5 p-3 rounded-md bg-[#F7F7F5] border border-[#E4E4E0]">
                <Clock className="h-4 w-4 text-[#0047AB] shrink-0 mt-0.5" />
                <div>
                  <div className="text-[#5A606B] font-medium">Thời gian bắt đầu</div>
                  <div className="font-mono-num font-bold text-[#141619] mt-0.5">
                    {formatDate(activity.thoiGianBatDau)}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-3 rounded-md bg-[#F7F7F5] border border-[#E4E4E0]">
                <Calendar className="h-4 w-4 text-[#0047AB] shrink-0 mt-0.5" />
                <div>
                  <div className="text-[#5A606B] font-medium">Thời gian kết thúc</div>
                  <div className="font-mono-num font-bold text-[#141619] mt-0.5">
                    {formatDate(activity.thoiGianKetThuc)}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-3 rounded-md bg-[#F7F7F5] border border-[#E4E4E0]">
                <MapPin className="h-4 w-4 text-[#C81E1E] shrink-0 mt-0.5" />
                <div>
                  <div className="text-[#5A606B] font-medium">Địa điểm</div>
                  <div className="font-bold text-[#141619] mt-0.5">
                    {activity.diaDiem || 'Chưa cập nhật'}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-3 rounded-md bg-[#F7F7F5] border border-[#E4E4E0]">
                <Users className="h-4 w-4 text-[#0E7C53] shrink-0 mt-0.5" />
                <div>
                  <div className="text-[#5A606B] font-medium">Số lượng giới hạn</div>
                  <div className="font-mono-num font-bold text-[#141619] mt-0.5">
                    {registrations.length} / {activity.soLuongGioiHan || 'Không giới hạn'}
                  </div>
                </div>
              </div>
            </div>

            {activity.moTa && (
              <div className="pt-3 border-t border-[#E4E4E0]">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#5A606B] mb-1.5">
                  Nội dung &amp; Kế hoạch
                </div>
                <p className="text-xs sm:text-sm text-[#141619] whitespace-pre-wrap leading-relaxed">
                  {activity.moTa}
                </p>
              </div>
            )}
          </div>

          {/* 3 Mini Metrics */}
          <div className="grid grid-cols-3 gap-4">
            <div className="rounded-lg border border-[#E4E4E0] bg-white p-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#5A606B]">Tổng đăng ký</div>
              <div className="font-mono-num text-2xl font-bold text-[#141619] mt-1">{registrations.length}</div>
            </div>
            <div className="rounded-lg border border-[#E4E4E0] bg-white p-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#0E7C53]">Đã điểm danh</div>
              <div className="font-mono-num text-2xl font-bold text-[#0E7C53] mt-1">{checkedInCount}</div>
            </div>
            <div className="rounded-lg border border-[#E4E4E0] bg-white p-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#B45309]">Chờ duyệt</div>
              <div className="font-mono-num text-2xl font-bold text-[#B45309] mt-1">{pendingCount}</div>
            </div>
          </div>
        </div>

        {/* Right: QR Check-in Box */}
        <div className="lg:col-span-4">
          <div className="rounded-lg border border-[#E4E4E0] bg-white p-6 text-center space-y-4">
            <div className="flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0A2540]">
              <QrCode className="h-4 w-4 text-[#0047AB]" />
              <span>Mã QR Điểm Danh</span>
            </div>

            <div className="inline-block p-3 rounded-md border border-[#E4E4E0] bg-[#F7F7F5]">
              <img
                src={hoatDongApi.getQrCodeUrl(activity.id)}
                alt="QR Code"
                className="h-44 w-44 object-contain bg-white p-2 rounded-sm"
              />
            </div>

            <p className="text-xs text-[#5A606B] leading-relaxed">
              Đoàn viên mở App Android quét mã QR này tại sự kiện để hệ thống tự động điểm danh và cộng điểm.
            </p>

            <button
              onClick={() => window.print()}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-md border border-[#E4E4E0] bg-[#F7F7F5] py-2 text-xs font-semibold text-[#141619] hover:bg-[#EFEFEA] transition cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              In mã QR điểm danh
            </button>
          </div>
        </div>
      </div>

      {/* Registrations Table */}
      <div className="rounded-lg border border-[#E4E4E0] bg-white overflow-hidden">
        <div className="p-5 border-b border-[#E4E4E0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#141619]">Danh sách sinh viên đăng ký &amp; điểm danh</h2>
            <p className="text-xs text-[#5A606B]">
              Hiển thị {filteredRegistrations.length} / {registrations.length} sinh viên
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <div className="flex rounded-md border border-[#E4E4E0] bg-[#F7F7F5] p-0.5 text-xs font-semibold">
              {(['ALL', 'DaThamGia', 'ChoDuyet'] as const).map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-2.5 py-1 rounded-sm transition cursor-pointer ${
                    statusFilter === st
                      ? 'bg-white text-[#141619] border border-[#E4E4E0]'
                      : 'text-[#5A606B] hover:text-[#141619]'
                  }`}
                >
                  {st === 'ALL' ? 'Tất cả' : st === 'DaThamGia' ? 'Đã tham gia' : 'Chờ duyệt'}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 rounded-md border border-[#D4D4CE] bg-white px-3 py-1.5 w-full sm:w-56">
              <Search className="h-3.5 w-3.5 text-[#5A606B] shrink-0" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Tìm MSSV, họ tên..."
                className="w-full text-xs text-[#141619] placeholder-[#94A3B8] focus:outline-none bg-transparent"
              />
            </div>
          </div>
        </div>

        {filteredRegistrations.length === 0 ? (
          <div className="py-14 text-center text-xs text-[#5A606B]">
            Chưa có dữ liệu sinh viên phù hợp.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#5A606B]">
              <thead className="bg-[#F7F7F5] border-b border-[#E4E4E0] text-[#5A606B] font-bold uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">MSSV</th>
                  <th className="py-3 px-4">Họ và tên</th>
                  <th className="py-3 px-4">Chi đoàn / Lớp</th>
                  <th className="py-3 px-4 text-center">Ngày đăng ký</th>
                  <th className="py-3 px-4 text-center">Trạng thái</th>
                  <th className="py-3 px-4 text-center w-36">Hành động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E4E0]">
                {filteredRegistrations.map((reg) => (
                  <tr key={reg.id} className="hover:bg-[#F7F7F5]/60 transition">
                    <td className="py-3 px-4 font-mono-num font-bold text-[#141619]">{reg.mssv}</td>
                    <td className="py-3 px-4 font-semibold text-[#141619]">{reg.hoTen}</td>
                    <td className="py-3 px-4 font-mono-num">{reg.lop || '-'}</td>
                    <td className="py-3 px-4 text-center font-mono-num">{formatDate(reg.ngayDangKy)}</td>
                    <td className="py-3 px-4 text-center">
                      {reg.trangThai === 'DaThamGia' ? (
                        <span className="inline-flex items-center gap-1 rounded-sm bg-emerald-50 border border-emerald-200 px-2 py-0.5 font-semibold text-emerald-700 text-[11px]">
                          <CheckCircle className="h-3 w-3" />
                          Đã tham gia
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-sm bg-amber-50 border border-amber-200 px-2 py-0.5 font-semibold text-amber-800 text-[11px]">
                          <Hourglass className="h-3 w-3" />
                          Chờ duyệt
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-center">
                      {reg.trangThai === 'DaThamGia' ? (
                        <span className="text-[11px] font-semibold text-[#0E7C53]">Hoàn tất</span>
                      ) : (
                        <button
                          onClick={() => handleCheckInAdmin(reg.id)}
                          className="inline-flex items-center gap-1 rounded-md bg-[#0E7C53] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#0A6342] transition cursor-pointer"
                        >
                          <CheckCircle className="h-3 w-3" />
                          Check-in
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
