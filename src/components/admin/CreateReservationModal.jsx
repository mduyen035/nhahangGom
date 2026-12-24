import React, { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BOOKING_SOURCES, OCCASIONS } from '../../data/constants';
import { evaluateTablesForReservation } from '../../services/businessRules';
import { generateTimeSlots, getRelativeDateISO } from '../../utils/dateUtils';

export function CreateReservationModal({ initial = {}, onClose, onCreated }) {
  const { db, createReservation, notify } = useApp();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [date, setDate] = useState(initial.date || getRelativeDateISO(0));
  const [startTime, setStartTime] = useState(initial.startTime || '18:00');
  const [adults, setAdults] = useState(initial.adults || 4);
  const [children, setChildren] = useState(0);
  const [preferredAreaId, setPreferredAreaId] = useState(initial.areaId || '');
  const [source, setSource] = useState(initial.source || 'hotline');
  const [occasion, setOccasion] = useState(OCCASIONS[0]);
  const [customerNote, setCustomerNote] = useState('');
  const [selectedTableIds, setSelectedTableIds] = useState(
    initial.tableId ? [initial.tableId] : []
  );
  const [autoConfirm, setAutoConfirm] = useState(Boolean(initial.tableId));

  const partySize = Number(adults) + Number(children);

  const timeSlots = generateTimeSlots(
    db.policy.openTime,
    db.policy.closeTime,
    db.policy.defaultDurationMinutes,
    db.policy.slotIntervalMinutes
  );

  const evaluation = useMemo(
    () =>
      evaluateTablesForReservation({
        date,
        startTime,
        durationMinutes: db.policy.defaultDurationMinutes,
        partySize,
        preferredAreaId: preferredAreaId || null,
        tables: db.tables,
        areas: db.areas,
        reservations: db.reservations,
      }),
    [date, startTime, partySize, preferredAreaId, db.policy, db.tables, db.areas, db.reservations]
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim()) {
      notify('Vui lòng nhập họ tên và số điện thoại khách hàng.', 'error');
      return;
    }
    if (autoConfirm && selectedTableIds.length === 0) {
      notify('Vui lòng chọn ít nhất một bàn phù hợp để xác nhận ngay.', 'error');
      return;
    }
    const res = createReservation({
      customerName: customerName.trim(),
      customerPhone: customerPhone.replace(/\s+/g, ''),
      customerEmail: customerEmail.trim(),
      date,
      startTime,
      durationMinutes: db.policy.defaultDurationMinutes,
      adults: Number(adults),
      children: Number(children),
      partySize,
      preferredAreaId: preferredAreaId || null,
      source,
      occasion,
      customerNote: customerNote.trim(),
      tableIds: autoConfirm ? selectedTableIds : [],
      autoConfirm,
    });

    if (res.ok) {
      notify(`Đã tạo đặt bàn ${res.reservation.bookingCode} (${source}).`, 'success');
      onCreated?.(res.reservation);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div
        className="bg-[#FFFDF7] border border-[#D8CBB8] max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 bg-[#29231D] text-[#FFFDF7] flex items-center justify-between">
          <div>
            <h2 className="font-serif text-xl font-bold">Tạo đặt bàn mới (Đa kênh)</h2>
            <p className="text-xs text-[#D8B76E]">
              Tiếp nhận đặt bàn từ Hotline, Zalo, Facebook hoặc khách đến trực tiếp
            </p>
          </div>
          <button onClick={onClose} className="text-white/70 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 text-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Họ tên khách *</label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Nguyễn Văn A"
                className="w-full px-3 py-2 bg-[#F8F3E8] border border-[#D8CBB8]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Số điện thoại *</label>
              <input
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="0905xxxxxx"
                className="w-full px-3 py-2 bg-[#F8F3E8] border border-[#D8CBB8]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Nguồn đặt bàn</label>
              <select
                value={source}
                onChange={(e) => setSource(e.target.value)}
                className="w-full px-3 py-2 bg-[#F8F3E8] border border-[#D8CBB8]"
              >
                {BOOKING_SOURCES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Dịp đặt bàn</label>
              <select
                value={occasion}
                onChange={(e) => setOccasion(e.target.value)}
                className="w-full px-3 py-2 bg-[#F8F3E8] border border-[#D8CBB8]"
              >
                {OCCASIONS.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Ngày đến</label>
              <input
                type="date"
                min={getRelativeDateISO(0)}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-2.5 py-2 bg-[#F8F3E8] border border-[#D8CBB8] text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Giờ đến</label>
              <select
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full px-2.5 py-2 bg-[#F8F3E8] border border-[#D8CBB8] text-xs"
              >
                {timeSlots.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Người lớn</label>
              <input
                type="number"
                min={1}
                max={20}
                value={adults}
                onChange={(e) => setAdults(Number(e.target.value))}
                className="w-full px-2.5 py-2 bg-[#F8F3E8] border border-[#D8CBB8] text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Trẻ em</label>
              <input
                type="number"
                min={0}
                max={10}
                value={children}
                onChange={(e) => setChildren(Number(e.target.value))}
                className="w-full px-2.5 py-2 bg-[#F8F3E8] border border-[#D8CBB8] text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Khu vực ưu tiên</label>
              <select
                value={preferredAreaId}
                onChange={(e) => setPreferredAreaId(e.target.value)}
                className="w-full px-3 py-2 bg-[#F8F3E8] border border-[#D8CBB8]"
              >
                <option value="">Không yêu cầu cụ thể</option>
                {db.areas
                  .filter((a) => a.isActive)
                  .map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Email (tùy chọn)</label>
              <input
                type="email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                className="w-full px-3 py-2 bg-[#F8F3E8] border border-[#D8CBB8]"
              />
            </div>
          </div>

          {/* Instant Table Assignment */}
          <div className="p-3.5 bg-[#F8F3E8] border border-[#D8CBB8] space-y-2.5">
            <label className="inline-flex items-center gap-2 text-xs font-bold text-[#29231D] cursor-pointer">
              <input
                type="checkbox"
                checked={autoConfirm}
                onChange={(e) => setAutoConfirm(e.target.checked)}
                className="accent-[#A4412A]"
              />
              <span>Xếp bàn & Xác nhận ngay cho khách</span>
            </label>

            {autoConfirm && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-40 overflow-y-auto">
                {evaluation.singleTables.map((item) => {
                  const active = selectedTableIds.includes(item.table.id);
                  return (
                    <button
                      key={item.table.id}
                      type="button"
                      disabled={!item.eligible}
                      onClick={() => setSelectedTableIds([item.table.id])}
                      className={`p-2 border text-left text-xs ${
                        !item.eligible
                          ? 'bg-stone-100 border-stone-200 text-stone-400 cursor-not-allowed'
                          : active
                          ? 'bg-[#354D37] text-white border-[#354D37]'
                          : 'bg-white border-[#D8CBB8] hover:border-[#A4412A]'
                      }`}
                    >
                      <div className="font-bold">
                        {item.table.code} ({item.table.capacity} chỗ)
                      </div>
                      <div className="text-[10px] opacity-80 truncate">{item.badge}</div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Ghi chú</label>
            <textarea
              rows={2}
              value={customerNote}
              onChange={(e) => setCustomerNote(e.target.value)}
              className="w-full px-3 py-2 bg-[#F8F3E8] border border-[#D8CBB8]"
            />
          </div>

          <div className="pt-3 border-t border-[#EAE0CE] flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-[#D8CBB8] text-xs font-semibold"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-[#A4412A] hover:bg-[#86321E] text-white text-xs font-bold uppercase tracking-wider"
            >
              {autoConfirm ? 'Tạo & Xác nhận bàn' : 'Tạo yêu cầu (Chờ xác nhận)'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
