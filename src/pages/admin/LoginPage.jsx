import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Lock, User, ArrowLeft, AlertCircle } from 'lucide-react';
import { GomLogo } from '../../components/common/GomLogo';
import { useApp } from '../../context/AppContext';

export function LoginPage() {
  const { authUser, loginStaff, notify } = useApp();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  if (authUser) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    const res = loginStaff(username, password);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    notify(`Chào mừng ${res.user.name}!`, 'success');
    navigate('/admin', { replace: true });
  };

  return (
    <div className="min-h-screen gom-lattice-bg flex items-center justify-center p-4">
      <div className="bg-[#FFFDF7] border border-[#D8B76E]/50 max-w-md w-full p-7 sm:p-9 shadow-2xl space-y-6">
        <div className="flex flex-col items-center text-center space-y-3">
          <GomLogo />
          <div className="pt-2">
            <h1 className="font-serif text-2xl font-bold text-[#1B0D0E]">
              Đăng nhập
            </h1>
          </div>
        </div>

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-300 text-rose-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-sm">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#493428] mb-1.5">
              Tên đăng nhập
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[#493428]/50 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin hoặc nhanvien"
                className="w-full pl-9 pr-3 py-2.5 bg-[#F7F3EA] border border-[#D8CBB8] focus:outline-none focus:border-[#5D161A]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#493428] mb-1.5">
              Mật khẩu
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#493428]/50 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
                className="w-full pl-9 pr-3 py-2.5 bg-[#F7F3EA] border border-[#D8CBB8] focus:outline-none focus:border-[#5D161A]"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-[#5D161A] hover:bg-[#471013] text-[#FFFDF7] text-xs font-bold uppercase tracking-[0.16em] transition"
          >
            Đăng nhập
          </button>
        </form>

        {/* Quick demo credentials hint */}
        <div className="p-3.5 bg-[#F7F3EA] border border-[#EAE0CE] text-[11px] text-[#493428] space-y-1.5">
          <p className="font-bold text-[#5D161A] uppercase tracking-wider text-[10px]">
            Tài khoản demo
          </p>
          <div className="flex items-center justify-between gap-2">
            <span>Quản trị viên: <strong>admin</strong> / <strong>123</strong></span>
            <button
              type="button"
              onClick={() => {
                setUsername('admin');
                setPassword('123');
              }}
              className="text-[#5D161A] underline font-semibold"
            >
              Điền nhanh
            </button>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span>Nhân viên: <strong>nhanvien</strong> / <strong>123</strong></span>
            <button
              type="button"
              onClick={() => {
                setUsername('nhanvien');
                setPassword('123');
              }}
              className="text-[#5D161A] underline font-semibold"
            >
              Điền nhanh
            </button>
          </div>
        </div>

        <div className="text-center pt-1">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#493428] hover:text-[#5D161A]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Quay lại trang chủ khách hàng</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
