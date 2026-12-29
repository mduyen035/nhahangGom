import React, { useMemo, useState } from 'react';
import { Search, CheckCircle2, XCircle, X, ChevronDown } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { RESERVATION_STATUS, RESERVATION_STATUS_META } from '../../data/constants';
import { evaluateTablesForBooking } from '../../services/businessRules';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { formatDateVN, timeToMinutes } from '../../utils/dateUtils';

const STATUS_OPTIONS = [
  { value: 'all', label: 'Tất cả trạng thái' },
  { value: RESERVATION_STATUS.PENDING, label: RESERVATION_STATUS_META[RESERVATION_STATUS.PENDING].label },
  { value: RESERVATION_STATUS.CONFIRMED, label: RESERVATION_STATUS_META[RESERVATION_STATUS.CONFIRMED].label },
  { value: RESERVATION_STATUS.CANCELLED, label: RESERVATION_STATUS_META[RESERVATION_STATUS.CANCELLED].label },
];

export function ReservationsPage() {
  const { db, confirmReservation, cancelReservation, askConfirm } = useApp();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [statusMenuOpen, setStatusMenuOpen] = useState(false);
  const [dateFilter, setDateFilter] = useState('');
  const [assignModalRes, setAssignModalRes] = useState(null);
  const [chosenTableId, setChosenTableId] = useState('');

  const filtered = useMemo(() => {
    return db.reservations
      .filter((r) => {
        if (search.trim()) {
          const q = search.trim().toLowerCase();
          const hit =
            r.bookingCode.toLowerCase().includes(q) ||
            r.customerName.toLowerCase().includes(q) ||
            r.customerPhone.toLowerCase().includes(q);
          if (!hit) return false;
        }
        if (statusFilter !== 'all' && r.status !== statusFilter) return false;
        if (dateFilter && r.date !== dateFilter) return false;
        return true;
      })
      .sort(
        (a, b) =>
          b.date.localeCompare(a.date) ||
          timeToMinutes(a.startTime) - timeToMinutes(b.startTime)
      );
  }, [db.reservations, search, statusFilter, dateFilter]);

  const evaluatedTables = useMemo(() => {
    if (!assignModalRes) return [];
    return evaluateTablesForBooking({
      date: assignModalRes.date,
      startTime: assignModalRes.startTime,
      durationMinutes: assignModalRes.durationMinutes,
      partySize: assignModalRes.partySize,
      tables: db.tables,
      areas: db.areas,
      reservations: db.reservations,
      excludeReservationId: assignModalRes.id,
    });
  }, [assignModalRes, db.tables, db.areas, db.reservations]);

  const openAssignModal = (res) => {
    setAssignModalRes(res);
    setChosenTableId(res.tableId || '');
  };

  const handleConfirmAssign = () => {
    if (!assignModalRes) return;
    const result = confirmReservation(assignModalRes.id, chosenTableId);
    if (result.ok) {
      setAssignModalRes(null);
    }
  };

  const handleCancel = async (res) => {
    const ok = await askConfirm({
      title: `Huỷ đặt bàn ${res.bookingCode}?`,
      message: res.preOrderItems?.length
        ? 'Bàn đã xếp sẽ được giải phóng và đơn đặt món trước đi kèm cũng sẽ bị huỷ.'
        : 'Nếu lượt đặt đã được xếp bàn, bàn sẽ được giải phóng ngay.',
      confirmText: 'Xác nhận huỷ',
      variant: 'danger',
    });
    if (ok) cancelReservation(res.id);
  };

  const currentStatusLabel =
    STATUS_OPTIONS.find((o) => o.value === statusFilter)?.label || 'Tất cả trạng thái';

  return (
    <div className="space-y-5">
      {/* Title with boxed count, no subtitle */}
      <div className="flex items-center gap-3">
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#1B0D0E]">
          Quản lý đặt bàn
        </h1>
        <span className="inline-flex items-center justify-center min-w-[2.2rem] h-8 px-2.5 bg-[#5D161A] text-[#FFFDF7] text-sm font-bold border border-[#D8B76E]/50">
          {filtered.length}
        </span>
      </div>

      {/* Filters */}
      <div className="bg-[#FFFDF7] border border-[#E2D6C3] p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
        <div className="sm:col-span-2 relative">
          <Search className="w-4 h-4 text-[#493428]/50 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm mã đặt bàn, tên khách hàng, số điện thoại..."
            className="w-full pl-9 pr-3 py-2 bg-[#F7F3EA] border border-[#D8CBB8]"
          />
        </div>

        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="px-3 py-2 bg-[#F7F3EA] border border-[#D8CBB8]"
        />

        {/* Custom Dropdown WITHOUT checkmark; active option highlighted darker */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setStatusMenuOpen((v) => !v)}
            className="w-full px-3 py-2 bg-[#F7F3EA] border border-[#D8CBB8] flex items-center justify-between text-left font-medium text-[#1B0D0E]"
          >
            <span>{currentStatusLabel}</span>
            <ChevronDown className="w-4 h-4 text-[#493428]/70" />
          </button>

          {statusMenuOpen && (
            <>
              <div className="fixed inset-0 z-30" onClick={() => setStatusMenuOpen(false)} />
              <div className="absolute left-0 right-0 mt-1 bg-[#FFFDF7] border border-[#D8CBB8] shadow-lg z-40 py-1">
                {STATUS_OPTIONS.map((opt) => {
                  const selected = statusFilter === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        setStatusFilter(opt.value);
                        setStatusMenuOpen(false);
                      }}
                      className={`w-full text-left px-3.5 py-2 transition ${
                        selected
                          ? 'bg-[#E5DAC8] text-[#1B0D0E] font-bold'
                          : 'text-[#493428] hover:bg-[#F7F3EA]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Table with exact requested columns */}
      {filtered.length === 0 ? (
        <EmptyState
          title="Chưa có lượt đặt bàn nào khớp bộ lọc"
          description="Thử xóa bộ lọc hoặc tạo đặt bàn mới từ giao diện khách hàng."
        />
      ) : (
        <div className="bg-[#FFFDF7] border border-[#E2D6C3] overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F7F3EA] border-b border-[#E2D6C3] uppercase text-[#493428]">
              <tr>
                <th className="py-3 px-3.5">Mã đặt</th>
                <th className="py-3 px-3.5">Tên khách hàng</th>
                <th className="py-3 px-3.5">Số điện thoại</th>
                <th className="py-3 px-3.5">Thời gian đặt bàn</th>
                <th className="py-3 px-3.5 text-center">Số lượng</th>
                <th className="py-3 px-3.5">Ghi chú</th>
                <th className="py-3 px-3.5">Trạng thái</th>
                <th className="py-3 px-3.5 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAE0CE]">
              {filtered.map((r) => (
                <tr key={r.id} className="hover:bg-[#F7F3EA]/60">
                  <td className="py-3 px-3.5 font-bold text-[#5D161A] whitespace-nowrap">
                    {r.bookingCode}
                  </td>
                  <td className="py-3 px-3.5 font-semibold text-[#1B0D0E] whitespace-nowrap">
                    {r.customerName}
                  </td>
                  <td className="py-3 px-3.5 whitespace-nowrap text-[#493428]">
                    {r.customerPhone}
                  </td>
                  <td className="py-3 px-3.5 whitespace-nowrap">
                    <strong>{formatDateVN(r.date)}</strong> · {r.startTime}–{r.endTime}
                  </td>
                  <td className="py-3 px-3.5 text-center font-bold">{r.partySize}</td>
                  <td className="py-3 px-3.5 max-w-[220px] text-[#493428]/85 space-y-1">
                    {r.preOrderItems?.length > 0 && (
                      <div className="inline-block px-2 py-0.5 bg-[#354D37]/15 text-[#354D37] font-semibold text-[10px]">
                        Kèm {r.preOrderItems.reduce((s, i) => s + i.quantity, 0)} phần món
                      </div>
                    )}
                    <p className="truncate">
                      {r.note ||
                        (r.preOrderItems?.length
                          ? r.preOrderItems.map((i) => `${i.name} (×${i.quantity})`).join(', ')
                          : '—')}
                    </p>
                  </td>
                  <td className="py-3 px-3.5">
                    <StatusBadge status={r.status} size="xs" />
                  </td>
                  <td className="py-3 px-3.5 text-right whitespace-nowrap space-x-1.5">
                    {r.status !== RESERVATION_STATUS.CANCELLED && (
                      <button
                        onClick={() => openAssignModal(r)}
                        className="px-2.5 py-1.5 bg-[#354D37] hover:bg-[#243B26] text-white font-semibold inline-flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Xác nhận đặt bàn</span>
                      </button>
                    )}
                    {r.status !== RESERVATION_STATUS.CANCELLED && (
                      <button
                        onClick={() => handleCancel(r)}
                        className="px-2.5 py-1.5 border border-[#5D161A] text-[#5D161A] hover:bg-[#5D161A] hover:text-white font-semibold inline-flex items-center gap-1"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Huỷ đặt bàn</span>
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Assign Table Modal */}
      {assignModalRes && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setAssignModalRes(null)}
        >
          <div
            className="bg-[#FFFDF7] border border-[#D8CBB8] max-w-xl w-full shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-[#1B0D0E] text-[#FFFDF7] flex items-center justify-between">
              <div>
                <h2 className="font-serif text-lg font-bold">
                  Xác nhận & Xếp bàn cho {assignModalRes.bookingCode}
                </h2>
                <p className="text-xs text-[#D8B76E]">
                  {assignModalRes.customerName} · {assignModalRes.partySize} khách ·{' '}
                  {assignModalRes.startTime}–{assignModalRes.endTime} ({formatDateVN(assignModalRes.date)})
                </p>
              </div>
              <button onClick={() => setAssignModalRes(null)} className="text-white/75 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <p className="text-xs text-[#493428]/80">
                Chọn bàn phù hợp (hệ thống tự động khóa các bàn <strong>không đủ chỗ</strong> hoặc{' '}
                <strong>bị trùng lịch</strong>).
              </p>

              {assignModalRes.preOrderItems?.length > 0 && (
                <div className="p-3 bg-[#F7F3EA] border border-[#D8CBB8] text-xs space-y-1">
                  <p className="font-bold text-[#354D37]">
                    Khách có đính kèm {assignModalRes.preOrderItems.length} món (tự động chuyển sang Quản lý gọi món theo bàn):
                  </p>
                  <p className="text-[#493428]">
                    {assignModalRes.preOrderItems.map((i) => `${i.name} × ${i.quantity}`).join(' · ')}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-72 overflow-y-auto pr-1">
                {evaluatedTables.map((item) => {
                  const selected = chosenTableId === item.table.id;
                  return (
                    <button
                      key={item.table.id}
                      type="button"
                      disabled={!item.eligible}
                      onClick={() => setChosenTableId(item.table.id)}
                      className={`p-3 border text-left text-xs transition ${
                        !item.eligible
                          ? 'bg-stone-100 border-stone-200 text-stone-400 cursor-not-allowed'
                          : selected
                          ? 'bg-[#354D37] text-white border-[#354D37]'
                          : 'bg-white border-[#D8CBB8] hover:border-[#354D37]'
                      }`}
                    >
                      <div className="flex justify-between font-bold">
                        <span>
                          Bàn {item.table.code} ({item.table.capacity} chỗ)
                        </span>
                        <span className="font-normal opacity-80">{item.areaName}</span>
                      </div>
                      <p className="text-[11px] mt-1 opacity-85">{item.reason}</p>
                    </button>
                  );
                })}
              </div>

              <div className="pt-3 border-t border-[#EAE0CE] flex justify-end gap-2">
                <button
                  onClick={() => setAssignModalRes(null)}
                  className="px-4 py-2 border border-[#D8CBB8] text-xs font-semibold"
                >
                  Đóng
                </button>
                <button
                  disabled={!chosenTableId}
                  onClick={handleConfirmAssign}
                  className="px-5 py-2 bg-[#5D161A] hover:bg-[#471013] disabled:opacity-45 text-white text-xs font-bold uppercase tracking-wider"
                >
                  Xác nhận đặt bàn
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
