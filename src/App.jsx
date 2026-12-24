import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { ToastContainer } from './components/common/ToastContainer';
import { ConfirmDialog } from './components/common/ConfirmDialog';

import { CustomerLayout } from './components/customer/CustomerLayout';
import { HomePage } from './pages/customer/HomePage';
import { MenuPage } from './pages/customer/MenuPage';
import { BookingPage } from './pages/customer/BookingPage';

import { LoginPage } from './pages/admin/LoginPage';
import { AdminLayout } from './components/admin/AdminLayout';
import { ReservationsPage } from './pages/admin/ReservationsPage';
import { OrdersPage } from './pages/admin/OrdersPage';
import { TablesMenuPage } from './pages/admin/TablesMenuPage';

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          {/* Giao diện Khách hàng (không cần đăng nhập) */}
          <Route element={<CustomerLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/thuc-don" element={<MenuPage />} />
            <Route path="/dat-ban" element={<BookingPage />} />
          </Route>

          {/* Đăng nhập dành riêng cho Admin & Nhân viên */}
          <Route path="/login" element={<LoginPage />} />

          {/* Giao diện Quản trị (yêu cầu đăng nhập) */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<ReservationsPage />} />
            <Route path="goi-mon" element={<OrdersPage />} />
            <Route path="ban-thuc-don" element={<TablesMenuPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <ToastContainer />
        <ConfirmDialog />
      </BrowserRouter>
    </AppProvider>
  );
}
