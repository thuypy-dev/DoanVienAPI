'use client';

import React, { useEffect, useState } from 'react';
import { settingsApi, type SystemSettings, type SystemInfo } from '../../api/settingsApi';
import {
  Settings,
  Wrench,
  Building2,
  GraduationCap,
  Database,
  Save,
  Trash2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

const DEFAULT_SETTINGS: SystemSettings = {
  isMaintenanceMode: false,
  maintenanceMessage:
    'Hệ thống đang được bảo trì và nâng cấp định kỳ. Vui lòng quay lại sau ít phút.',
  maintenanceEndTime: '',
  tenDonVi: 'Ban Chấp Hành Đoàn Trường',
  nguoiKy: 'Ban Thường Vụ Đoàn Trường',
  emailLienHe: 'doanthanhnien@university.edu.vn',
  hotline: '(028) 3899 9999',
  diaChiVanPhong: 'Văn phòng Đoàn Thanh niên - Tầng 1',
  namHocHienTai: '2025-2026',
  mucDoanPhiMacDinh: 24000,
  choPhepDangKyMoi: true,
};

export const SettingsManager: React.FC = () => {
  const [settings, setSettings] = useState<SystemSettings>(DEFAULT_SETTINGS);
  const [systemInfo, setSystemInfo] = useState<SystemInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [clearingChat, setClearingChat] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const data = await settingsApi.getAdmin();
      setSettings(data.settings);
      setSystemInfo(data.systemInfo);
    } catch {
      setFeedback({
        type: 'error',
        text: 'Không tải được cấu hình từ máy chủ (kiểm tra Backend đã chạy phiên bản mới chưa).',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      setFeedback(null);
      const res = await settingsApi.update(settings);
      setFeedback({ type: 'success', text: res.message });
    } catch (err: any) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || err.response?.data || 'Lưu cấu hình thất bại.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleClearChat = async () => {
    if (!window.confirm('Xác nhận xóa toàn bộ lịch sử tin nhắn hỗ trợ trong hệ thống?')) return;
    try {
      setClearingChat(true);
      setFeedback(null);
      const res = await settingsApi.clearChat();
      setFeedback({ type: 'success', text: res.message });
      setSystemInfo((prev) => (prev ? { ...prev, totalChats: 0 } : prev));
    } catch {
      setFeedback({ type: 'error', text: 'Không thể xóa lịch sử tin nhắn.' });
    } finally {
      setClearingChat(false);
    }
  };

  if (loading) {
    return (
      <div className="py-24 text-center">
        <div className="inline-block h-7 w-7 animate-spin rounded-full border-2 border-[#0047AB] border-t-transparent mb-3" />
        <p className="text-sm text-[#5A606B]">Đang tải cấu hình hệ thống...</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-[#0A2540] rounded-lg text-white shrink-0">
            <Settings className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#141619]">
              Cài Đặt Hệ Thống
            </h1>
            <p className="text-xs sm:text-sm text-[#5A606B]">
              Quản lý chế độ bảo trì, thông tin đơn vị cấp chứng nhận và cấu hình nghiệp vụ Đoàn
            </p>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 rounded-md bg-[#0047AB] px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-[#003A8C] transition disabled:opacity-60 cursor-pointer shrink-0"
        >
          <Save className="h-4 w-4" />
          <span>{saving ? 'Đang lưu...' : 'Lưu cấu hình'}</span>
        </button>
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2.5 rounded-md border p-3.5 text-xs font-semibold ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-6">
          {/* Card 1: Chế độ Bảo trì */}
          <div
            className={`rounded-lg border bg-white p-6 space-y-4 ${
              settings.isMaintenanceMode ? 'border-[#C81E1E]' : 'border-[#E4E4E0]'
            }`}
          >
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#E4E4E0]">
              <div className="flex items-center gap-2.5">
                <Wrench
                  className={`h-5 w-5 ${
                    settings.isMaintenanceMode ? 'text-[#C81E1E]' : 'text-[#0047AB]'
                  }`}
                />
                <div>
                  <h2 className="text-sm font-extrabold text-[#141619]">
                    Chế độ Bảo trì Hệ thống (Maintenance Mode)
                  </h2>
                  <p className="text-xs text-[#5A606B]">
                    Khi bật, người dùng &amp; sinh viên sẽ thấy màn hình bảo trì; chỉ Admin truy cập được.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  setSettings((prev) => ({
                    ...prev,
                    isMaintenanceMode: !prev.isMaintenanceMode,
                  }))
                }
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                  settings.isMaintenanceMode ? 'bg-[#C81E1E]' : 'bg-[#D4D4CE]'
                }`}
                role="switch"
                aria-checked={settings.isMaintenanceMode}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                    settings.isMaintenanceMode ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {settings.isMaintenanceMode && (
              <div className="rounded-md bg-[#FEF2F2] border border-rose-200 px-3.5 py-2.5 text-xs font-semibold text-[#991B1B]">
                Chế độ bảo trì đang BẬT — hãy bấm &quot;Lưu cấu hình&quot; để áp dụng ngay cho toàn bộ hệ thống.
              </div>
            )}

            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5A606B] mb-1">
                  Nội dung thông báo bảo trì
                </label>
                <textarea
                  rows={3}
                  value={settings.maintenanceMessage}
                  onChange={(e) =>
                    setSettings((prev) => ({ ...prev, maintenanceMessage: e.target.value }))
                  }
                  className="w-full rounded-md border border-[#D4D4CE] bg-white px-3 py-2 text-xs sm:text-sm text-[#141619] focus:border-[#0047AB] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5A606B] mb-1">
                  Thời gian dự kiến hoàn thành (tùy chọn)
                </label>
                <input
                  type="text"
                  placeholder="Ví dụ: 02:00 sáng ngày 30/11/2026"
                  value={settings.maintenanceEndTime}
                  onChange={(e) =>
                    setSettings((prev) => ({ ...prev, maintenanceEndTime: e.target.value }))
                  }
                  className="w-full rounded-md border border-[#D4D4CE] bg-white px-3 py-2 text-xs sm:text-sm text-[#141619] focus:border-[#0047AB] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Card 2: Thông tin Đơn vị & Giấy chứng nhận */}
          <div className="rounded-lg border border-[#E4E4E0] bg-white p-6 space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-[#E4E4E0]">
              <Building2 className="h-5 w-5 text-[#0047AB]" />
              <div>
                <h2 className="text-sm font-extrabold text-[#141619]">
                  Thông tin Đơn vị &amp; Chứng nhận
                </h2>
                <p className="text-xs text-[#5A606B]">
                  Hiển thị trên màn hình bảo trì, chân trang và mẫu chứng nhận
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5A606B] mb-1">
                  Tên đơn vị Đoàn
                </label>
                <input
                  type="text"
                  value={settings.tenDonVi}
                  onChange={(e) => setSettings((prev) => ({ ...prev, tenDonVi: e.target.value }))}
                  className="w-full rounded-md border border-[#D4D4CE] bg-white px-3 py-2 text-xs sm:text-sm text-[#141619] focus:border-[#0047AB] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5A606B] mb-1">
                  Đơn vị / Người ký duyệt
                </label>
                <input
                  type="text"
                  value={settings.nguoiKy}
                  onChange={(e) => setSettings((prev) => ({ ...prev, nguoiKy: e.target.value }))}
                  className="w-full rounded-md border border-[#D4D4CE] bg-white px-3 py-2 text-xs sm:text-sm text-[#141619] focus:border-[#0047AB] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5A606B] mb-1">
                  Email liên hệ
                </label>
                <input
                  type="email"
                  value={settings.emailLienHe}
                  onChange={(e) => setSettings((prev) => ({ ...prev, emailLienHe: e.target.value }))}
                  className="w-full rounded-md border border-[#D4D4CE] bg-white px-3 py-2 text-xs sm:text-sm text-[#141619] focus:border-[#0047AB] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5A606B] mb-1">
                  Hotline Văn phòng
                </label>
                <input
                  type="text"
                  value={settings.hotline}
                  onChange={(e) => setSettings((prev) => ({ ...prev, hotline: e.target.value }))}
                  className="w-full rounded-md border border-[#D4D4CE] bg-white px-3 py-2 text-xs sm:text-sm font-mono-num text-[#141619] focus:border-[#0047AB] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5A606B] mb-1">
                  Địa chỉ Văn phòng Đoàn
                </label>
                <input
                  type="text"
                  value={settings.diaChiVanPhong}
                  onChange={(e) =>
                    setSettings((prev) => ({ ...prev, diaChiVanPhong: e.target.value }))
                  }
                  className="w-full rounded-md border border-[#D4D4CE] bg-white px-3 py-2 text-xs sm:text-sm text-[#141619] focus:border-[#0047AB] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Card 3: Cấu hình Nghiệp vụ Đoàn */}
          <div className="rounded-lg border border-[#E4E4E0] bg-white p-6 space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-[#E4E4E0]">
              <GraduationCap className="h-5 w-5 text-[#0047AB]" />
              <div>
                <h2 className="text-sm font-extrabold text-[#141619]">Cấu hình Nghiệp vụ Đoàn</h2>
                <p className="text-xs text-[#5A606B]">
                  Thiết lập năm học mặc định, mức đoàn phí và quyền đăng ký tài khoản
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5A606B] mb-1">
                  Năm học hiện tại
                </label>
                <input
                  type="text"
                  value={settings.namHocHienTai}
                  onChange={(e) =>
                    setSettings((prev) => ({ ...prev, namHocHienTai: e.target.value }))
                  }
                  className="w-full rounded-md border border-[#D4D4CE] bg-white px-3 py-2 text-xs sm:text-sm font-mono-num text-[#141619] focus:border-[#0047AB] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5A606B] mb-1">
                  Mức Đoàn phí mặc định / kỳ (VNĐ)
                </label>
                <input
                  type="number"
                  value={settings.mucDoanPhiMacDinh}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      mucDoanPhiMacDinh: Number(e.target.value) || 0,
                    }))
                  }
                  className="w-full rounded-md border border-[#D4D4CE] bg-white px-3 py-2 text-xs sm:text-sm font-mono-num text-[#141619] focus:border-[#0047AB] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <div>
                <div className="text-xs font-bold text-[#141619]">Cho phép sinh viên tự đăng ký tài khoản</div>
                <div className="text-[11px] text-[#5A606B]">
                  Bật để hiển thị đăng ký mới trên cổng công khai
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  setSettings((prev) => ({ ...prev, choPhepDangKyMoi: !prev.choPhepDangKyMoi }))
                }
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                  settings.choPhepDangKyMoi ? 'bg-[#0E7C53]' : 'bg-[#D4D4CE]'
                }`}
                role="switch"
                aria-checked={settings.choPhepDangKyMoi}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                    settings.choPhepDangKyMoi ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Tình trạng hệ thống & Dọn dẹp */}
        <div className="lg:col-span-4 space-y-6">
          <div className="rounded-lg border border-[#E4E4E0] bg-white p-5 space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-[#E4E4E0]">
              <Database className="h-4 w-4 text-[#0047AB]" />
              <h2 className="text-sm font-extrabold text-[#141619]">Tình trạng Hệ thống</h2>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[#5A606B]">Cơ sở dữ liệu SQL</span>
                <span
                  className={`font-semibold px-2 py-0.5 rounded-sm ${
                    systemInfo?.dbConnected
                      ? 'bg-emerald-50 text-[#0E7C53] border border-emerald-200'
                      : 'bg-rose-50 text-[#C81E1E] border border-rose-200'
                  }`}
                >
                  {systemInfo?.dbConnected ? 'Đang kết nối' : 'Mất kết nối'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#5A606B]">Tổng số Đoàn viên</span>
                <span className="font-mono-num font-bold text-[#141619]">
                  {systemInfo?.totalStudents ?? '-'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#5A606B]">Tổng số Hoạt động</span>
                <span className="font-mono-num font-bold text-[#141619]">
                  {systemInfo?.totalActivities ?? '-'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#5A606B]">Tin nhắn trong Chat</span>
                <span className="font-mono-num font-bold text-[#141619]">
                  {systemInfo?.totalChats ?? '-'}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-[#E4E4E0] bg-white p-5 space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#5A606B]">
              Bảo trì Dữ liệu
            </h3>
            <p className="text-xs text-[#5A606B] leading-relaxed">
              Dọn dẹp toàn bộ tin nhắn hỗ trợ cũ để giải phóng hộp thư Helpdesk.
            </p>
            <button
              type="button"
              onClick={handleClearChat}
              disabled={clearingChat}
              className="w-full inline-flex items-center justify-center gap-2 rounded-md border border-rose-200 bg-[#FEF2F2] py-2 text-xs font-semibold text-[#C81E1E] hover:bg-rose-100 transition disabled:opacity-60 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>{clearingChat ? 'Đang xóa...' : 'Xóa lịch sử Chat cũ'}</span>
            </button>
          </div>
        </div>
      </div>
    </form>
  );
};

export default SettingsManager;
