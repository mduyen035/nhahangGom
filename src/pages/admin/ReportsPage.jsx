import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { Download } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BOOKING_SOURCES, RESERVATION_STATUS, USER_ROLES } from '../../data/constants';
import { exportToCSV, formatDateVN, getRelativeDateISO } from '../../utils/dateUtils';

const COLORS = ['#A4412A', '#354D37', '#C49A60', '#493428', '#0284C7'];

export function ReportsPage() {
  const { db, role, notify } = useApp();
  const [fromDate, setFromDate] = useState(getRelativeDateISO(-7));
  const [toDate, setToDate] = useState(getRelativeDateISO(7));

  const filtered = useMemo(() => {
    return db.reservations.filter((r) => r.date >= fromDate && r.date <= toDate);
  }, [db.reservations, fromDate, toDate]);

  const metrics = useMemo(() => {
    const total = filtered.length || 1;
    const confirmedOrDone = filtered.filter(
      (r) =>
        r.status === RESERVATION_STATUS.CONFIRMED ||
        r.status === RESERVATION_STATUS.CHECKED_IN ||
        r.status === RESERVATION_STATUS.COMPLETED
    ).length;
    const cancelled = filtered.filter((r) => r.status === RESERVATION_STATUS.CANCELLED).length;
    const noShow = filtered.filter((r) => r.status === RESERVATION_STATUS.NO_SHOW).length;
    const totalGuests = filtered.reduce((s, r) => s + r.partySize, 0);

    // Returning customers
    const phoneCounts = {};
    db.reservations.forEach((r) => {
      phoneCounts[r.customerPhone] = (phoneCounts[r.customerPhone] || 0) + 1;
    });
    const returningPhones = new Set(
      filtered.filter((r) => (phoneCounts[r.customerPhone] || 0) >= 2).map((r) => r.customerPhone)
    );

    return {
      total: filtered.length,
      totalGuests,
      confirmRate: Math.round((confirmedOrDone / total) * 100),
      cancelRate: Math.round((cancelled / total) * 100),
      noShowRate: Math.round((noShow / total) * 100),
      returningCount: returningPhones.size,
    };
  }, [filtered, db.reservations]);

  // Daily trend
  const dailyTrend = useMemo(() => {
    const byDate = {};
    filtered.forEach((r) => {
      if (!byDate[r.date]) byDate[r.date] = { date: r.date, label: formatDateVN(r.date).slice(0, 5), bookings: 0, guests: 0 };
      byDate[r.date].bookings += 1;
      byDate[r.date].guests += r.partySize;
    });
    return Object.values(byDate).sort((a, b) => a.date.localeCompare(b.date));
  }, [filtered]);

  // Area popularity
  const areaData = useMemo(() => {
    return db.areas.map((a) => ({
      name: a.shortName,
      count: filtered.filter((r) => r.preferredAreaId === a.id).length,
    }));
  }, [db.areas, filtered]);

  // Source breakdown
  const sourceData = useMemo(() => {
    return BOOKING_SOURCES.map((s) => ({
      name: s.label,
      value: filtered.filter((r) => r.source === s.id).length,
    })).filter((x) => x.value > 0);
  }, [filtered]);

  // Top pre-ordered dishes
  const topDishes = useMemo(() => {
    const counts = {};
    filtered.forEach((r) => {
      (r.preOrderItems || []).forEach((item) => {
        counts[item.name] = (counts[item.name] || 0) + item.quantity;
      });
    });
    return Object.entries(counts)
      .map(([name, qty]) => ({ name, qty }))
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 7);
  }, [filtered]);

  if (role !== USER_ROLES.MANAGER) {
    return (
      <div className="bg-[#FFFDF7] border border-[#D8CBB8] p-8 text-center">
        <p className="font-serif text-xl font-bold text-[#A4412A]">
          Báo cáo thống kê chỉ dành cho Quản lý nhà hàng
        </p>
      </div>
    );
  }

  const handleExportCSV = () => {
    const headers = [
      'Mã đặt bàn',
      'Khách hàng',
      'SĐT',
      'Ngày',
      'Giờ',
      'Số khách',
      'Nguồn',
      'Trạng thái',
      'Dịp',
    ];
    const rows = filtered.map((r) => [
      r.bookingCode,
      r.customerName,
      r.customerPhone,
      r.date,
      r.startTime,
      r.partySize,
      r.source,
      r.status,
      r.occasion,
    ]);
    exportToCSV(`bao-cao-dat-ban-gom-${fromDate}-den-${toDate}.csv`, headers, rows);
    notify('Đã xuất báo cáo CSV thành công!', 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#29231D]">
            Báo cáo & Thống kê đặt chỗ
          </h1>
          <p className="text-xs text-[#493428]/75 mt-0.5">
            Phân tích hiệu suất vận hành, khung giờ cao điểm, khu vực yêu thích và món ăn đặt trước.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="px-3 py-2 bg-[#FFFDF7] border border-[#D8CBB8]"
          />
          <span>đến</span>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="px-3 py-2 bg-[#FFFDF7] border border-[#D8CBB8]"
          />
          <button
            onClick={handleExportCSV}
            className="px-4 py-2 bg-[#354D37] hover:bg-[#243B26] text-white font-bold inline-flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" />
            <span>Xuất CSV</span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'Tổng lượt đặt', val: metrics.total },
          { label: 'Tổng lượng khách', val: metrics.totalGuests },
          { label: 'Tỷ lệ xác nhận', val: `${metrics.confirmRate}%` },
          { label: 'Tỷ lệ hủy bàn', val: `${metrics.cancelRate}%` },
          { label: 'Tỷ lệ không đến', val: `${metrics.noShowRate}%` },
          { label: 'Khách quay lại', val: metrics.returningCount },
        ].map((k) => (
          <div key={k.label} className="bg-[#FFFDF7] border border-[#E2D6C3] p-4">
            <p className="text-[11px] text-[#493428]/75">{k.label}</p>
            <p className="font-serif text-2xl font-bold text-[#A4412A] mt-1">{k.val}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#FFFDF7] border border-[#E2D6C3] p-5">
          <h2 className="font-serif text-lg font-bold mb-4">Xu hướng lượt đặt & lượng khách theo ngày</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dailyTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EAE0CE" />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line type="monotone" dataKey="bookings" name="Lượt đặt" stroke="#A4412A" strokeWidth={2} />
                <Line type="monotone" dataKey="guests" name="Số khách" stroke="#354D37" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[#FFFDF7] border border-[#E2D6C3] p-5">
          <h2 className="font-serif text-lg font-bold mb-4">Khu vực được khách yêu thích</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={areaData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EAE0CE" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" name="Số lượt chọn" fill="#C49A60" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[#FFFDF7] border border-[#E2D6C3] p-5">
          <h2 className="font-serif text-lg font-bold mb-4">Nguồn đặt bàn phổ biến</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={sourceData} dataKey="value" nameKey="name" outerRadius={85} label>
                  {sourceData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[#FFFDF7] border border-[#E2D6C3] p-5">
          <h2 className="font-serif text-lg font-bold mb-4">Món ăn được chọn trước nhiều nhất</h2>
          {topDishes.length === 0 ? (
            <p className="text-xs text-[#493428]/70 py-10 text-center">Chưa có món ăn đính kèm trong khoảng thời gian này.</p>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topDishes} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#EAE0CE" />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                  <YAxis dataKey="name" type="category" width={160} tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Bar dataKey="qty" name="Số phần" fill="#A4412A" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
