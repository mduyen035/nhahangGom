import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Clock,
  Users,
  CheckCircle2,
  AlertTriangle,
  UtensilsCrossed,
  Plus,
  Minus,
  Trash2,
  ChevronDown,
  ChevronUp,
  Search,
  X,
  Edit3,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { RESERVATION_STATUS } from '../../data/constants';
import { StatusBadge } from '../../components/common/StatusBadge';
import { evaluateTablesForBooking } from '../../services/businessRules';
import {
  addMinutesToTime,
  formatDateVN,
  formatVND,
  generateTimeSlots,
  getRelativeDateISO,
  isPastDateTime,
} from '../../utils/dateUtils';

export function BookingPage() {
  const {
    db,
    preOrderDraft,
    addPreOrderDish,
    updatePreOrderQty,
    removePreOrderDish,
    clearPreOrderDraft,
    createReservation,
    updateReservation,
    cancelReservation,
    notify,
  } = useApp();

  const [date, setDate] = useState(getRelativeDateISO(1));
  const [startTime, setStartTime] = useState('18:00');
  const [partySize, setPartySize] = useState(4);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [note, setNote] = useState('');

  // Tích hợp chọn món đính kèm (tùy chọn)
  const [attachDishes, setAttachDishes] = useState(preOrderDraft.length > 0);
  const [menuPickerCat, setMenuPickerCat] = useState('all');
  const [created, setCreated] = useState(null);

  // Pop-up tra cứu bàn đã đặt + sửa thông tin + hủy bàn (nhập ghi chú)
  const [lookupOpen, setLookupOpen] = useState(false);
  const [lookupName, setLookupName] = useState('');
  const [lookupPhone, setLookupPhone] = useState('');
  const [lookupSearched, setLookupSearched] = useState(false);
  const [editingRes, setEditingRes] = useState(null);
  const [cancellingResId, setCancellingResId] = useState(null);
  const [cancelNote, setCancelNote] = useState('');

  const lookupResults = useMemo(() => {
    if (!lookupSearched) return [];
    const nameQ = lookupName.trim().toLowerCase();
    const phoneQ = lookupPhone.replace(/\s+/g, '');
    return db.reservations.filter((r) => {
      const matchPhone = r.customerPhone.replace(/\s+/g, '') === phoneQ;
      const matchName = !nameQ || r.customerName.toLowerCase().includes(nameQ);
      return matchPhone && matchName;
    });
  }, [db.reservations, lookupSearched, lookupName, lookupPhone]);

  const handleLookupSubmit = (e) => {
    e.preventDefault();
    if (!lookupName.trim() || !lookupPhone.trim()) {
      notify('Vui lòng nhập Tên khách hàng và Số điện thoại để tra cứu.', 'error');
      return;
    }
    setLookupSearched(true);
    setEditingRes(null);
    setCancellingResId(null);
  };

  const handleSaveEditReservation = (e) => {
    e.preventDefault();
    if (!editingRes) return;
    if (isPastDateTime(editingRes.date, editingRes.startTime)) {
      notify('Không thể chọn thời gian trong quá khứ.', 'error');
      return;
    }
    const res = updateReservation(editingRes.id, {
      customerName: editingRes.customerName,
      customerPhone: editingRes.customerPhone,
      date: editingRes.date,
      startTime: editingRes.startTime,
      partySize: Number(editingRes.partySize),
      note: editingRes.note,
      preOrderItems: editingRes.preOrderItems || [],
    });
    if (res.ok) {
      setLookupName(editingRes.customerName);
      setLookupPhone(editingRes.customerPhone);
      setEditingRes(null);
    }
  };

  const handleConfirmCustomerCancel = (resId) => {
    cancelReservation(resId, cancelNote.trim() || 'Khách hàng chủ động hủy bàn');
    setCancellingResId(null);
    setCancelNote('');
  };

  const timeSlots = generateTimeSlots(
    db.policy.openTime,
    db.policy.closeTime,
    db.policy.defaultDurationMinutes,
    db.policy.slotIntervalMinutes
  );

  const availableTablesCount = useMemo(() => {
    const evaluated = evaluateTablesForBooking({
      date,
      startTime,
      durationMinutes: db.policy.defaultDurationMinutes,
      partySize: Number(partySize),
      tables: db.tables,
      areas: db.areas,
      reservations: db.reservations,
    });
    return evaluated.filter((x) => x.eligible).length;
  }, [date, startTime, partySize, db.policy, db.tables, db.areas, db.reservations]);

  const pickerDishes = useMemo(() => {
    return db.menuItems.filter(
      (m) => m.isAvailable && (menuPickerCat === 'all' || m.categoryId === menuPickerCat)
    );
  }, [db.menuItems, menuPickerCat]);

  const preOrderTotal = preOrderDraft.reduce((s, i) => s + i.price * i.quantity, 0);
  const pastTime = isPastDateTime(date, startTime);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (pastTime) {
      notify('Không thể đặt bàn cho thời gian trong quá khứ.', 'error');
      return;
    }
    if (Number(partySize) < 1) {
      notify('Số lượng khách phải từ 1 trở lên.', 'error');
      return;
    }
    if (!customerName.trim() || !/^0\d{8,10}$/.test(customerPhone.replace(/\s+/g, ''))) {
      notify('Vui lòng nhập đầy đủ họ tên và số điện thoại hợp lệ (bắt đầu bằng 0).', 'error');
      return;
    }
    if (availableTablesCount === 0) {
      notify('Khung giờ này hiện hết bàn đủ chỗ. Vui lòng chọn giờ khác.', 'error');
      return;
    }

    const res = createReservation({
      date,
      startTime,
      partySize: Number(partySize),
      customerName,
      customerPhone,
      note,
      preOrderItems: attachDishes ? preOrderDraft : [],
    });

    if (res.ok) {
      setCreated(res.reservation);
      if (attachDishes && preOrderDraft.length > 0) {
        clearPreOrderDraft();
      }
      notify(`Đã gửi yêu cầu đặt bàn ${res.reservation.bookingCode}!`, 'success');
    }
  };

  if (created) {
    const itemsTotal = (created.preOrderItems || []).reduce((s, i) => s + i.price * i.quantity, 0);
    return (
      <section className="max-w-xl mx-auto px-4 pt-32 pb-16">
        <div className="bg-[#FFFDF7] border border-[#D8CBB8] p-8 text-center space-y-5 shadow-md">
          <div className="w-14 h-14 bg-[#354D37] text-white rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-widest text-[#A4412A] font-semibold">
              Trạng thái: Chờ nhân viên xếp bàn & xác nhận
            </p>
            <h1 className="font-serif text-3xl font-bold text-[#29231D] mt-1">
              Đặt bàn thành công!
            </h1>
            <p className="font-serif text-2xl font-bold text-[#A4412A] mt-3">
              {created.bookingCode}
            </p>
          </div>

          <div className="bg-[#F8F3E8] border border-[#EAE0CE] p-4 text-left text-sm space-y-1.5">
            <p><strong>Khách hàng:</strong> {created.customerName} — {created.customerPhone}</p>
            <p><strong>Thời gian:</strong> {created.startTime} – {created.endTime}, ngày {formatDateVN(created.date)}</p>
            <p><strong>Số khách:</strong> {created.partySize} người</p>
            {created.note && <p><strong>Ghi chú:</strong> {created.note}</p>}
          </div>

          {created.preOrderItems?.length > 0 && (
            <div className="bg-[#FFFDF7] border border-[#D8CBB8] p-4 text-left text-xs space-y-2">
              <p className="font-bold text-[#29231D]">
                Món ăn đính kèm ({created.preOrderItems.length} món — nhà hàng chuẩn bị khi xác nhận bàn):
              </p>
              <ul className="divide-y divide-[#EAE0CE]">
                {created.preOrderItems.map((i) => (
                  <li key={i.menuItemId} className="py-1 flex justify-between">
                    <span>{i.name} × <strong>{i.quantity}</strong></span>
                    <span className="font-semibold text-[#A4412A]">{formatVND(i.price * i.quantity)}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-1.5 border-t border-[#EAE0CE] flex justify-between font-bold text-sm">
                <span>Tổng món dự kiến:</span>
                <span className="text-[#A4412A]">{formatVND(itemsTotal)}</span>
              </div>
            </div>
          )}

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              onClick={() => {
                setCreated(null);
                setCustomerName('');
                setCustomerPhone('');
                setNote('');
                setAttachDishes(false);
              }}
              className="px-5 py-2.5 bg-[#A4412A] hover:bg-[#86321E] text-white text-xs font-semibold uppercase tracking-wider"
            >
              Đặt thêm bàn khác
            </button>
            <Link
              to="/thuc-don"
              className="px-5 py-2.5 border border-[#493428] text-[#493428] hover:bg-[#F8F3E8] text-xs font-semibold uppercase tracking-wider"
            >
              Quay lại Thực đơn
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="pt-20 bg-[#F7F3EA]">
      <section className="gom-lattice-bg text-[#FFFDF7] py-12 border-b border-[#D8B76E]/30">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row sm:items-end justify-between gap-5">
          <div>
            <p className="text-xs uppercase tracking-[0.26em] text-[#D8B76E] font-semibold">
              Đặt bàn tại GÔM · 25 Lê Hồng Phong
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold mt-2">
              Giữ một chỗ ngồi thật vui,{' '}
              <span className="italic font-normal text-[#D8B76E]">mình gặp nhau hè!</span>
            </h1>
            <p className="text-sm text-[#F7F3EA]/80 mt-2">
              Nhập thông tin giữ chỗ và tùy chọn đính kèm món ăn nếu bạn muốn bếp chuẩn bị trước.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setLookupOpen(true);
              setLookupSearched(false);
            }}
            className="shrink-0 px-5 py-2.5 rounded-full border border-[#D8B76E] bg-[#1B0D0E]/50 hover:bg-[#D8B76E] hover:text-[#1B0D0E] text-[#D8B76E] text-xs font-bold uppercase tracking-[0.14em] inline-flex items-center gap-2 transition"
          >
            <Search className="w-4 h-4" />
            <span>Tra cứu bàn đã đặt</span>
          </button>
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-10">

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Core Booking Card */}
        <div className="bg-[#FFFDF7] border border-[#D8CBB8] p-6 sm:p-8 space-y-5 shadow-sm">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#493428] mb-1.5">
                <Calendar className="w-3.5 h-3.5 inline mr-1 text-[#A4412A]" />
                Ngày đến *
              </label>
              <input
                type="date"
                min={getRelativeDateISO(0)}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="w-full px-3 py-2.5 bg-[#F8F3E8] border border-[#D8CBB8] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#493428] mb-1.5">
                <Clock className="w-3.5 h-3.5 inline mr-1 text-[#A4412A]" />
                Giờ đến *
              </label>
              <select
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full px-3 py-2.5 bg-[#F8F3E8] border border-[#D8CBB8] text-sm"
              >
                {timeSlots.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot} (đến {addMinutesToTime(slot, db.policy.defaultDurationMinutes)})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#493428] mb-1.5">
                <Users className="w-3.5 h-3.5 inline mr-1 text-[#A4412A]" />
                Số khách *
              </label>
              <input
                type="number"
                min={1}
                max={10}
                value={partySize}
                onChange={(e) => setPartySize(Number(e.target.value))}
                required
                className="w-full px-3 py-2.5 bg-[#F8F3E8] border border-[#D8CBB8] text-sm"
              />
            </div>
          </div>

          {pastTime ? (
            <div className="p-3 bg-rose-50 border border-rose-300 text-rose-900 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>Khung giờ này đã qua. Vui lòng chọn khung giờ khác.</span>
            </div>
          ) : availableTablesCount === 0 ? (
            <div className="p-3 bg-rose-50 border border-rose-300 text-rose-900 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>
                Khung giờ {startTime} ngày {formatDateVN(date)} hiện hết bàn đủ chỗ cho {partySize}{' '}
                khách. Vui lòng chọn giờ khác.
              </span>
            </div>
          ) : (
            <div className="p-3 bg-[#354D37]/10 border border-[#354D37]/30 text-[#243B26] text-xs">
              Còn <strong>{availableTablesCount} bàn</strong> đủ chỗ và trống lịch cho khung giờ{' '}
              <strong>{startTime}</strong> ngày <strong>{formatDateVN(date)}</strong>.
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#493428] mb-1.5">
                Họ và tên *
              </label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Ví dụ: Nguyễn Minh Khôi"
                className="w-full px-3.5 py-2.5 bg-[#F8F3E8] border border-[#D8CBB8] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#493428] mb-1.5">
                Số điện thoại *
              </label>
              <input
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="Ví dụ: 0905123456"
                className="w-full px-3.5 py-2.5 bg-[#F8F3E8] border border-[#D8CBB8] text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#493428] mb-1.5">
              Ghi chú
            </label>
            <textarea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Ví dụ: Cần ghế trẻ em, muốn ngồi sân vườn hoặc ít cay..."
              className="w-full px-3.5 py-2.5 bg-[#F8F3E8] border border-[#D8CBB8] text-sm"
            />
          </div>
        </div>

        {/* Integrated Optional Dish Selection Card */}
        <div className="bg-[#FFFDF7] border border-[#D8CBB8] shadow-sm">
          <button
            type="button"
            onClick={() => setAttachDishes((v) => !v)}
            className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-[#F8F3E8]/60 transition"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-[#F8F3E8] border border-[#D8CBB8] flex items-center justify-center text-[#A4412A] shrink-0">
                <UtensilsCrossed className="w-4 h-4" />
              </div>
              <div>
                <p className="font-serif text-lg font-bold text-[#29231D]">
                  Chọn món ăn đính kèm{' '}
                  <span className="font-sans text-xs font-normal text-[#493428]/70">
                    (Không bắt buộc)
                  </span>
                </p>
                <p className="text-xs text-[#493428]/75">
                  {attachDishes && preOrderDraft.length > 0
                    ? `Đang đính kèm ${preOrderDraft.reduce((s, i) => s + i.quantity, 0)} phần món (${formatVND(preOrderTotal)})`
                    : 'Bấm để chọn trước món ăn cho nhà hàng chuẩn bị — bỏ qua nếu muốn đến nơi mới gọi món.'}
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#A4412A] shrink-0">
              {attachDishes ? (
                <>
                  <span>Thu gọn</span>
                  <ChevronUp className="w-4 h-4" />
                </>
              ) : (
                <>
                  <span>Chọn món</span>
                  <ChevronDown className="w-4 h-4" />
                </>
              )}
            </span>
          </button>

          {attachDishes && (
            <div className="px-6 pb-6 pt-2 border-t border-[#EAE0CE] space-y-4">
              {/* Selected Summary */}
              {preOrderDraft.length > 0 && (
                <div className="p-4 bg-[#F8F3E8] border border-[#D8CBB8] space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-[#29231D]">
                    <span>Món đã chọn đính kèm ({preOrderDraft.length} món)</span>
                    <span className="text-[#A4412A]">Tạm tính: {formatVND(preOrderTotal)}</span>
                  </div>
                  <ul className="divide-y divide-[#EAE0CE]">
                    {preOrderDraft.map((item) => (
                      <li key={item.menuItemId} className="py-1.5 flex items-center justify-between text-xs gap-2">
                        <span className="font-medium">{item.name}</span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="text-[#A4412A] font-semibold">
                            {formatVND(item.price * item.quantity)}
                          </span>
                          <button
                            type="button"
                            onClick={() => updatePreOrderQty(item.menuItemId, -1)}
                            className="w-5 h-5 border border-[#D8CBB8] bg-white flex items-center justify-center"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-4 text-center font-bold">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updatePreOrderQty(item.menuItemId, 1)}
                            className="w-5 h-5 border border-[#D8CBB8] bg-white flex items-center justify-center"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removePreOrderDish(item.menuItemId)}
                            className="text-[#493428]/50 hover:text-[#A4412A]"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Category Filter */}
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setMenuPickerCat('all')}
                  className={`px-3 py-1 text-xs font-semibold border ${
                    menuPickerCat === 'all'
                      ? 'bg-[#493428] text-white border-[#493428]'
                      : 'bg-[#F8F3E8] text-[#493428] border-[#D8CBB8]'
                  }`}
                >
                  Tất cả
                </button>
                {db.menuCategories.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setMenuPickerCat(c.id)}
                    className={`px-3 py-1 text-xs font-semibold border ${
                      menuPickerCat === c.id
                        ? 'bg-[#493428] text-white border-[#493428]'
                        : 'bg-[#F8F3E8] text-[#493428] border-[#D8CBB8]'
                    }`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>

              {/* Compact Dish Picker Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-72 overflow-y-auto pr-1">
                {pickerDishes.map((dish) => {
                  const qty = preOrderDraft.find((i) => i.menuItemId === dish.id)?.quantity || 0;
                  return (
                    <div
                      key={dish.id}
                      className="p-2.5 border border-[#EAE0CE] bg-[#FFFDF7] flex items-center justify-between gap-2.5"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={dish.image}
                          alt={dish.name}
                          className="w-12 h-12 object-cover border border-[#EAE0CE] shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#29231D] truncate">{dish.name}</p>
                          <p className="text-xs font-semibold text-[#A4412A]">{formatVND(dish.price)}</p>
                        </div>
                      </div>
                      {qty === 0 ? (
                        <button
                          type="button"
                          onClick={() => addPreOrderDish(dish)}
                          className="shrink-0 px-2.5 py-1.5 bg-[#F8F3E8] hover:bg-[#A4412A] hover:text-white border border-[#D8CBB8] text-xs font-semibold transition"
                        >
                          + Chọn
                        </button>
                      ) : (
                        <div className="inline-flex items-center border border-[#A4412A] bg-[#F8F3E8] shrink-0">
                          <button
                            type="button"
                            onClick={() => updatePreOrderQty(dish.id, -1)}
                            className="px-2 py-1 text-[#A4412A]"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2 text-xs font-bold">{qty}</span>
                          <button
                            type="button"
                            onClick={() => updatePreOrderQty(dish.id, 1)}
                            className="px-2 py-1 text-[#A4412A]"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={pastTime || availableTablesCount === 0}
          className="w-full py-3.5 rounded-full bg-[#5D161A] hover:bg-[#471013] disabled:opacity-50 text-[#FFFDF7] text-sm font-bold uppercase tracking-[0.16em] transition shadow-md"
        >
          {attachDishes && preOrderDraft.length > 0
            ? `Gửi yêu cầu đặt bàn (kèm ${preOrderDraft.reduce((s, i) => s + i.quantity, 0)} phần món)`
            : 'Gửi yêu cầu đặt bàn'}
        </button>
      </form>
      </section>

      {/* Pop-up Tra cứu bàn đã đặt */}
      {lookupOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4"
          onClick={() => setLookupOpen(false)}
        >
          <div
            className="bg-[#FFFDF7] border border-[#D8CBB8] max-w-lg w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 bg-[#5D161A] text-[#FFFDF7] flex items-center justify-between">
              <div>
                <h2 className="font-serif text-xl font-bold">Tra cứu bàn đã đặt</h2>
                <p className="text-xs text-[#D8B76E]">
                  Nhập tên khách hàng và số điện thoại đã đăng ký
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLookupOpen(false)}
                className="text-white/75 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5">
              <form onSubmit={handleLookupSubmit} className="space-y-3.5 text-sm">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#493428] mb-1">
                    Tên khách hàng *
                  </label>
                  <input
                    type="text"
                    required
                    value={lookupName}
                    onChange={(e) => setLookupName(e.target.value)}
                    placeholder="Ví dụ: Nguyễn Văn Hùng"
                    className="w-full px-3.5 py-2.5 bg-[#F7F3EA] border border-[#D8CBB8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#493428] mb-1">
                    Số điện thoại *
                  </label>
                  <input
                    type="tel"
                    required
                    value={lookupPhone}
                    onChange={(e) => setLookupPhone(e.target.value)}
                    placeholder="Ví dụ: 0905201001"
                    className="w-full px-3.5 py-2.5 bg-[#F7F3EA] border border-[#D8CBB8]"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 bg-[#5D161A] hover:bg-[#471013] text-white text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 transition"
                >
                  <Search className="w-4 h-4" />
                  <span>Tra cứu ngay</span>
                </button>
              </form>

              {lookupSearched && (
                <div className="pt-3 border-t border-[#EAE0CE] space-y-3">
                  {lookupResults.length === 0 ? (
                    <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 p-3 text-center">
                      Không tìm thấy lượt đặt bàn nào khớp với tên và số điện thoại này.
                    </p>
                  ) : (
                    lookupResults.map((res) => {
                      const tableObj = res.tableId
                        ? db.tables.find((t) => t.id === res.tableId)
                        : null;
                      const areaObj = tableObj
                        ? db.areas.find((a) => a.id === tableObj.areaId)
                        : null;
                      const canEditOrCancel = res.status !== RESERVATION_STATUS.CANCELLED;
                      const isEditing = editingRes?.id === res.id;
                      const isCancelling = cancellingResId === res.id;

                      return (
                        <div
                          key={res.id}
                          className="p-4 bg-[#F7F3EA] border border-[#D8CBB8] space-y-2 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-serif text-base font-bold text-[#5D161A]">
                              {res.bookingCode}
                            </span>
                            <StatusBadge status={res.status} size="xs" />
                          </div>

                          {!isEditing ? (
                            <>
                              <p>
                                <strong>Khách hàng:</strong> {res.customerName} ({res.customerPhone})
                              </p>
                              <p>
                                <strong>Thời gian:</strong> {res.startTime} – {res.endTime}, ngày{' '}
                                {formatDateVN(res.date)}
                              </p>
                              <p>
                                <strong>Số lượng:</strong> {res.partySize} khách
                                {tableObj
                                  ? ` · Bàn ${tableObj.code} (${areaObj?.name || ''})`
                                  : ''}
                              </p>
                              {res.note && (
                                <p>
                                  <strong>Ghi chú:</strong> {res.note}
                                </p>
                              )}
                              {res.preOrderItems?.length > 0 && (
                                <div className="p-2.5 bg-white border border-[#EAE0CE] space-y-1">
                                  <p className="font-bold text-[#354D37]">
                                    Món đặt trước ({res.preOrderItems.length} món):
                                  </p>
                                  {res.preOrderItems.map((it) => (
                                    <div key={it.menuItemId} className="flex justify-between">
                                      <span>
                                        {it.name} × <strong>{it.quantity}</strong>
                                      </span>
                                      <span className="font-semibold text-[#5D161A]">
                                        {formatVND(it.price * it.quantity)}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              )}
                              {res.status === RESERVATION_STATUS.CANCELLED && res.cancelReason && (
                                <p className="text-rose-700">
                                  <strong>Lý do / Ghi chú hủy:</strong> {res.cancelReason}
                                </p>
                              )}

                              {canEditOrCancel && !isCancelling && (
                                <div className="pt-2 flex flex-wrap gap-2">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingRes({
                                        ...res,
                                        preOrderItems: [...(res.preOrderItems || [])],
                                      });
                                      setCancellingResId(null);
                                    }}
                                    className="px-3 py-1.5 bg-[#493428] hover:bg-[#29231D] text-white font-semibold inline-flex items-center gap-1"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                    <span>Sửa thông tin đặt bàn</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setCancellingResId(res.id);
                                      setCancelNote('');
                                    }}
                                    className="px-3 py-1.5 border border-[#5D161A] text-[#5D161A] hover:bg-[#5D161A] hover:text-white font-semibold inline-flex items-center gap-1"
                                  >
                                    <XCircle className="w-3.5 h-3.5" />
                                    <span>Hủy bàn</span>
                                  </button>
                                </div>
                              )}

                              {/* Form Hủy bàn (cho nhập ghi chú) */}
                              {isCancelling && (
                                <div className="mt-2 p-3 bg-white border border-rose-300 space-y-2">
                                  <label className="block font-bold text-rose-800">
                                    Ghi chú hủy bàn (tùy chọn):
                                  </label>
                                  <textarea
                                    rows={2}
                                    value={cancelNote}
                                    onChange={(e) => setCancelNote(e.target.value)}
                                    placeholder="Nhập ghi chú / lý do hủy bàn..."
                                    className="w-full px-2.5 py-1.5 bg-[#F7F3EA] border border-[#D8CBB8]"
                                  />
                                  <div className="flex gap-2">
                                    <button
                                      type="button"
                                      onClick={() => handleConfirmCustomerCancel(res.id)}
                                      className="px-3 py-1.5 bg-[#5D161A] text-white font-bold"
                                    >
                                      Xác nhận hủy bàn
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setCancellingResId(null)}
                                      className="px-3 py-1.5 border border-[#D8CBB8] font-semibold"
                                    >
                                      Đóng
                                    </button>
                                  </div>
                                </div>
                              )}
                            </>
                          ) : (
                            /* Form Sửa thông tin đặt bàn */
                            <form
                              onSubmit={handleSaveEditReservation}
                              className="p-3 bg-white border border-[#D8CBB8] space-y-2.5"
                            >
                              <p className="font-bold text-[#5D161A]">Sửa thông tin đặt bàn</p>
                              <div className="grid grid-cols-2 gap-2">
                                <div>
                                  <label className="block text-[11px] font-semibold mb-0.5">
                                    Họ tên *
                                  </label>
                                  <input
                                    required
                                    value={editingRes.customerName}
                                    onChange={(e) =>
                                      setEditingRes({ ...editingRes, customerName: e.target.value })
                                    }
                                    className="w-full px-2.5 py-1.5 bg-[#F7F3EA] border border-[#D8CBB8]"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[11px] font-semibold mb-0.5">
                                    Số điện thoại *
                                  </label>
                                  <input
                                    required
                                    value={editingRes.customerPhone}
                                    onChange={(e) =>
                                      setEditingRes({ ...editingRes, customerPhone: e.target.value })
                                    }
                                    className="w-full px-2.5 py-1.5 bg-[#F7F3EA] border border-[#D8CBB8]"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[11px] font-semibold mb-0.5">
                                    Ngày đến *
                                  </label>
                                  <input
                                    type="date"
                                    min={getRelativeDateISO(0)}
                                    required
                                    value={editingRes.date}
                                    onChange={(e) =>
                                      setEditingRes({ ...editingRes, date: e.target.value })
                                    }
                                    className="w-full px-2.5 py-1.5 bg-[#F7F3EA] border border-[#D8CBB8]"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[11px] font-semibold mb-0.5">
                                    Giờ đến *
                                  </label>
                                  <select
                                    value={editingRes.startTime}
                                    onChange={(e) =>
                                      setEditingRes({ ...editingRes, startTime: e.target.value })
                                    }
                                    className="w-full px-2.5 py-1.5 bg-[#F7F3EA] border border-[#D8CBB8]"
                                  >
                                    {timeSlots.map((slot) => (
                                      <option key={slot} value={slot}>
                                        {slot}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                              </div>
                              <div className="grid grid-cols-3 gap-2">
                                <div>
                                  <label className="block text-[11px] font-semibold mb-0.5">
                                    Số khách *
                                  </label>
                                  <input
                                    type="number"
                                    min={1}
                                    max={10}
                                    required
                                    value={editingRes.partySize}
                                    onChange={(e) =>
                                      setEditingRes({
                                        ...editingRes,
                                        partySize: Number(e.target.value),
                                      })
                                    }
                                    className="w-full px-2.5 py-1.5 bg-[#F7F3EA] border border-[#D8CBB8]"
                                  />
                                </div>
                                <div className="col-span-2">
                                  <label className="block text-[11px] font-semibold mb-0.5">
                                    Ghi chú
                                  </label>
                                  <input
                                    value={editingRes.note}
                                    onChange={(e) =>
                                      setEditingRes({ ...editingRes, note: e.target.value })
                                    }
                                    className="w-full px-2.5 py-1.5 bg-[#F7F3EA] border border-[#D8CBB8]"
                                  />
                                </div>
                              </div>
                              <div className="flex gap-2 pt-1">
                                <button
                                  type="submit"
                                  className="px-3.5 py-1.5 bg-[#354D37] text-white font-bold"
                                >
                                  Lưu thay đổi
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingRes(null)}
                                  className="px-3 py-1.5 border border-[#D8CBB8] font-semibold"
                                >
                                  Hủy
                                </button>
                              </div>
                            </form>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
