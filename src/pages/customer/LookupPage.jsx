import React, { useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Search,
  CheckCircle2,
  Clock,
  Users,
  MapPin,
  Calendar,
  Edit3,
  XCircle,
  History,
  UtensilsCrossed,
  AlertCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { RESERVATION_STATUS } from '../../data/constants';
import { StatusBadge } from '../../components/common/StatusBadge';
import {
  formatDateTimeVN,
  formatDateVN,
  formatVND,
  generateTimeSlots,
  getRelativeDateISO,
} from '../../utils/dateUtils';

const PROGRESS_STEPS = [
  { key: RESERVATION_STATUS.PENDING, label: 'Đã gửi yêu cầu' },
  { key: RESERVATION_STATUS.CONFIRMED, label: 'Đã xác nhận' },
  { key: RESERVATION_STATUS.CHECKED_IN, label: 'Đã đến nhà hàng' },
  { key: RESERVATION_STATUS.COMPLETED, label: 'Hoàn tất' },
];

export function LookupPage() {
  const { db, submitChangeRequest, notify } = useApp();
  const location = useLocation();

  const [bookingCode, setBookingCode] = useState(location.state?.bookingCode || '');
  const [phone, setPhone] = useState(location.state?.phone || '');
  const [searched, setSearched] = useState(Boolean(location.state?.bookingCode));
  const [foundId, setFoundId] = useState(() => {
    if (!location.state?.bookingCode) return null;
    const m = db.reservations.find(
      (r) =>
        r.bookingCode.toLowerCase() === location.state.bookingCode.trim().toLowerCase() &&
        r.customerPhone.replace(/\s+/g, '') === (location.state.phone || '').replace(/\s+/g, '')
    );
    return m ? m.id : null;
  });

  // Change request form state
  const [mode, setMode] = useState(null); // null | 'modify' | 'cancel'
  const [reqDate, setReqDate] = useState('');
  const [reqTime, setReqTime] = useState('');
  const [reqPartySize, setReqPartySize] = useState(4);
  const [reqReason, setReqReason] = useState('');

  const reservation = useMemo(
    () => db.reservations.find((r) => r.id === foundId) || null,
    [db.reservations, foundId]
  );

  const relatedChangeRequests = useMemo(() => {
    if (!reservation) return [];
    return db.changeRequests.filter((c) => c.reservationId === reservation.id);
  }, [db.changeRequests, reservation]);

  const sampleSuggestions = useMemo(
    () =>
      db.reservations
        .filter(
          (r) =>
            r.status === RESERVATION_STATUS.CONFIRMED || r.status === RESERVATION_STATUS.PENDING
        )
        .slice(0, 3),
    [db.reservations]
  );

  const timeSlots = generateTimeSlots(
    db.policy.openTime,
    db.policy.closeTime,
    db.policy.defaultDurationMinutes,
    db.policy.slotIntervalMinutes
  );

  const handleSearch = (e) => {
    e.preventDefault();
    const code = bookingCode.trim().toUpperCase();
    const cleanPhone = phone.replace(/\s+/g, '');
    const match = db.reservations.find(
      (r) => r.bookingCode.toUpperCase() === code && r.customerPhone.replace(/\s+/g, '') === cleanPhone
    );
    setSearched(true);
    setFoundId(match ? match.id : null);
    setMode(null);
    if (!match) {
      notify('Không tìm thấy đơn đặt bàn khớp với mã và số điện thoại đã nhập.', 'error');
    }
  };

  const openModify = () => {
    if (!reservation) return;
    setReqDate(reservation.date);
    setReqTime(reservation.startTime);
    setReqPartySize(reservation.partySize);
    setReqReason('');
    setMode('modify');
  };

  const openCancel = () => {
    setReqReason('');
    setMode('cancel');
  };

  const handleSendChangeRequest = (e) => {
    e.preventDefault();
    if (!reservation) return;
    const res = submitChangeRequest({
      reservationId: reservation.id,
      type: mode,
      requestedDate: mode === 'modify' ? reqDate : reservation.date,
      requestedStartTime: mode === 'modify' ? reqTime : reservation.startTime,
      requestedPartySize: mode === 'modify' ? Number(reqPartySize) : reservation.partySize,
      reason: reqReason.trim() || (mode === 'cancel' ? 'Khách yêu cầu hủy đặt bàn' : 'Khách yêu cầu điều chỉnh'),
    });
    if (res.ok) {
      setMode(null);
    }
  };

  const getStepIndex = (status) => {
    return PROGRESS_STEPS.findIndex((s) => s.key === status);
  };

  const canRequestChange =
    reservation &&
    (reservation.status === RESERVATION_STATUS.PENDING ||
      reservation.status === RESERVATION_STATUS.CONFIRMED);

  const areaObj = reservation
    ? db.areas.find((a) => a.id === reservation.preferredAreaId)
    : null;
  const assignedTableCodes = reservation
    ? reservation.tableIds.map((tid) => db.tables.find((t) => t.id === tid)?.code || tid)
    : [];

  return (
    <div>
      <section className="bg-[#29231D] text-[#FFFDF7] py-14">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <p className="text-xs uppercase tracking-[0.25em] text-[#D8B76E] font-semibold">
            Tra cứu đặt chỗ trực tuyến
          </p>
          <h1 className="font-serif text-4xl font-bold mt-2">
            Kiểm tra trạng thái & Yêu cầu thay đổi
          </h1>
          <p className="text-sm text-[#F8F3E8]/80 mt-3">
            Nhập mã đặt bàn (ví dụ: GOM-20261224-001) và số điện thoại bạn đã đăng ký.
          </p>

          <form
            onSubmit={handleSearch}
            className="mt-7 bg-[#FFFDF7] text-[#29231D] p-4 sm:p-5 border border-[#C49A60]/40 grid grid-cols-1 sm:grid-cols-12 gap-3 text-left"
          >
            <div className="sm:col-span-5">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#493428] mb-1">
                Mã đặt bàn
              </label>
              <input
                type="text"
                value={bookingCode}
                onChange={(e) => setBookingCode(e.target.value)}
                placeholder="GOM-YYYYMMDD-001"
                required
                className="w-full px-3 py-2.5 bg-[#F8F3E8] border border-[#D8CBB8] text-sm focus:outline-none focus:border-[#A4412A]"
              />
            </div>
            <div className="sm:col-span-4">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#493428] mb-1">
                Số điện thoại
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0905xxxxxx"
                required
                className="w-full px-3 py-2.5 bg-[#F8F3E8] border border-[#D8CBB8] text-sm focus:outline-none focus:border-[#A4412A]"
              />
            </div>
            <div className="sm:col-span-3 flex items-end">
              <button
                type="submit"
                className="w-full py-2.5 px-4 bg-[#A4412A] hover:bg-[#86321E] text-white text-sm font-semibold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 h-[42px] transition"
              >
                <Search className="w-4 h-4" />
                <span>Tra cứu</span>
              </button>
            </div>
          </form>

          {/* Quick Demo Lookup Chips */}
          {sampleSuggestions.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs">
              <span className="text-[#F8F3E8]/65">Thử nhanh với mã mẫu:</span>
              {sampleSuggestions.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setBookingCode(s.bookingCode);
                    setPhone(s.customerPhone);
                    setFoundId(s.id);
                    setSearched(true);
                    setMode(null);
                  }}
                  className="px-2.5 py-1 bg-white/10 hover:bg-white/20 border border-[#D8B76E]/40 text-[#E4C786] transition"
                >
                  {s.bookingCode} ({s.customerPhone})
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
        {searched && !reservation && (
          <div className="bg-[#FFFDF7] border border-rose-300 p-8 text-center">
            <AlertCircle className="w-10 h-10 text-rose-600 mx-auto mb-3" />
            <h2 className="font-serif text-xl font-bold text-[#29231D]">
              Không tìm thấy thông tin đặt chỗ
            </h2>
            <p className="text-sm text-[#493428]/80 mt-1">
              Vui lòng kiểm tra lại Mã đặt bàn và Số điện thoại chính xác, hoặc gọi Hotline{' '}
              <strong>0905 689 025</strong>.
            </p>
          </div>
        )}

        {reservation && (
          <div className="space-y-6">
            {/* Main Card */}
            <div className="bg-[#FFFDF7] border border-[#D8CBB8] p-6 sm:p-8 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#EAE0CE]">
                <div>
                  <p className="text-xs uppercase tracking-widest text-[#A4412A] font-semibold">
                    Mã đặt bàn
                  </p>
                  <h2 className="font-serif text-3xl font-bold text-[#29231D] mt-0.5">
                    {reservation.bookingCode}
                  </h2>
                </div>
                <StatusBadge status={reservation.status} />
              </div>

              {/* Visual Progress Bar */}
              {reservation.status === RESERVATION_STATUS.CANCELLED ||
              reservation.status === RESERVATION_STATUS.NO_SHOW ? (
                <div className="my-6 p-4 bg-rose-50 border border-rose-200 text-sm text-rose-900 flex items-center gap-2.5">
                  <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                  <span>
                    Đơn đặt bàn này hiện ở trạng thái{' '}
                    <strong>
                      {reservation.status === RESERVATION_STATUS.CANCELLED ? 'Đã hủy' : 'Không đến'}
                    </strong>
                    . Bàn đã được giải phóng.
                  </span>
                </div>
              ) : (
                <div className="my-7 grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {PROGRESS_STEPS.map((st, idx) => {
                    const currentIdx = getStepIndex(reservation.status);
                    const reached = idx <= currentIdx;
                    return (
                      <div
                        key={st.key}
                        className={`p-3 border text-center ${
                          reached
                            ? 'bg-[#354D37] text-white border-[#354D37]'
                            : 'bg-[#F8F3E8] text-[#493428]/60 border-[#EAE0CE]'
                        }`}
                      >
                        <CheckCircle2
                          className={`w-5 h-5 mx-auto mb-1 ${
                            reached ? 'text-[#D8B76E]' : 'opacity-30'
                          }`}
                        />
                        <p className="text-xs font-semibold">{st.label}</p>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Details Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm bg-[#F8F3E8] border border-[#EAE0CE] p-5">
                <div className="flex items-start gap-2.5">
                  <Users className="w-4 h-4 text-[#A4412A] mt-0.5" />
                  <div>
                    <p className="text-xs text-[#493428]/70">Khách hàng & Số khách</p>
                    <p className="font-bold text-[#29231D]">
                      {reservation.customerName} · {reservation.partySize} khách
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Calendar className="w-4 h-4 text-[#A4412A] mt-0.5" />
                  <div>
                    <p className="text-xs text-[#493428]/70">Ngày & Giờ đến</p>
                    <p className="font-bold text-[#29231D]">
                      {reservation.startTime} – {reservation.endTime}, {formatDateVN(reservation.date)}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#A4412A] mt-0.5" />
                  <div>
                    <p className="text-xs text-[#493428]/70">Khu vực & Bàn đã xác nhận</p>
                    <p className="font-bold text-[#29231D]">
                      {areaObj ? areaObj.name : 'Linh hoạt'} ·{' '}
                      <span className="text-[#A4412A]">
                        {assignedTableCodes.length > 0
                          ? `Bàn ${assignedTableCodes.join(' + ')}`
                          : 'Đang chờ lễ tân xếp bàn'}
                      </span>
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Clock className="w-4 h-4 text-[#A4412A] mt-0.5" />
                  <div>
                    <p className="text-xs text-[#493428]/70">Dịp & Ghi chú</p>
                    <p className="font-medium text-[#29231D]">
                      {reservation.occasion}
                      {reservation.customerNote ? ` — ${reservation.customerNote}` : ''}
                    </p>
                  </div>
                </div>
              </div>

              {/* Pre-order items */}
              {reservation.preOrderItems?.length > 0 && (
                <div className="mt-5 p-4 border border-[#EAE0CE]">
                  <h3 className="font-serif font-bold text-base text-[#29231D] flex items-center gap-2 mb-2">
                    <UtensilsCrossed className="w-4 h-4 text-[#A4412A]" />
                    Mâm món dự kiến đã đính kèm
                  </h3>
                  <ul className="divide-y divide-[#EAE0CE] text-sm">
                    {reservation.preOrderItems.map((i) => (
                      <li key={i.menuItemId} className="py-1.5 flex justify-between">
                        <span>
                          {i.name} × <strong>{i.quantity}</strong>
                        </span>
                        <span className="text-[#A4412A] font-semibold">
                          {formatVND(i.price * i.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Actions for Customer */}
              {canRequestChange && (
                <div className="mt-6 pt-5 border-t border-[#EAE0CE] flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={openModify}
                    className="px-4 py-2.5 bg-[#493428] hover:bg-[#29231D] text-white text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 transition"
                  >
                    <Edit3 className="w-4 h-4" />
                    <span>Yêu cầu đổi giờ / số khách</span>
                  </button>
                  <button
                    type="button"
                    onClick={openCancel}
                    className="px-4 py-2.5 border border-[#A4412A] text-[#A4412A] hover:bg-[#A4412A] hover:text-white text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 transition"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>Yêu cầu hủy đặt bàn</span>
                  </button>
                </div>
              )}

              {/* Modify / Cancel Form */}
              {mode && (
                <form
                  onSubmit={handleSendChangeRequest}
                  className="mt-6 p-5 bg-[#F8F3E8] border border-[#C49A60] space-y-4"
                >
                  <h3 className="font-serif text-lg font-bold text-[#29231D]">
                    {mode === 'modify'
                      ? 'Gửi yêu cầu thay đổi thời gian / số lượng khách'
                      : 'Gửi yêu cầu hủy đặt bàn'}
                  </h3>
                  <p className="text-xs text-[#493428]/80">
                    Yêu cầu của bạn sẽ được chuyển đến nhân viên lễ tân để kiểm tra sức chứa và
                    lịch bàn trước khi áp dụng (BR11).
                  </p>

                  {mode === 'modify' && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-semibold mb-1">Ngày mới</label>
                        <input
                          type="date"
                          min={getRelativeDateISO(0)}
                          value={reqDate}
                          onChange={(e) => setReqDate(e.target.value)}
                          required
                          className="w-full px-3 py-2 bg-white border border-[#D8CBB8] text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">Giờ mới</label>
                        <select
                          value={reqTime}
                          onChange={(e) => setReqTime(e.target.value)}
                          className="w-full px-3 py-2 bg-white border border-[#D8CBB8] text-sm"
                        >
                          {timeSlots.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">Số khách mới</label>
                        <input
                          type="number"
                          min={1}
                          max={20}
                          value={reqPartySize}
                          onChange={(e) => setReqPartySize(Number(e.target.value))}
                          required
                          className="w-full px-3 py-2 bg-white border border-[#D8CBB8] text-sm"
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold mb-1">Lý do / Ghi chú</label>
                    <textarea
                      rows={2}
                      value={reqReason}
                      onChange={(e) => setReqReason(e.target.value)}
                      placeholder="Nhập lý do để nhà hàng hỗ trợ tốt nhất..."
                      required
                      className="w-full px-3 py-2 bg-white border border-[#D8CBB8] text-sm"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="submit"
                      className="px-5 py-2 bg-[#A4412A] hover:bg-[#86321E] text-white text-xs font-semibold uppercase tracking-wider"
                    >
                      Gửi yêu cầu cho nhà hàng
                    </button>
                    <button
                      type="button"
                      onClick={() => setMode(null)}
                      className="px-4 py-2 border border-[#D8CBB8] text-xs font-semibold text-[#493428]"
                    >
                      Đóng
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Pending/Processed Change Requests */}
            {relatedChangeRequests.length > 0 && (
              <div className="bg-[#FFFDF7] border border-[#D8CBB8] p-6">
                <h3 className="font-serif text-lg font-bold text-[#29231D] mb-3">
                  Yêu cầu thay đổi đã gửi
                </h3>
                <div className="space-y-3">
                  {relatedChangeRequests.map((cr) => (
                    <div
                      key={cr.id}
                      className="p-3.5 bg-[#F8F3E8] border border-[#EAE0CE] flex flex-wrap items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <p className="font-bold text-[#29231D]">
                          {cr.type === 'cancel'
                            ? 'Yêu cầu hủy đặt bàn'
                            : `Đổi sang ${cr.requestedStartTime} ngày ${formatDateVN(
                                cr.requestedDate
                              )} · ${cr.requestedPartySize} khách`}
                        </p>
                        <p className="text-[#493428]/80 mt-0.5">Lý do: {cr.reason}</p>
                      </div>
                      <span
                        className={`px-2.5 py-1 font-semibold ${
                          cr.status === 'approved'
                            ? 'bg-[#354D37] text-white'
                            : cr.status === 'rejected'
                            ? 'bg-rose-600 text-white'
                            : 'bg-amber-100 text-amber-900 border border-amber-300'
                        }`}
                      >
                        {cr.status === 'approved'
                          ? 'Đã duyệt'
                          : cr.status === 'rejected'
                          ? 'Từ chối'
                          : 'Đang chờ lễ tân xử lý'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* History Timeline */}
            <div className="bg-[#FFFDF7] border border-[#D8CBB8] p-6">
              <h3 className="font-serif text-lg font-bold text-[#29231D] flex items-center gap-2 mb-4">
                <History className="w-4 h-4 text-[#A4412A]" />
                Lịch sử cập nhật đặt chỗ
              </h3>
              <ol className="space-y-3 border-l-2 border-[#EAE0CE] pl-4">
                {reservation.history.map((h) => (
                  <li key={h.id} className="relative text-sm">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#A4412A] absolute -left-[21px] top-1.5" />
                    <p className="font-semibold text-[#29231D]">{h.action}</p>
                    <p className="text-xs text-[#493428]/75">
                      {formatDateTimeVN(h.timestamp)} · Thực hiện: {h.actor}
                    </p>
                    {h.note && <p className="text-xs text-[#493428] mt-0.5">{h.note}</p>}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
