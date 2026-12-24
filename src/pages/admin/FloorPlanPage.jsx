import React, { useMemo, useState } from 'react';
import {
  Users,
  Plus,
  Lock,
  Unlock,
  UserCheck,
  Flag,
  DoorOpen,
  Trees,
  Sparkles,
  Clock,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  RESERVATION_STATUS,
  TABLE_VISUAL_STATUS,
  TABLE_VISUAL_STATUS_META,
} from '../../data/constants';
import { getTableFloorStatus } from '../../services/businessRules';
import {
  formatDateVN,
  generateTimeSlots,
  getCurrentTimeStr,
  getRelativeDateISO,
} from '../../utils/dateUtils';
import { StatusBadge } from '../../components/common/StatusBadge';
import { ReservationDetailDrawer } from '../../components/admin/ReservationDetailDrawer';
import { CreateReservationModal } from '../../components/admin/CreateReservationModal';

function Table2DNode({ table, visualInfo, selected, onClick }) {
  const meta = TABLE_VISUAL_STATUS_META[visualInfo.status];
  const isRound = table.shape === 'round';
  const chairCount = table.capacity;

  // Render illustrated chairs around the table
  const chairs = Array.from({ length: Math.min(chairCount, 10) });

  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative p-4 flex flex-col items-center justify-center transition group ${
        selected ? 'ring-2 ring-[#29231D] scale-[1.03]' : 'hover:scale-[1.02]'
      }`}
    >
      <div className="relative flex items-center justify-center">
        {/* Top/Bottom/Side decorative chairs */}
        {!isRound && (
          <>
            <div className="absolute -top-2.5 inset-x-3 flex justify-around">
              {chairs.slice(0, Math.ceil(chairCount / 2)).map((_, i) => (
                <span key={i} className="w-5 h-2 bg-[#493428]/70 rounded-t-sm" />
              ))}
            </div>
            <div className="absolute -bottom-2.5 inset-x-3 flex justify-around">
              {chairs.slice(Math.ceil(chairCount / 2)).map((_, i) => (
                <span key={i} className="w-5 h-2 bg-[#493428]/70 rounded-b-sm" />
              ))}
            </div>
          </>
        )}

        {/* Table Surface */}
        <div
          className={`border-2 flex flex-col items-center justify-center shadow-sm transition ${
            meta.bg
          } ${meta.border} ${meta.text} ${
            isRound
              ? table.capacity >= 10
                ? 'w-28 h-28 rounded-full'
                : table.capacity >= 6
                ? 'w-24 h-24 rounded-full'
                : 'w-20 h-20 rounded-full'
              : 'w-28 h-20'
          }`}
        >
          <span className="font-serif text-base font-bold leading-none">{table.code}</span>
          <span className="text-[11px] font-medium mt-1 inline-flex items-center gap-0.5">
            <Users className="w-3 h-3" />
            {table.capacity} chỗ
          </span>
          <span className={`mt-1 px-1.5 py-0.5 text-[9px] font-bold uppercase ${meta.badge}`}>
            {meta.label}
          </span>
        </div>
      </div>

      {/* Active Guest Preview */}
      {visualInfo.activeReservation && (
        <span className="mt-2.5 text-[10px] font-semibold text-[#29231D] truncate max-w-[120px]">
          {visualInfo.activeReservation.customerName} ({visualInfo.activeReservation.startTime})
        </span>
      )}
      {!visualInfo.activeReservation && visualInfo.upcomingReservation && (
        <span className="mt-2.5 text-[10px] font-semibold text-amber-900 truncate max-w-[120px]">
          Sắp đến: {visualInfo.upcomingReservation.startTime}
        </span>
      )}
    </button>
  );
}

export function FloorPlanPage() {
  const { db, transitionReservationStatus, toggleTableLock } = useApp();

  const [date, setDate] = useState(getRelativeDateISO(0));
  const [time, setTime] = useState(() => {
    const now = getCurrentTimeStr();
    const [h, m] = now.split(':').map(Number);
    if (h < 6 || h > 20) return '18:00';
    return `${String(h).padStart(2, '0')}:${m < 30 ? '00' : '30'}`;
  });
  const [selectedTableId, setSelectedTableId] = useState(db.tables[0]?.id || null);
  const [drawerResId, setDrawerResId] = useState(null);
  const [createInitial, setCreateInitial] = useState(null);

  const timeSlots = generateTimeSlots(
    db.policy.openTime,
    db.policy.closeTime,
    db.policy.defaultDurationMinutes,
    db.policy.slotIntervalMinutes
  );

  // Dynamically calculate status for all tables
  const floorStatusMap = useMemo(() => {
    const map = {};
    for (const t of db.tables) {
      map[t.id] = getTableFloorStatus(t, date, time, db.reservations);
    }
    return map;
  }, [db.tables, db.reservations, date, time]);

  const statusCounts = useMemo(() => {
    const counts = {
      [TABLE_VISUAL_STATUS.AVAILABLE]: 0,
      [TABLE_VISUAL_STATUS.UPCOMING]: 0,
      [TABLE_VISUAL_STATUS.RESERVED]: 0,
      [TABLE_VISUAL_STATUS.OCCUPIED]: 0,
      [TABLE_VISUAL_STATUS.LOCKED]: 0,
    };
    Object.values(floorStatusMap).forEach((info) => {
      counts[info.status] = (counts[info.status] || 0) + 1;
    });
    return counts;
  }, [floorStatusMap]);

  const selectedTable = db.tables.find((t) => t.id === selectedTableId) || null;
  const selectedStatus = selectedTable ? floorStatusMap[selectedTable.id] : null;
  const selectedArea = selectedTable ? db.areas.find((a) => a.id === selectedTable.areaId) : null;

  // Pending reservations for that date that could be seated into this table
  const pendingForDate = useMemo(() => {
    if (!selectedTable) return [];
    return db.reservations.filter(
      (r) =>
        r.date === date &&
        r.status === RESERVATION_STATUS.PENDING &&
        r.partySize <= selectedTable.capacity
    );
  }, [db.reservations, date, selectedTable]);

  return (
    <div className="space-y-5">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#29231D]">
            Sơ đồ bàn 2D — Nhà hàng GÔM
          </h1>
          <p className="text-xs text-[#493428]/75 mt-0.5">
            Trạng thái {db.tables.length} bàn được tính động theo dữ liệu đặt chỗ tại ngày và khung
            giờ đang chọn.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="px-3 py-2 bg-[#FFFDF7] border border-[#D8CBB8] text-xs font-semibold"
          />
          <div className="inline-flex items-center bg-[#FFFDF7] border border-[#D8CBB8] px-2.5">
            <Clock className="w-3.5 h-3.5 text-[#A4412A] mr-1.5" />
            <select
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="py-2 text-xs font-bold bg-transparent focus:outline-none"
            >
              {timeSlots.map((slot) => (
                <option key={slot} value={slot}>
                  Khung {slot}
                </option>
              ))}
            </select>
          </div>
          <button
            onClick={() => setCreateInitial({ date, startTime: time })}
            className="px-3.5 py-2 bg-[#A4412A] hover:bg-[#86321E] text-white text-xs font-bold inline-flex items-center gap-1"
          >
            <Plus className="w-4 h-4" />
            <span>Đặt bàn mới</span>
          </button>
        </div>
      </div>

      {/* Color Legend Bar */}
      <div className="bg-[#FFFDF7] border border-[#E2D6C3] px-4 py-3 flex flex-wrap items-center gap-4 text-xs">
        {Object.entries(TABLE_VISUAL_STATUS_META).map(([key, meta]) => (
          <div key={key} className="inline-flex items-center gap-2">
            <span className={`w-3.5 h-3.5 border ${meta.bg} ${meta.border}`} />
            <span className="font-medium text-[#29231D]">
              {meta.label}: <strong>{statusCounts[key]}</strong>
            </span>
          </div>
        ))}
      </div>

      {/* Main 2D Floor Plan + Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* 2D Architectural Canvas */}
        <div className="xl:col-span-8 bg-[#FFFDF7] border-2 border-[#D8CBB8] p-5 space-y-5 gom-pattern">
          {/* Architectural Top Bar: Entrance + Reception */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b-2 border-dashed border-[#D8CBB8]">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-[#29231D] text-[#D8B76E] text-xs font-bold uppercase tracking-wider">
              <DoorOpen className="w-4 h-4" />
              <span>Cửa ra vào (25 Lê Hồng Phong)</span>
            </div>
            <div className="px-4 py-2 bg-[#493428] text-[#FFFDF7] text-xs font-semibold border border-[#C49A60]">
              Quầy Lễ Tân & Điều Phối Bàn
            </div>
          </div>

          {/* 4 Zones Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {db.areas.map((area) => {
              const areaTables = db.tables.filter((t) => t.areaId === area.id);
              const isGarden = area.id === 'area-b';
              const isPrivate = area.id === 'area-d';

              return (
                <div
                  key={area.id}
                  className={`border-2 p-4 ${
                    isGarden
                      ? 'border-[#354D37]/50 bg-[#354D37]/5'
                      : isPrivate
                      ? 'border-[#C49A60] bg-[#F8F3E8]'
                      : 'border-[#D8CBB8] bg-[#FFFDF7]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#EAE0CE]">
                    <div className="flex items-center gap-2">
                      {isGarden && <Trees className="w-4 h-4 text-[#354D37]" />}
                      {isPrivate && <Sparkles className="w-4 h-4 text-[#C49A60]" />}
                      <h3 className="font-serif font-bold text-sm text-[#29231D]">
                        Khu {area.code} — {area.shortName}
                      </h3>
                    </div>
                    <span className="text-[10px] font-semibold text-[#493428]/70">
                      {areaTables.length} bàn
                    </span>
                  </div>

                  <div className="flex flex-wrap justify-around gap-y-4 gap-x-2">
                    {areaTables.map((t) => (
                      <Table2DNode
                        key={t.id}
                        table={t}
                        visualInfo={floorStatusMap[t.id]}
                        selected={selectedTableId === t.id}
                        onClick={() => setSelectedTableId(t.id)}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Walkway Indicator */}
          <div className="text-center py-2 border-t-2 border-dashed border-[#D8CBB8] text-[11px] uppercase tracking-[0.2em] text-[#493428]/60">
            Lối đi chính · Khu vực Bếp & Quầy pha chế phía sau
          </div>
        </div>

        {/* Right Side Table Inspector */}
        <aside className="xl:col-span-4 bg-[#FFFDF7] border border-[#D8CBB8] p-5 space-y-5 xl:sticky xl:top-20">
          {selectedTable && selectedStatus ? (
            <>
              <div className="flex items-start justify-between pb-3 border-b border-[#EAE0CE]">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-[#A4412A] font-semibold">
                    {selectedArea?.name}
                  </p>
                  <h2 className="font-serif text-2xl font-bold text-[#29231D]">
                    Bàn {selectedTable.code}
                  </h2>
                  <p className="text-xs text-[#493428]/80 mt-0.5">
                    Sức chứa: <strong>{selectedTable.capacity} khách</strong> ·{' '}
                    {selectedTable.isCombinable ? 'Có thể ghép bàn' : 'Bàn cố định'}
                  </p>
                </div>
                <span
                  className={`px-2.5 py-1 text-xs font-bold ${
                    TABLE_VISUAL_STATUS_META[selectedStatus.status].badge
                  }`}
                >
                  {TABLE_VISUAL_STATUS_META[selectedStatus.status].label}
                </span>
              </div>

              {/* Active Guest Card */}
              {selectedStatus.activeReservation && (
                <div className="p-3.5 bg-[#F8F3E8] border border-[#C49A60] space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#A4412A]">
                      {selectedStatus.activeReservation.bookingCode}
                    </span>
                    <StatusBadge status={selectedStatus.activeReservation.status} size="xs" />
                  </div>
                  <p className="font-bold text-sm text-[#29231D]">
                    {selectedStatus.activeReservation.customerName} (
                    {selectedStatus.activeReservation.partySize} khách)
                  </p>
                  <p className="text-[#493428]">
                    Khung giờ: {selectedStatus.activeReservation.startTime} –{' '}
                    {selectedStatus.activeReservation.endTime} · SĐT:{' '}
                    {selectedStatus.activeReservation.customerPhone}
                  </p>
                  <div className="pt-2 flex flex-wrap gap-2">
                    {selectedStatus.activeReservation.status === RESERVATION_STATUS.CONFIRMED && (
                      <button
                        onClick={() =>
                          transitionReservationStatus(
                            selectedStatus.activeReservation.id,
                            RESERVATION_STATUS.CHECKED_IN,
                            selectedStatus.activeReservation.tableIds,
                            'Check-in từ Sơ đồ bàn'
                          )
                        }
                        className="px-3 py-1.5 bg-[#A4412A] text-white font-semibold inline-flex items-center gap-1"
                      >
                        <UserCheck className="w-3.5 h-3.5" />
                        Check-in
                      </button>
                    )}
                    {selectedStatus.activeReservation.status === RESERVATION_STATUS.CHECKED_IN && (
                      <button
                        onClick={() =>
                          transitionReservationStatus(
                            selectedStatus.activeReservation.id,
                            RESERVATION_STATUS.COMPLETED,
                            selectedStatus.activeReservation.tableIds,
                            'Hoàn tất từ Sơ đồ bàn'
                          )
                        }
                        className="px-3 py-1.5 bg-[#354D37] text-white font-semibold inline-flex items-center gap-1"
                      >
                        <Flag className="w-3.5 h-3.5" />
                        Hoàn tất bàn
                      </button>
                    )}
                    <button
                      onClick={() => setDrawerResId(selectedStatus.activeReservation.id)}
                      className="px-3 py-1.5 border border-[#493428] text-[#493428] font-semibold"
                    >
                      Chi tiết / Chuyển bàn
                    </button>
                  </div>
                </div>
              )}

              {/* Quick Table Actions */}
              <div className="flex flex-wrap gap-2">
                {!selectedTable.isLocked && (
                  <button
                    onClick={() =>
                      setCreateInitial({
                        date,
                        startTime: time,
                        tableId: selectedTable.id,
                        areaId: selectedTable.areaId,
                        adults: Math.min(4, selectedTable.capacity),
                      })
                    }
                    className="flex-1 py-2 px-3 bg-[#A4412A] hover:bg-[#86321E] text-white text-xs font-semibold inline-flex items-center justify-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tạo đặt bàn tại {selectedTable.code}</span>
                  </button>
                )}
                <button
                  onClick={() => toggleTableLock(selectedTable.id)}
                  className="py-2 px-3 border border-[#D8CBB8] hover:bg-[#F8F3E8] text-xs font-semibold text-[#493428] inline-flex items-center gap-1"
                >
                  {selectedTable.isLocked ? (
                    <>
                      <Unlock className="w-3.5 h-3.5 text-[#354D37]" />
                      <span>Mở khóa</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-3.5 h-3.5 text-[#A4412A]" />
                      <span>Tạm khóa</span>
                    </>
                  )}
                </button>
              </div>

              {/* Seat pending customer quickly */}
              {pendingForDate.length > 0 && !selectedTable.isLocked && (
                <div className="pt-3 border-t border-[#EAE0CE]">
                  <p className="text-xs font-bold text-[#29231D] mb-2">
                    Xếp nhanh khách đang chờ xác nhận ngày {formatDateVN(date)}:
                  </p>
                  <div className="space-y-1.5">
                    {pendingForDate.slice(0, 3).map((p) => (
                      <div
                        key={p.id}
                        className="p-2 bg-[#F8F3E8] border border-[#EAE0CE] flex items-center justify-between text-xs"
                      >
                        <span>
                          <strong>{p.startTime}</strong> · {p.customerName} ({p.partySize}k)
                        </span>
                        <button
                          onClick={() =>
                            transitionReservationStatus(
                              p.id,
                              RESERVATION_STATUS.CONFIRMED,
                              [selectedTable.id],
                              `Xếp nhanh vào ${selectedTable.code} từ Sơ đồ bàn`
                            )
                          }
                          className="px-2 py-1 bg-[#354D37] text-white text-[11px] font-semibold"
                        >
                          Xếp vào {selectedTable.code}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Today's schedule on this table */}
              <div className="pt-3 border-t border-[#EAE0CE]">
                <h3 className="font-serif font-bold text-sm text-[#29231D] mb-2">
                  Lịch bàn {selectedTable.code} ngày {formatDateVN(date)} (
                  {selectedStatus.dayReservations.length})
                </h3>
                {selectedStatus.dayReservations.length === 0 ? (
                  <p className="text-xs text-[#493428]/70">
                    Chưa có lượt đặt nào được xếp vào bàn này trong ngày.
                  </p>
                ) : (
                  <ul className="space-y-2 text-xs">
                    {selectedStatus.dayReservations.map((r) => (
                      <li
                        key={r.id}
                        onClick={() => setDrawerResId(r.id)}
                        className="p-2.5 bg-[#F8F3E8] border border-[#EAE0CE] hover:border-[#A4412A] cursor-pointer flex items-center justify-between"
                      >
                        <div>
                          <p className="font-bold text-[#29231D]">
                            {r.startTime} – {r.endTime} · {r.customerName}
                          </p>
                          <p className="text-[11px] text-[#493428]/75">
                            {r.bookingCode} · {r.partySize} khách
                          </p>
                        </div>
                        <StatusBadge status={r.status} size="xs" />
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </>
          ) : (
            <p className="text-sm text-[#493428]/75">Chọn một bàn trên sơ đồ để xem chi tiết.</p>
          )}
        </aside>
      </div>

      <ReservationDetailDrawer reservationId={drawerResId} onClose={() => setDrawerResId(null)} />
      {createInitial && (
        <CreateReservationModal initial={createInitial} onClose={() => setCreateInitial(null)} />
      )}
    </div>
  );
}
