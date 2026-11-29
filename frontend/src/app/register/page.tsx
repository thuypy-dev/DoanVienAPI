'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { authApi } from '../../api/authApi';
import { User, Lock, Mail, GraduationCap, Building2, UserPlus, ShieldAlert, CheckCircle2, ArrowLeft } from 'lucide-react';
import BrandMark from '../../components/common/BrandMark';

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    mssv: '',
    hoTen: '',
    password: '',
    confirmPassword: '',
    lop: '',
    khoa: '',
    email: '',
  });

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!formData.mssv || !formData.hoTen || !formData.password || !formData.confirmPassword) {
      setError('Vui lòng điền đầy đủ các thông tin bắt buộc (*).');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Mật khẩu và xác nhận mật khẩu không trùng khớp!');
      return;
    }

    try {
      setSubmitting(true);
      await authApi.register({
        mssv: formData.mssv.trim(),
        hoTen: formData.hoTen.trim(),
        password: formData.password,
        confirmPassword: formData.confirmPassword,
        lop: formData.lop.trim(),
        khoa: formData.khoa.trim(),
        email: formData.email.trim(),
      });

      setSuccess('Đăng ký tài khoản đoàn viên thành công! Đang chuyển hướng sang Đăng nhập...');
      setTimeout(() => {
        router.push('/login');
      }, 1500);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        err.response?.data ||
        'Đăng ký không thành công. Mã sinh viên có thể đã tồn tại trong hệ thống!'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#F7F7F5]">
      {/* Left Panel */}
      <div className="hidden lg:flex lg:col-span-4 bg-[#0A2540] bg-architectural-grid text-white p-10 flex-col justify-between border-r border-[#1A3A5C]">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#94A3B8] hover:text-white transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Quay về Trang Chủ</span>
          </Link>

          <div className="mt-12 flex items-center gap-3">
            <BrandMark className="h-10 w-10 shrink-0" />
            <div>
              <div className="font-extrabold text-base tracking-tight">ĐOÀN THANH NIÊN</div>
              <div className="text-xs text-[#94A3B8]">Cổng đăng ký Đoàn viên</div>
            </div>
          </div>

          <h1 className="mt-10 text-2xl font-extrabold leading-snug tracking-tight">
            Khởi tạo hồ sơ Đoàn viên điện tử
          </h1>
          <p className="mt-3 text-xs sm:text-sm text-[#CBD5E1] leading-relaxed">
            Sử dụng MSSV chính thức của bạn để tham gia các phong trào, tích lũy điểm rèn luyện và nhận giấy chứng nhận trực tuyến.
          </p>
        </div>

        <div className="pt-6 border-t border-white/10 font-mono-num text-[11px] text-[#94A3B8] flex items-center justify-between">
          <span>Đoàn TNCS Hồ Chí Minh</span>
          <span>&copy; {new Date().getFullYear()}</span>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="lg:col-span-8 flex items-center justify-center p-4 sm:p-8 py-10">
        <div className="w-full max-w-xl">
          <div className="lg:hidden mb-6 flex items-center justify-between">
            <Link href="/" className="inline-flex items-center gap-2 text-sm font-bold text-[#0A2540]">
              <BrandMark className="h-8 w-8" />
              <span>Đoàn Thanh Niên</span>
            </Link>
            <Link href="/login" className="text-xs font-semibold text-[#0047AB]">
              Đăng nhập
            </Link>
          </div>

          <div className="rounded-lg border border-[#E4E4E0] bg-white p-6 sm:p-8">
            <div className="mb-6">
              <span className="font-mono-num text-[11px] font-bold uppercase tracking-wider text-[#0047AB]">
                Hồ sơ mới
              </span>
              <h2 className="text-2xl font-extrabold text-[#141619] mt-0.5">Đăng Ký Tài Khoản Đoàn Viên</h2>
              <p className="text-xs text-[#5A606B] mt-1">
                Điền đầy đủ thông tin sinh viên để đồng bộ với Chi đoàn &amp; Khoa/Viện
              </p>
            </div>

            {error && (
              <div className="mb-5 flex items-start gap-2.5 rounded-md bg-rose-50 border border-rose-200 p-3 text-xs font-semibold text-rose-800">
                <ShieldAlert className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
                <span>{typeof error === 'string' ? error : JSON.stringify(error)}</span>
              </div>
            )}

            {success && (
              <div className="mb-5 flex items-start gap-2.5 rounded-md bg-emerald-50 border border-emerald-200 p-3 text-xs font-semibold text-emerald-800">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
                <span>{success}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5A606B] mb-1">
                    Mã Số Sinh Viên (MSSV) *
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-2.5 h-4 w-4 text-[#94A3B8]" />
                    <input
                      type="text"
                      required
                      name="mssv"
                      value={formData.mssv}
                      onChange={handleChange}
                      placeholder="Ví dụ: 2280603134"
                      className="w-full rounded-md border border-[#D4D4CE] bg-white py-2 pl-9 pr-3 text-sm text-[#141619] placeholder-[#94A3B8] focus:border-[#0047AB] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5A606B] mb-1">
                    Họ và Tên *
                  </label>
                  <input
                    type="text"
                    required
                    name="hoTen"
                    value={formData.hoTen}
                    onChange={handleChange}
                    placeholder="Ví dụ: Nguyễn Văn A"
                    className="w-full rounded-md border border-[#D4D4CE] bg-white py-2 px-3 text-sm text-[#141619] placeholder-[#94A3B8] focus:border-[#0047AB] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5A606B] mb-1">
                    Chi Đoàn / Lớp
                  </label>
                  <div className="relative">
                    <GraduationCap className="absolute left-3 top-2.5 h-4 w-4 text-[#94A3B8]" />
                    <input
                      type="text"
                      name="lop"
                      value={formData.lop}
                      onChange={handleChange}
                      placeholder="Ví dụ: 22DTHC1"
                      className="w-full rounded-md border border-[#D4D4CE] bg-white py-2 pl-9 pr-3 text-sm text-[#141619] placeholder-[#94A3B8] focus:border-[#0047AB] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5A606B] mb-1">
                    Khoa / Viện
                  </label>
                  <div className="relative">
                    <Building2 className="absolute left-3 top-2.5 h-4 w-4 text-[#94A3B8]" />
                    <input
                      type="text"
                      name="khoa"
                      value={formData.khoa}
                      onChange={handleChange}
                      placeholder="Ví dụ: CNTT"
                      className="w-full rounded-md border border-[#D4D4CE] bg-white py-2 pl-9 pr-3 text-sm text-[#141619] placeholder-[#94A3B8] focus:border-[#0047AB] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5A606B] mb-1">
                  Địa Chỉ Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 h-4 w-4 text-[#94A3B8]" />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="sinhvien@example.com"
                    className="w-full rounded-md border border-[#D4D4CE] bg-white py-2 pl-9 pr-3 text-sm text-[#141619] placeholder-[#94A3B8] focus:border-[#0047AB] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5A606B] mb-1">
                    Mật khẩu *
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-2.5 h-4 w-4 text-[#94A3B8]" />
                    <input
                      type="password"
                      required
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Tối thiểu 6 ký tự"
                      className="w-full rounded-md border border-[#D4D4CE] bg-white py-2 pl-9 pr-3 text-sm text-[#141619] placeholder-[#94A3B8] focus:border-[#0047AB] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5A606B] mb-1">
                    Nhập lại Mật khẩu *
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-2.5 h-4 w-4 text-[#94A3B8]" />
                    <input
                      type="password"
                      required
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      placeholder="Xác nhận mật khẩu"
                      className="w-full rounded-md border border-[#D4D4CE] bg-white py-2 pl-9 pr-3 text-sm text-[#141619] placeholder-[#94A3B8] focus:border-[#0047AB] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full flex items-center justify-center gap-2 rounded-md bg-[#0047AB] py-2.5 text-sm font-semibold text-white hover:bg-[#003A8C] transition disabled:opacity-60 mt-4 cursor-pointer"
              >
                <UserPlus className="h-4 w-4" />
                <span>{submitting ? 'Đang tạo tài khoản...' : 'Hoàn tất Đăng Ký'}</span>
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-[#E4E4E0] text-center text-xs text-[#5A606B]">
              Đã có tài khoản đoàn viên?{' '}
              <Link href="/login" className="font-bold text-[#0047AB] hover:text-[#003A8C]">
                Đăng nhập ngay
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
