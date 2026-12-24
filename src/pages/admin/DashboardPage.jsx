import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import {
  CalendarCheck,
  Clock,
  CheckCircle2,
  Users,
  Utensils,
  Grid2X2,
  XCircle,
  AlertTriangle,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BOOKING_SOURCES, RESERVATION_STATUS } from '../../data/constants';
import { isReservationLate } from '../../services/businessRules';
import {
  formatDateVN,
  getCurrentTimeStr,
  getRelativeDateISO,
  timeToMinutes,
} from '../../utils/dateUtils';
import { StatusBadge } from '../../components/common/StatusBadge';
import { ReservationDetailDrawer } from '../../components/admin/ReservationDetailDrawer';

const PIE_COLORS = ['#A4412A', '#354D37', '#C49A60', '#493428', '#0284C7'];

export function DashboardPage() {
  const { db } = useApp();
  const [drawerResId, setDrawerResId] = useState(null);

  const today = getRelativeDateISO(0);
  const nowMin = timeToMinutes(getCurrentTimeStr());

  const stats = useMemo(() => {
    const todayList = db.reservations.filter((r) => r.date === today);
    const pendingToday = todayList.filter((r) => r.status === RESERVATION_STATUS.PENDING);
    const confirmedToday = todayList.filter((r) => r.status === RESERVATION_STATUS.CONFIRMED);
    const checkedInToday = todayList.filter((r) => r.status === RESERVATION_STATUS.CHECKED_IN);
    const cancelledToday = todayList.filter((r) => r.status === RESERVATION_STATUS.CANCELLED);
    const noShowToday = todayList.filter((r) => r.status === RESERVATION_STATUS.NO_SHOW);

    const expectedGuests = todayList
      .filter(
        (r) =>
          r.status === RESERVATION_STATUS.PENDING ||
          r.status === RESERVATION_STATUS.CONFIRMED ||
          r.status === RESERVATION_STATUS.CHECKED_IN
      )
      .reduce((s, r) => s + r.partySize, 0);

    const occupiedTableSet = new Set();
    checkedInToday.forEach((r) => r.tableIds.forEach((id) => occupiedTableSet.add(id)));

    const activeTablesCount = db.tables.filter((t) => !t.isLocked).length;
    const occupiedTablesCount = occupiedTableSet.size;
    const availableTablesCount = Math.max(0, activeTablesCount - occupiedTablesCount);

    return {
      totalToday: todayList.length,
      pendingCount: pendingToday.length,
      confirmedCount: confirmedToday.length,
      expectedGuests,
      occupiedTablesCount,
      availableTablesCount,
      cancelledCount: cancelledToday.length,
      noShowCount: noShowToday.length,
    };
  }, [db.reservations, db.tables, today]);

  // Chart 1: Last 7 days reservations
  const last7DaysData = useMemo(() => {
    const arr = [];
    for (let i = -6; i <= 0; i++) {
      const d = getRelativeDateISO(i);
      const dayRes = db.reservations.filter((r) => r.date === d);
      arr.push({
        label: formatDateVN(d).slice(0, 5),
        total: dayRes.length,
        guests: dayRes.reduce((s, r) => s + r.partySize, 0),
      });
    }
    return arr;
  }, [db.reservations]);

  // Chart 2: Time slot distribution
  const timeDistribution = useMemo(() => {
    const buckets = [
      { name: 'Sáng (06:30–10:30)', min: 390, max: 630, count: 0 },
      { name: 'Trưa (11:00–14:00)', min: 660, max: 840, count: 0 },
      { name: 'Chiều (14:30–17:00)', min: 870, max: 1020, count: 0 },
      { name: 'Tối (17:30–20:30)', min: 1050, max: 1260, count: 0 },
    ];
    for (const r of db.reservations) {
      if (r.status === RESERVATION_STATUS.CANCELLED) continue;
      const m = timeToMinutes(r.startTime);
      const b = buckets.find((x) => m >= x.min && m <= x.max);
      if (b) b.count += 1;
    }
    return buckets.map(({ name, count }) => ({ name, count }));
  }, [db.reservations]);

  // Chart 3: Source distribution
  const sourceData = useMemo(() => {
    return BOOKING_SOURCES.map((s) => ({
      name: s.label,
      value: db.reservations.filter((r) => r.source === s.id).length,
    })).filter((x) => x.value > 0);
  }, [db.reservations]);

  // Chart 4: Table occupancy snapshot
  const occupancyData = [
    { name: 'Đang phục vụ', value: stats.occupiedTablesCount },
    { name: 'Còn trống', value: stats.availableTablesCount },
    { name: 'Tạm khóa', value: db.tables.filter((t) => t.isLocked).length },
  ].filter((x) => x.value > 0);

  // Quick lists
  const latestPending = useMemo(
    () =>
      db.reservations
        .filter((r) => r.status === RESERVATION_STATUS.PENDING)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5),
    [db.reservations]
  );

  const arrivingSoon = useMemo(
    () =>
      db.reservations
        .filter((r) => {
          if (r.date !== today || r.status !== RESERVATION_STATUS.CONFIRMED) return false;
          const diff = timeToMinutes(r.startTime) - nowMin;
          return diff >= -10 && diff <= 60;
        })
        .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime)),
    [db.reservations, today, nowMin]
  );

  const lateGuests = useMemo(
    () => db.reservations.filter((r) => isReservationLate(r, db.policy.lateWarningMinutes)),
    [db.reservations, db.policy.lateWarningMinutes]
  );

  const pendingChanges = useMemo(
    () => db.changeRequests.filter((c) => c.status === 'pending'),
    [db.changeRequests]
  );

  const kpiCards = [
    { label: 'Đặt bàn hôm nay', value: stats.totalToday, icon: CalendarCheck, accent: 'text-[#493428]' },
    { label: 'Chờ xác nhận (hôm nay)', value: stats.pendingCount, icon: Clock, accent: 'text-amber-700' },
    { label: 'Đã xác nhận (hôm nay)', value: stats.confirmedCount, icon: CheckCircle2, accent: 'text-sky-700' },
    { label: 'Khách dự kiến hôm nay', value: stats.expectedGuests, icon: Users, accent: 'text-[#A4412A]' },
    { label: 'Bàn đang sử dụng', value: stats.occupiedTablesCount, icon: Utensils, accent: 'text-[#A4412A]' },
    { label: 'Bàn còn trống', value: stats.availableTablesCount, icon: Grid2X2, accent: 'text-[#354D37]' },
    { label: 'Đã hủy hôm nay', value: stats.cancelledCount, icon: XCircle, accent: 'text-stone-600' },
    { label: 'Không đến hôm nay', value: stats.noShowCount, icon: AlertTriangle, accent: 'text-rose-700' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#29231D]">
            Tổng quan vận hành — Hôm nay ({formatDateVN(today)})
          </h1>
          <p className="text-xs text-[#493428]/75 mt-0.5">
            Số liệu được tính toán trực tiếp từ dữ liệu đặt bàn thực tế trong hệ thống.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            to="/admin/so-do-ban"
            className="px-3.5 py-2 bg-[#354D37] hover:bg-[#243B26] text-white text-xs font-semibold"
          >
            Mở Sơ đồ bàn 2D
          </Link>
          <Link
            to="/admin/dat-cho"
            className="px-3.5 py-2 bg-[#A4412A] hover:bg-[#86321E] text-white text-xs font-semibold"
          >
            Quản lý đặt chỗ
          </Link>
        </div>
      </div>

      {/* 8 KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {kpiCards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className="bg-[#FFFDF7] border border-[#E2D6C3] p-4 flex items-center justify-between"
            >
              <div>
                <p className="text-xs text-[#493428]/75">{c.label}</p>
                <p className={`font-serif text-2xl sm:text-3xl font-bold mt-1 ${c.accent}`}>
                  {c.value}
                </p>
              </div>
              <div className="w-10 h-10 bg-[#F8F3E8] border border-[#EAE0CE] flex items-center justify-center">
                <Icon className={`w-5 h-5 ${c.accent}`} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#FFFDF7] border border-[#E2D6C3] p-5">
          <h2 className="font-serif text-lg font-bold text-[#29231D] mb-4">
            Lượng đặt bàn 7 ngày gần nhất
          </h2>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={last7DaysData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EAE0CE" />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="total" name="Lượt đặt bàn" fill="#A4412A" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[#FFFDF7] border border-[#E2D6C3] p-5">
          <h2 className="font-serif text-lg font-bold text-[#29231D] mb-4">
            Phân bố đặt bàn theo khung giờ
          </h2>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={timeDistribution} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#EAE0CE" />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12 }} />
                <YAxis dataKey="name" type="category" width={135} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" name="Số lượt" fill="#354D37" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[#FFFDF7] border border-[#E2D6C3] p-5">
          <h2 className="font-serif text-lg font-bold text-[#29231D] mb-4">
            Tỷ lệ đặt bàn theo nguồn
          </h2>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={sourceData} dataKey="value" nameKey="name" outerRadius={80} label>
                  {sourceData.map((_, idx) => (
                    <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[#FFFDF7] border border-[#E2D6C3] p-5">
          <h2 className="font-serif text-lg font-bold text-[#29231D] mb-4">
            Tỷ lệ sử dụng bàn hiện tại ({db.tables.length} bàn)
          </h2>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={occupancyData} dataKey="value" nameKey="name" innerRadius={45} outerRadius={80} label>
                  <Cell fill="#A4412A" />
                  <Cell fill="#354D37" />
                  <Cell fill="#78716C" />
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 4 Quick Operational Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Latest Pending */}
        <div className="bg-[#FFFDF7] border border-[#E2D6C3] p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-serif text-lg font-bold text-[#29231D]">
              Yêu cầu mới nhất chờ xác nhận ({latestPending.length})
            </h3>
            <Link to="/admin/dat-cho" className="text-xs font-semibold text-[#A4412A] hover:underline inline-flex items-center gap-1">
              Xem tất cả <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {latestPending.length === 0 ? (
            <p className="text-xs text-[#493428]/70 py-4">Không còn yêu cầu nào đang chờ xác nhận.</p>
          ) : (
            <ul className="divide-y divide-[#EAE0CE] text-xs">
              {latestPending.map((r) => (
                <li
                  key={r.id}
                  onClick={() => setDrawerResId(r.id)}
                  className="py-2.5 flex items-center justify-between gap-2 hover:bg-[#F8F3E8] px-2 cursor-pointer"
                >
                  <div>
                    <p className="font-bold text-[#29231D]">
                      {r.bookingCode} · {r.customerName}
                    </p>
                    <p className="text-[#493428]/75">
                      {r.startTime} ngày {formatDateVN(r.date)} · {r.partySize} khách
                    </p>
                  </div>
                  <StatusBadge status={r.status} size="xs" />
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Arriving within 60 mins */}
        <div className="bg-[#FFFDF7] border border-[#E2D6C3] p-5">
          <h3 className="font-serif text-lg font-bold text-[#29231D] mb-3">
            Khách sắp đến trong 60 phút ({arrivingSoon.length})
          </h3>
          {arrivingSoon.length === 0 ? (
            <p className="text-xs text-[#493428]/70 py-4">Hiện không có lượt khách sắp đến trong 60 phút tới.</p>
          ) : (
            <ul className="divide-y divide-[#EAE0CE] text-xs">
              {arrivingSoon.map((r) => (
                <li
                  key={r.id}
                  onClick={() => setDrawerResId(r.id)}
                  className="py-2.5 flex items-center justify-between gap-2 hover:bg-[#F8F3E8] px-2 cursor-pointer"
                >
                  <div>
                    <p className="font-bold text-[#29231D]">
                      {r.startTime} · {r.customerName} ({r.partySize} khách)
                    </p>
                    <p className="text-[#493428]/75">
                      Bàn:{' '}
                      <strong>
                        {r.tableIds.map((id) => db.tables.find((t) => t.id === id)?.code).join(' + ') || 'Chưa xếp'}
                      </strong>
                    </p>
                  </div>
                  <span className="px-2 py-1 bg-[#A4412A] text-white font-semibold">Check-in</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Late guests */}
        <div className="bg-[#FFFDF7] border border-[#E2D6C3] p-5">
          <h3 className="font-serif text-lg font-bold text-[#29231D] mb-3 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            Khách đến trễ &gt; {db.policy.lateWarningMinutes} phút ({lateGuests.length})
          </h3>
          {lateGuests.length === 0 ? (
            <p className="text-xs text-[#493428]/70 py-4">Không có khách đến trễ cần xử lý.</p>
          ) : (
            <ul className="divide-y divide-[#EAE0CE] text-xs">
              {lateGuests.map((r) => (
                <li
                  key={r.id}
                  onClick={() => setDrawerResId(r.id)}
                  className="py-2.5 flex items-center justify-between gap-2 hover:bg-amber-50 px-2 cursor-pointer"
                >
                  <div>
                    <p className="font-bold text-amber-950">
                      {r.bookingCode} · {r.customerName} ({r.customerPhone})
                    </p>
                    <p className="text-amber-800">Giờ hẹn: {r.startTime} · {r.partySize} khách</p>
                  </div>
                  <span className="text-amber-800 font-semibold underline">Xử lý</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Pending change requests */}
        <div className="bg-[#FFFDF7] border border-[#E2D6C3] p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-serif text-lg font-bold text-[#29231D] flex items-center gap-2">
              <RefreshCw className="w-4 h-4 text-[#A4412A]" />
              Yêu cầu thay đổi chờ xử lý ({pendingChanges.length})
            </h3>
            <Link to="/admin/yeu-cau-thay-doi" className="text-xs font-semibold text-[#A4412A] hover:underline">
              Xử lý ngay
            </Link>
          </div>
          {pendingChanges.length === 0 ? (
            <p className="text-xs text-[#493428]/70 py-4">Không có yêu cầu thay đổi nào đang chờ.</p>
          ) : (
            <ul className="divide-y divide-[#EAE0CE] text-xs">
              {pendingChanges.map((cr) => (
                <li key={cr.id} className="py-2.5 flex items-center justify-between gap-2">
                  <div>
                    <p className="font-bold text-[#29231D]">
                      {cr.bookingCode} · {cr.customerName}
                    </p>
                    <p className="text-[#493428]/80">
                      {cr.type === 'cancel'
                        ? 'Yêu cầu hủy bàn'
                        : `Đổi sang ${cr.requestedStartTime} (${formatDateVN(cr.requestedDate)}) · ${cr.requestedPartySize} khách`}
                    </p>
                  </div>
                  <Link
                    to="/admin/yeu-cau-thay-doi"
                    className="px-2.5 py-1 bg-[#F8F3E8] border border-[#D8CBB8] font-semibold hover:bg-[#EAE0CE]"
                  >
                    Duyệt
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <ReservationDetailDrawer reservationId={drawerResId} onClose={() => setDrawerResId(null)} />
    </div>
  );
}
