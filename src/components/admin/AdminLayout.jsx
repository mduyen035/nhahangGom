import React, { useMemo, useState } from 'react';
import { Navigate, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  ClipboardList,
  UtensilsCrossed,
  Settings2,
  RotateCcw,
  Menu,
  X,
  LogOut,
} from 'lucide-react';
import { GomLogo } from '../common/GomLogo';
import { useApp } from '../../context/AppContext';
import { ORDER_ITEM_STATUS, RESERVATION_STATUS, USER_ROLES } from '../../data/constants';

export function AdminLayout() {
  const { db, authUser, logoutStaff, setRole, handleResetSeedData } = useApp();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const pendingBookings = useMemo(
    () => db.reservations.filter((r) => r.status === RESERVATION_STATUS.PENDING).length,
    [db.reservations]
  );

  const activeOrderItems = useMemo(
    () =>
      db.orders.reduce(
        (sum, o) => sum + o.items.filter((i) => i.status !== ORDER_ITEM_STATUS.SERVED).length,
        0
      ),
    [db.orders]
  );

  // Bảo vệ trang admin: bắt buộc đăng nhập Admin hoặc Nhân viên
  if (!authUser) {
    return <Navigate to="/login" replace />;
  }

  const isAdmin = authUser?.username === 'admin' && authUser?.role === USER_ROLES.ADMIN;

  const navItems = [
    { to: '/admin', label: 'Quản lý đặt bàn', icon: ClipboardList, end: true, badge: pendingBookings },
    { to: '/admin/goi-mon', label: 'Quản lý gọi món', icon: UtensilsCrossed, badge: activeOrderItems },
    ...(isAdmin
      ? [{ to: '/admin/ban-thuc-don', label: 'Quản lý bàn & Menu', icon: Settings2 }]
      : []),
  ];

  const handleLogout = () => {
    logoutStaff();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex bg-[#F7F3EA] text-[#1B0D0E]">
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 bg-[#1B0D0E] text-[#F7F3EA] flex flex-col border-r border-[#493428] transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-white/10">
          <GomLogo light compact showSubtitle={false} />
          <span className="text-[10px] uppercase tracking-widest px-2 py-0.5 bg-[#5D161A] text-[#D8B76E] font-semibold">
            {authUser.roleLabel}
          </span>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-white/70">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 py-4 px-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-[#5D161A] text-white'
                      : 'text-[#F7F3EA]/80 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.badge > 0 && (
                  <span className="px-1.5 py-0.5 text-[10px] font-bold bg-[#D8B76E] text-[#1B0D0E]">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/10 space-y-2 bg-[#14090A]">
          <div className="px-2 py-1 text-xs text-[#F7F3EA]/80">
            <p className="font-semibold text-[#FFFDF7] truncate">{authUser.name}</p>
            <p className="text-[10px] text-[#D8B76E]">@{authUser.username}</p>
          </div>
          <button
            onClick={handleResetSeedData}
            className="w-full py-2 px-2.5 text-xs text-[#F7F3EA]/80 hover:text-white hover:bg-white/10 border border-white/15 flex items-center justify-center gap-1.5 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Khôi phục dữ liệu mẫu</span>
          </button>
          <button
            onClick={handleLogout}
            className="w-full py-2 px-2.5 text-xs text-rose-300 hover:text-white hover:bg-rose-900/40 border border-rose-400/25 flex items-center justify-center gap-1.5 transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Đăng xuất</span>
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar with Official GÔM Logo | NHÀ HÀNG ẨM THỰC ĐẶC SẢN MIỀN TRUNG */}
        <header className="sticky top-0 z-30 h-16 bg-[#F7F3EA] border-b border-[#E2D6C3] px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 text-[#5D161A]"
              aria-label="Mở menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <GomLogo />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-7 overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
