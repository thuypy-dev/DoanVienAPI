'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { authApi } from '../../api/authApi';
import { Mail, Lock, ArrowLeft, ArrowRight, ShieldCheck, ShieldAlert, KeyRound, RotateCcw } from 'lucide-react';

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<1 | 2>(1);
  const [identifier, setIdentifier] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [maskedEmail, setMaskedEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const router = useRouter();

  // BƯỚC 1: Gửi mã OTP về email
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim()) {
      setError('Vui lòng nhập Email hoặc Mã số sinh viên (MSSV).');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setSuccess(null);
      const res = await authApi.forgotPassword(identifier.trim());
      setMaskedEmail(res.email);
      setSuccess(res.message);
      setStep(2);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        err.response?.data ||
        'Không thể gửi mã OTP. Vui lòng kiểm tra lại thông tin!'
      );
    } finally {
      setLoading(false);
    }
  };

  // BƯỚC 2: Xác nhận OTP và đặt lại mật khẩu mới
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpCode.trim() || !newPassword || !confirmPassword) {
      setError('Vui lòng nhập đầy đủ mã OTP và mật khẩu mới.');
      return;
    }

    if (newPassword.length < 6) {
      setError('Mật khẩu mới phải có ít nhất 6 ký tự.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp!');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const res = await authApi.resetPassword({
        identifier: identifier.trim(),
        otpCode: otpCode.trim(),
        newPassword,
        confirmPassword,
      });

      setSuccess(res.message);
      setTimeout(() => {
        router.push('/login');
      }, 2000);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        err.response?.data ||
        'Mã OTP không đúng hoặc đã hết hạn.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F7F5] bg-paper-grid flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="mb-6">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5A606B] hover:text-[#141619] mb-4 transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Quay lại Đăng nhập</span>
          </Link>
        </div>

        {/* Card */}
        <div className="rounded-lg border border-[#E4E4E0] bg-white p-6 sm:p-8">
          <div className="flex items-center gap-3 mb-5 pb-4 border-b border-[#E4E4E0]">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-[#0A2540] text-white shrink-0">
              <KeyRound className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold text-[#141619] tracking-tight">Khôi phục mật khẩu</h1>
              <p className="text-xs text-[#5A606B]">Xác thực mã OTP qua email sinh viên</p>
            </div>
          </div>
          {error && (
            <div className="mb-4 flex items-start gap-2.5 rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs font-semibold text-rose-700">
              <ShieldAlert className="h-4 w-4 shrink-0 text-rose-500 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="mb-4 flex items-start gap-2.5 rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs font-semibold text-emerald-800">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
              <span>{success}</span>
            </div>
          )}

          {step === 1 ? (
            // Bước 1: nhập MSSV / Email
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600 mb-1.5">
                  Email hoặc Mã số sinh viên (MSSV)
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="Ví dụ: 20DTH12345 hoặc email@..."
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <p className="text-[11px] text-slate-500 mt-1.5">
                  Hệ thống sẽ gửi mã xác thực 6 số (OTP) đến Email bạn đã đăng ký với Đoàn trường.
                </p>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white shadow-md shadow-blue-500/20 hover:bg-blue-700 transition disabled:opacity-70 cursor-pointer mt-2"
              >
                {loading ? 'Đang gửi mã...' : 'Nhận Mã Xác Thực (OTP)'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          ) : (
            // Bước 2: nhập OTP và mật khẩu mới
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div className="rounded-xl bg-blue-50 border border-blue-200 p-3 text-xs text-blue-900">
                Mã OTP đã được gửi đến: <strong className="font-bold text-blue-700">{maskedEmail}</strong>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600 mb-1.5">
                  Mã Xác Thực (OTP 6 số) *
                </label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  placeholder="Nhập 6 số (ví dụ: 123456)"
                  className="w-full text-center tracking-widest text-lg font-black rounded-xl border border-slate-300 bg-white py-2.5 px-4 text-blue-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600 mb-1.5">
                  Mật khẩu mới *
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Ít nhất 6 ký tự"
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600 mb-1.5">
                  Xác nhận mật khẩu mới *
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Nhập lại mật khẩu mới"
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-slate-500 hover:text-slate-800 transition flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Gửi lại mã OTP khác</span>
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white shadow-md shadow-blue-500/20 hover:bg-blue-700 transition disabled:opacity-70 cursor-pointer mt-2"
              >
                {loading ? 'Đang cập nhật...' : 'Xác Nhận & Đổi Mật Khẩu'}
                <ShieldCheck className="h-4 w-4" />
              </button>
            </form>
          )}

          <div className="mt-5 text-center text-xs text-slate-500 border-t border-slate-200 pt-4">
            Đã nhớ mật khẩu?{' '}
            <Link href="/login" className="font-bold text-blue-600 hover:text-blue-800">
              Đăng nhập ngay
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
