import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { RESERVATION_STATUS, RESERVATION_STATUS_META } from '../../data/constants';
import {
  formatDateISO,
  formatDateVN,
  getCurrentTimeStr,
  getRelativeDateISO,
  getWeekdayVN,
  minutesToTime,
  timeToMinutes,
} from '../../utils/dateUtils';
import { ReservationDetailDrawer } from '../../components/admin/ReservationDetailDrawer';
import { CreateReservationModal } from '../../components/admin/CreateReservationModal';

export function TimelinePage() {
  const { db } = useApp();
  const [date, setDate] = useState(getRelativeDateISO(0));
  const [filterArea, setFilterArea] = useState('all');
  const [drawerResId, setDrawerResId] = useState(null);
  const [createInitial, setCreateInitial] = useState(null);

  const openMin = timeToMinutes(db.policy.openTime || '06:30');
  const closeMin = timeToMinutes(db.policy.closeTime || '22:00');
  const step = 30;

  const slotHeaders = useMemo(() => {
    const arr = [];
    for (let m = openMin; m < closeMin; m += step) {
      arr.push(minutesToTime(m));
    }
    return arr;
  }, [openMin, closeMin]);

  const totalSpanMin = closeMin - openMin;

  const shiftDate = (days) => {
    const [y, m, d] = date.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    dt.setDate(dt.getDate() + days);
    setDate(formatDateISO(dt));
  };

  const visibleTables = useMemo(() => {
    return db.tables.filter((t) => filterArea === 'all' || t.areaId === filterArea);
  }, [db.tables, filterArea]);

  const dayReservations = useMemo(() => {
    return db.reservations.filter(
      (r) =>
        r.date === date &&
        r.status !== RESERVATION_STATUS.CANCELLED &&
        r.status !== RESERVATION_STATUS.NO_SHOW
    );
  }, [db.reservations, date]);

  const isToday = date === getRelativeDateISO(0);
  const nowMin = timeToMinutes(getCurrentTimeStr());
  const nowPercent =
    isToday && nowMin >= openMin && nowMin <= closeMin
      ? ((nowMin - openMin) / totalSpanMin) * 100
      : null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#29231D]">
            Lịch đặt bàn (Timeline)
          </h1>
          <p className="text-xs text-[#493428]/75 mt-0.5">
            Nhấn vào khối màu để xem chi tiết hoặc nhấn vào ô trống để tạo nhanh đặt bàn tại bàn đó.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => shiftDate(-1)}
            className="p-2 bg-[#FFFDF7] border border-[#D8CBB8] hover:bg-[#F8F3E8]"
            title="Ngày trước"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => setDate(getRelativeDateISO(0))}
            className="px-3 py-2 bg-[#FFFDF7] border border-[#D8CBB8] hover:bg-[#F8F3E8] text-xs font-semibold"
          >
            Hôm nay
          </button>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="px-3 py-1.5 bg-[#FFFDF7] border border-[#D8CBB8] text-xs font-semibold"
          />
          <button
            onClick={() => shiftDate(1)}
            className="p-2 bg-[#FFFDF7] border border-[#D8CBB8] hover:bg-[#F8F3E8]"
            title="Ngày tiếp theo"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <select
            value={filterArea}
            onChange={(e) => setFilterArea(e.target.value)}
            className="px-3 py-2 bg-[#FFFDF7] border border-[#D8CBB8] text-xs font-semibold"
          >
            <option value="all">Tất cả khu vực ({db.tables.length} bàn)</option>
            {db.areas.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>

          <button
            onClick={() => setCreateInitial({ date })}
            className="px-3.5 py-2 bg-[#A4412A] hover:bg-[#86321E] text-white text-xs font-bold inline-flex items-center gap-1"
          >
            <Plus className="w-4 h-4" />
            <span>Tạo mới</span>
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs bg-[#FFFDF7] border border-[#E2D6C3] px-4 py-2.5">
        <span className="font-bold text-[#29231D]">
          {getWeekdayVN(date)}, {formatDateVN(date)} · {dayReservations.length} lượt đặt bàn
        </span>
        <div className="flex flex-wrap items-center gap-3">
          {[
            RESERVATION_STATUS.CONFIRMED,
            RESERVATION_STATUS.CHECKED_IN,
            RESERVATION_STATUS.COMPLETED,
          ].map((st) => (
            <span key={st} className="inline-flex items-center gap-1.5">
              <span
                className="w-3 h-3 inline-block"
                style={{ backgroundColor: RESERVATION_STATUS_META[st].bar }}
              />
              {RESERVATION_STATUS_META[st].label}
            </span>
          ))}
        </div>
      </div>

      {/* Timeline Grid */}
      <div className="bg-[#FFFDF7] border border-[#D8CBB8] overflow-x-auto">
        <div className="min-w-[1150px]">
          {/* Time Header */}
          <div className="flex border-b border-[#D8CBB8] bg-[#F8F3E8]">
            <div className="w-36 shrink-0 px-3 py-2.5 text-xs font-bold border-r border-[#D8CBB8] sticky left-0 bg-[#F8F3E8] z-20">
              Bàn / Khung giờ
            </div>
            <div className="flex-1 grid" style={{ gridTemplateColumns: `repeat(${slotHeaders.length}, minmax(0, 1fr))` }}>
              {slotHeaders.map((slot, idx) => (
                <div
                  key={slot}
                  className="text-[10px] text-center py-2 border-r border-[#EAE0CE] font-semibold text-[#493428]"
                >
                  {idx % 2 === 0 ? slot : ''}
                </div>
              ))}
            </div>
          </div>

          {/* Table Rows */}
          {visibleTables.map((table) => {
            const area = db.areas.find((a) => a.id === table.areaId);
            const tableBookings = dayReservations.filter((r) => r.tableIds.includes(table.id));

            return (
              <div
                key={table.id}
                className={`flex border-b border-[#EAE0CE] h-12 ${
                  table.isLocked ? 'bg-stone-100 opacity-65' : ''
                }`}
              >
                <div className="w-36 shrink-0 px-3 flex flex-col justify-center border-r border-[#D8CBB8] sticky left-0 bg-[#FFFDF7] z-10">
                  <span className="text-xs font-bold text-[#29231D]">
                    {table.code}{' '}
                    <span className="font-normal text-[#493428]/70">({table.capacity} chỗ)</span>
                  </span>
                  <span className="text-[10px] text-[#493428]/65 truncate">
                    {table.isLocked ? 'Đang tạm khóa' : area?.shortName}
                  </span>
                </div>

                {/* Slot Cells + Overlay Blocks */}
                <div className="flex-1 relative">
                  <div
                    className="grid h-full"
                    style={{ gridTemplateColumns: `repeat(${slotHeaders.length}, minmax(0, 1fr))` }}
                  >
                    {slotHeaders.map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        disabled={table.isLocked}
                        onClick={() =>
                          setCreateInitial({
                            date,
                            startTime: slot,
                            tableId: table.id,
                            areaId: table.areaId,
                            adults: Math.min(4, table.capacity),
                          })
                        }
                        title={`Tạo đặt bàn tại ${table.code} lúc ${slot}`}
                        className="border-r border-[#F1E9DA] hover:bg-[#A4412A]/10 transition h-full"
                      />
                    ))}
                  </div>

                  {/* Current time indicator */}
                  {nowPercent !== null && (
                    <div
                      style={{ left: `${nowPercent}%` }}
                      className="absolute top-0 bottom-0 w-0.5 bg-rose-600 z-10 pointer-events-none"
                    />
                  )}

                  {/* Reservation Blocks */}
                  {tableBookings.map((r) => {
                    const startM = Math.max(openMin, timeToMinutes(r.startTime));
                    const endM = Math.min(closeMin, timeToMinutes(r.endTime));
                    const leftPct = ((startM - openMin) / totalSpanMin) * 100;
                    const widthPct = Math.max(3, ((endM - startM) / totalSpanMin) * 100);
                    const bg = RESERVATION_STATUS_META[r.status]?.bar || '#493428';

                    return (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => setDrawerResId(r.id)}
                        style={{
                          left: `${leftPct}%`,
                          width: `${widthPct}%`,
                          backgroundColor: bg,
                        }}
                        title={`${r.bookingCode} - ${r.customerName} (${r.partySize} khách) ${r.startTime}–${r.endTime}`}
                        className="absolute top-1.5 bottom-1.5 px-2 text-white text-[11px] font-semibold truncate shadow-sm hover:brightness-110 transition z-10 text-left"
                      >
                        {r.customerName} ({r.partySize}k)
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <ReservationDetailDrawer reservationId={drawerResId} onClose={() => setDrawerResId(null)} />
      {createInitial && (
        <CreateReservationModal initial={createInitial} onClose={() => setCreateInitial(null)} />
      )}
    </div>
  );
}
