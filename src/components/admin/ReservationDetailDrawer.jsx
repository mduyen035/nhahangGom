import React, { useEffect, useMemo, useState } from 'react';
import {
  X,
  Users,
  Calendar,
  Clock,
  Phone,
  MapPin,
  CheckCircle2,
  UserCheck,
  Flag,
  XCircle,
  AlertTriangle,
  History,
  UtensilsCrossed,
  Save,
  Layers,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BOOKING_SOURCES, RESERVATION_STATUS } from '../../data/constants';
import { evaluateTablesForReservation, isReservationLate } from '../../services/businessRules';
import { StatusBadge } from '../common/StatusBadge';
import { formatDateTimeVN, formatDateVN, formatVND } from '../../utils/dateUtils';

export function ReservationDetailDrawer({ reservationId, onClose }) {
  const { db, transitionReservationStatus, updateReservation, askConfirm } = useApp();

  const reservation = useMemo(
    () => db.reservations.find((r) => r.id === reservationId) || null,
    [db.reservations, reservationId]
  );

  const [selectedTableIds, setSelectedTableIds] = useState([]);
  const [internalNote, setInternalNote] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editStartTime, setEditStartTime] = useState('');
  const [editPartySize, setEditPartySize] = useState(4);
  const [isEditingInfo, setIsEditingInfo] = useState(false);

  useEffect(() => {
    if (reservation) {
      setSelectedTableIds(reservation.tableIds || []);
      setInternalNote(reservation.internalNote || '');
      setEditDate(reservation.date);
      setEditStartTime(reservation.startTime);
      setEditPartySize(reservation.partySize);
      setIsEditingInfo(false);
    }
  }, [reservation]);

  const evaluation = useMemo(() => {
    if (!reservation) return null;
    return evaluateTablesForReservation({
      date: isEditingInfo ? editDate : reservation.date,
      startTime: isEditingInfo ? editStartTime : reservation.startTime,
      durationMinutes: reservation.durationMinutes,
      partySize: isEditingInfo ? editPartySize : reservation.partySize,
      preferredAreaId: reservation.preferredAreaId,
      tables: db.tables,
      areas: db.areas,
      reservations: db.reservations,
      excludeReservationId: reservation.id,
    });
  }, [reservation, isEditingInfo, editDate, editStartTime, editPartySize, db.tables, db.areas, db.reservations]);

  if (!reservation || !evaluation) return null;

  const preferredArea = db.areas.find((a) => a.id === reservation.preferredAreaId);
  const sourceLabel =
    BOOKING_SOURCES.find((s) => s.id === reservation.source)?.label || reservation.source;
  const isLate = isReservationLate(reservation, db.policy.lateWarningMinutes);
  const preOrderTotal = (reservation.preOrderItems || []).reduce(
    (sum, i) => sum + i.price * i.quantity,
    0
  );

  const canModifyTables =
    reservation.status === RESERVATION_STATUS.PENDING ||
    reservation.status === RESERVATION_STATUS.CONFIRMED ||
    reservation.status === RESERVATION_STATUS.CHECKED_IN;

  const handleConfirmBooking = () => {
    transitionReservationStatus(
      reservation.id,
      RESERVATION_STATUS.CONFIRMED,
      selectedTableIds,
      `Xác nhận và xếp bàn: ${selectedTableIds
        .map((id) => db.tables.find((t) => t.id === id)?.code || id)
        .join(' + ')}`
    );
  };

  const handleSaveTablesOnly = () => {
    updateReservation(reservation.id, {
      tableIds: selectedTableIds,
      _historyAction: 'Điều chỉnh bàn xếp',
      _historyNote: `Bàn mới: ${selectedTableIds
        .map((id) => db.tables.find((t) => t.id === id)?.code || id)
        .join(' + ')}`,
    });
  };

  const handleSaveInfo = () => {
    const res = updateReservation(reservation.id, {
      date: editDate,
      startTime: editStartTime,
      partySize: Number(editPartySize),
      adults: Math.max(1, Number(editPartySize) - (reservation.children || 0)),
      tableIds: selectedTableIds,
      _historyAction: 'Điều chỉnh thông tin đặt chỗ',
      _historyNote: `Cập nhật: ${editStartTime} ngày ${formatDateVN(editDate)}, ${editPartySize} khách`,
    });
    if (res.ok) setIsEditingInfo(false);
  };

  const handleSaveNote = () => {
    updateReservation(reservation.id, {
      internalNote,
      _historyAction: 'Cập nhật ghi chú nội bộ',
      _historyNote: internalNote,
    });
  };

  const handleCancel = async () => {
    const ok = await askConfirm({
      title: `Hủy đặt bàn ${reservation.bookingCode}?`,
      message:
        'Sau khi hủy, các bàn đã xếp sẽ tự động được giải phóng cho lượt đặt khác (BR12).',
      confirmText: 'Xác nhận hủy bàn',
      variant: 'danger',
    });
    if (!ok) return;
    transitionReservationStatus(
      reservation.id,
      RESERVATION_STATUS.CANCELLED,
      [],
      'Nhân viên hủy đặt bàn và giải phóng bàn'
    );
  };

  const handleNoShow = async () => {
    const ok = await askConfirm({
      title: `Ghi nhận khách không đến (${reservation.bookingCode})?`,
      message: 'Đơn sẽ chuyển sang trạng thái Không đến và giải phóng bàn.',
      confirmText: 'Ghi nhận Không đến',
      variant: 'danger',
    });
    if (!ok) return;
    transitionReservationStatus(
      reservation.id,
      RESERVATION_STATUS.NO_SHOW,
      [],
      'Khách quá giờ hẹn không đến'
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/45" onClick={onClose}>
      <div
        className="w-full max-w-2xl bg-[#FFFDF7] h-full shadow-2xl flex flex-col border-l border-[#D8CBB8]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 bg-[#29231D] text-[#FFFDF7] flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="font-serif text-xl font-bold">{reservation.bookingCode}</h2>
              <StatusBadge status={reservation.status} size="xs" />
            </div>
            <p className="text-xs text-[#D8B76E] mt-0.5">
              Nguồn: {sourceLabel} · Phụ trách: {reservation.assignedStaffName || 'Chưa phân công'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-white/75 hover:text-white"
            aria-label="Đóng chi tiết"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* BR13 Late Warning */}
          {isLate && (
            <div className="p-3.5 bg-amber-50 border border-amber-400 text-amber-950 text-xs flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Cảnh báo khách đến trễ quá {db.policy.lateWarningMinutes} phút (BR13)</p>
                <p className="mt-0.5">
                  Vui lòng gọi khách xác nhận trước khi quyết định giữ bàn hay đánh dấu Không đến.
                </p>
              </div>
            </div>
          )}

          {/* Customer & Booking Core Info */}
          <div className="bg-[#F8F3E8] border border-[#EAE0CE] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-serif font-bold text-base text-[#29231D]">Thông tin đặt bàn</h3>
              {canModifyTables && (
                <button
                  onClick={() => setIsEditingInfo((v) => !v)}
                  className="text-xs font-semibold text-[#A4412A] hover:underline"
                >
                  {isEditingInfo ? 'Hủy sửa' : 'Điều chỉnh giờ / số khách'}
                </button>
              )}
            </div>

            {!isEditingInfo ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#A4412A]" />
                  <span>
                    <strong>{reservation.customerName}</strong> ({reservation.partySize} khách)
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-[#A4412A]" />
                  <span>{reservation.customerPhone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#A4412A]" />
                  <span>{formatDateVN(reservation.date)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#A4412A]" />
                  <span className="font-semibold text-[#A4412A]">
                    {reservation.startTime} – {reservation.endTime} ({reservation.durationMinutes}p)
                  </span>
                </div>
                <div className="flex items-center gap-2 sm:col-span-2">
                  <MapPin className="w-4 h-4 text-[#A4412A]" />
                  <span>
                    Khu vực mong muốn:{' '}
                    <strong>{preferredArea ? preferredArea.name : 'Không yêu cầu cụ thể'}</strong>
                  </span>
                </div>
              </div>
            ) : (
              <div className="space-y-3 pt-1">
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold mb-1">Ngày</label>
                    <input
                      type="date"
                      value={editDate}
                      onChange={(e) => setEditDate(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-white border border-[#D8CBB8] text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold mb-1">Giờ đến</label>
                    <input
                      type="time"
                      value={editStartTime}
                      onChange={(e) => setEditStartTime(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-white border border-[#D8CBB8] text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold mb-1">Số khách</label>
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={editPartySize}
                      onChange={(e) => setEditPartySize(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 bg-white border border-[#D8CBB8] text-xs"
                    />
                  </div>
                </div>
                <p className="text-[11px] text-[#493428]/75">
                  * Hệ thống tự động kiểm tra lại sức chứa & trùng lịch của bàn bên dưới (BR11).
                </p>
                <button
                  onClick={handleSaveInfo}
                  className="px-3.5 py-1.5 bg-[#354D37] text-white text-xs font-semibold"
                >
                  Lưu thay đổi thông tin
                </button>
              </div>
            )}

            {(reservation.occasion || reservation.specialRequests?.length > 0 || reservation.customerNote) && (
              <div className="pt-2.5 border-t border-[#E2D6C3] text-xs space-y-1 text-[#493428]">
                <p>
                  <strong>Dịp:</strong> {reservation.occasion}
                </p>
                {reservation.specialRequests?.length > 0 && (
                  <p>
                    <strong>Yêu cầu đặc biệt:</strong> {reservation.specialRequests.join(', ')}
                  </p>
                )}
                {reservation.customerNote && (
                  <p>
                    <strong>Ghi chú khách:</strong> {reservation.customerNote}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* SMART TABLE SUGGESTION ENGINE */}
          {canModifyTables && (
            <div className="border border-[#D8CBB8] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="font-serif font-bold text-base text-[#29231D]">
                    Gợi ý & Xếp bàn phù hợp ({isEditingInfo ? editPartySize : reservation.partySize} khách)
                  </h3>
                  <p className="text-[11px] text-[#493428]/75">
                    Tự động lọc trùng lịch (BR10), kiểm tra sức chứa (BR09) và bàn khóa (BR16).
                  </p>
                </div>
                {reservation.status !== RESERVATION_STATUS.PENDING && (
                  <button
                    onClick={handleSaveTablesOnly}
                    disabled={selectedTableIds.length === 0}
                    className="px-3 py-1.5 bg-[#493428] hover:bg-[#29231D] disabled:opacity-40 text-white text-xs font-semibold"
                  >
                    Cập nhật bàn
                  </button>
                )}
              </div>

              {/* Single table recommendations */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-60 overflow-y-auto pr-1">
                {evaluation.singleTables.map((item) => {
                  const isSelected =
                    selectedTableIds.length === 1 && selectedTableIds[0] === item.table.id;
                  return (
                    <button
                      key={item.table.id}
                      type="button"
                      disabled={!item.eligible}
                      onClick={() => setSelectedTableIds([item.table.id])}
                      className={`text-left p-2.5 border text-xs transition ${
                        !item.eligible
                          ? 'bg-stone-100 border-stone-200 text-stone-400 cursor-not-allowed'
                          : isSelected
                          ? 'bg-[#A4412A] text-white border-[#A4412A]'
                          : 'bg-[#FFFDF7] border-[#D8CBB8] hover:border-[#A4412A] text-[#29231D]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-bold">
                          {item.table.code} · {item.table.capacity} chỗ
                        </span>
                        <span
                          className={`px-1.5 py-0.5 text-[10px] font-semibold ${
                            !item.eligible
                              ? 'bg-stone-200 text-stone-500'
                              : isSelected
                              ? 'bg-white/20 text-white'
                              : item.badge === 'Phù hợp nhất'
                              ? 'bg-[#354D37] text-white'
                              : 'bg-[#F8F3E8] text-[#493428]'
                          }`}
                        >
                          {item.badge}
                        </span>
                      </div>
                      <p
                        className={`text-[11px] mt-1 truncate ${
                          isSelected ? 'text-white/90' : 'opacity-75'
                        }`}
                      >
                        {item.reason}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Combinable Table Options (BR15) */}
              {evaluation.combinableOptions.length > 0 && (
                <div className="pt-3 border-t border-[#EAE0CE]">
                  <p className="text-xs font-semibold text-[#493428] flex items-center gap-1.5 mb-2">
                    <Layers className="w-3.5 h-3.5 text-[#A4412A]" />
                    Gợi ý ghép bàn cùng khu vực (BR15):
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {evaluation.combinableOptions.map((opt) => {
                      const active =
                        selectedTableIds.length === 2 &&
                        opt.tableIds.every((id) => selectedTableIds.includes(id));
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setSelectedTableIds(opt.tableIds)}
                          className={`px-3 py-1.5 border text-xs font-semibold transition ${
                            active
                              ? 'bg-[#354D37] text-white border-[#354D37]'
                              : 'bg-[#F8F3E8] border-[#D8CBB8] text-[#29231D] hover:border-[#354D37]'
                          }`}
                        >
                          {opt.codes} ({opt.totalCapacity} chỗ · {opt.area?.shortName})
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Pre-order Tray */}
          {reservation.preOrderItems?.length > 0 && (
            <div className="border border-[#D8CBB8] p-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-serif font-bold text-base text-[#29231D] flex items-center gap-1.5">
                  <UtensilsCrossed className="w-4 h-4 text-[#A4412A]" />
                  Mâm món dự kiến ({reservation.preOrderItems.length} món)
                </h3>
                <span className="text-sm font-bold text-[#A4412A]">
                  {formatVND(preOrderTotal)}
                </span>
              </div>
              <ul className="divide-y divide-[#EAE0CE] text-xs">
                {reservation.preOrderItems.map((i) => (
                  <li key={i.menuItemId} className="py-1.5 flex justify-between">
                    <span>
                      {i.name} × <strong>{i.quantity}</strong>
                    </span>
                    <span>{formatVND(i.price * i.quantity)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Internal Staff Note */}
          <div className="border border-[#D8CBB8] p-4 space-y-2">
            <label className="block font-serif font-bold text-sm text-[#29231D]">
              Ghi chú nội bộ của nhân viên
            </label>
            <textarea
              rows={2}
              value={internalNote}
              onChange={(e) => setInternalNote(e.target.value)}
              placeholder="Ghi chú cho bếp hoặc ca tiếp theo..."
              className="w-full px-3 py-2 bg-[#F8F3E8] border border-[#D8CBB8] text-xs focus:outline-none focus:border-[#A4412A]"
            />
            <button
              type="button"
              onClick={handleSaveNote}
              className="px-3 py-1.5 bg-[#F8F3E8] hover:bg-[#EAE0CE] border border-[#D8CBB8] text-xs font-semibold inline-flex items-center gap-1"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Lưu ghi chú</span>
            </button>
          </div>

          {/* Audit History (BR17) */}
          <div className="border border-[#D8CBB8] p-4">
            <h3 className="font-serif font-bold text-sm text-[#29231D] flex items-center gap-1.5 mb-3">
              <History className="w-4 h-4 text-[#A4412A]" />
              Lịch sử cập nhật (BR17)
            </h3>
            <ol className="space-y-2.5 border-l-2 border-[#EAE0CE] pl-3.5 text-xs">
              {reservation.history.map((h) => (
                <li key={h.id} className="relative">
                  <span className="w-2 h-2 rounded-full bg-[#A4412A] absolute -left-[19px] top-1" />
                  <p className="font-semibold text-[#29231D]">{h.action}</p>
                  <p className="text-[11px] text-[#493428]/70">
                    {formatDateTimeVN(h.timestamp)} · {h.actor}
                  </p>
                  {h.note && <p className="text-[#493428] mt-0.5">{h.note}</p>}
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Action Footer following strict state machine */}
        <div className="px-6 py-4 bg-[#F8F3E8] border-t border-[#D8CBB8] flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            {reservation.status === RESERVATION_STATUS.PENDING && (
              <button
                onClick={handleConfirmBooking}
                className="px-4 py-2 bg-[#354D37] hover:bg-[#243B26] text-white text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 transition"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Xếp bàn & Xác nhận</span>
              </button>
            )}

            {reservation.status === RESERVATION_STATUS.CONFIRMED && (
              <button
                onClick={() =>
                  transitionReservationStatus(
                    reservation.id,
                    RESERVATION_STATUS.CHECKED_IN,
                    reservation.tableIds,
                    'Khách đã đến nhận bàn'
                  )
                }
                className="px-4 py-2 bg-[#A4412A] hover:bg-[#86321E] text-white text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 transition"
              >
                <UserCheck className="w-4 h-4" />
                <span>Check-in khách</span>
              </button>
            )}

            {reservation.status === RESERVATION_STATUS.CHECKED_IN && (
              <button
                onClick={() =>
                  transitionReservationStatus(
                    reservation.id,
                    RESERVATION_STATUS.COMPLETED,
                    reservation.tableIds,
                    'Khách hoàn tất dùng bữa, giải phóng bàn'
                  )
                }
                className="px-4 py-2 bg-[#354D37] hover:bg-[#243B26] text-white text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 transition"
              >
                <Flag className="w-4 h-4" />
                <span>Hoàn tất phục vụ</span>
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {reservation.status === RESERVATION_STATUS.CONFIRMED && (
              <button
                onClick={handleNoShow}
                className="px-3 py-2 border border-rose-500 text-rose-700 hover:bg-rose-50 text-xs font-semibold"
              >
                Không đến
              </button>
            )}
            {(reservation.status === RESERVATION_STATUS.PENDING ||
              reservation.status === RESERVATION_STATUS.CONFIRMED) && (
              <button
                onClick={handleCancel}
                className="px-3 py-2 border border-[#A4412A] text-[#A4412A] hover:bg-[#A4412A] hover:text-white text-xs font-semibold inline-flex items-center gap-1 transition"
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>Hủy đặt bàn</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
