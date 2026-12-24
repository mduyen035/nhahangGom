import React, { useMemo, useState } from 'react';
import { CheckCircle2, XCircle, AlertTriangle, RefreshCw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { evaluateTablesForReservation } from '../../services/businessRules';
import { formatDateTimeVN, formatDateVN } from '../../utils/dateUtils';
import { EmptyState } from '../../components/common/EmptyState';

export function ChangeRequestsPage() {
  const { db, processChangeRequest } = useApp();
  const [filter, setFilter] = useState('pending');
  const [selectedTablesByReq, setSelectedTablesByReq] = useState({});
  const [reviewNotes, setReviewNotes] = useState({});

  const list = useMemo(() => {
    if (filter === 'all') return db.changeRequests;
    return db.changeRequests.filter((c) => c.status === filter);
  }, [db.changeRequests, filter]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#29231D]">
            Yêu cầu thay đổi & Hủy từ khách hàng
          </h1>
          <p className="text-xs text-[#493428]/75 mt-0.5">
            Hệ thống tự động kiểm tra sức chứa và trùng lịch trước khi phê duyệt thay đổi (BR11).
          </p>
        </div>

        <div className="flex gap-1.5 text-xs">
          {[
            { id: 'pending', label: 'Chờ xử lý' },
            { id: 'approved', label: 'Đã duyệt' },
            { id: 'rejected', label: 'Đã từ chối' },
            { id: 'all', label: 'Tất cả' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 border font-semibold ${
                filter === tab.id
                  ? 'bg-[#A4412A] text-white border-[#A4412A]'
                  : 'bg-[#FFFDF7] text-[#493428] border-[#D8CBB8]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {list.length === 0 ? (
        <EmptyState
          icon={RefreshCw}
          title="Không có yêu cầu thay đổi nào"
          description="Khi khách hàng gửi yêu cầu đổi giờ, đổi số khách hoặc hủy bàn từ trang Tra cứu đặt chỗ, yêu cầu sẽ xuất hiện tại đây."
        />
      ) : (
        <div className="space-y-4">
          {list.map((cr) => {
            const res = db.reservations.find((r) => r.id === cr.reservationId);
            const currentTableCodes = (res?.tableIds || [])
              .map((id) => db.tables.find((t) => t.id === id)?.code || id)
              .join(' + ');

            const evaluation =
              res && cr.type === 'modify' && cr.status === 'pending'
                ? evaluateTablesForReservation({
                    date: cr.requestedDate,
                    startTime: cr.requestedStartTime,
                    durationMinutes: res.durationMinutes,
                    partySize: cr.requestedPartySize,
                    preferredAreaId: res.preferredAreaId,
                    tables: db.tables,
                    areas: db.areas,
                    reservations: db.reservations,
                    excludeReservationId: res.id,
                  })
                : null;

            const chosenTables = selectedTablesByReq[cr.id] || res?.tableIds || [];

            return (
              <div
                key={cr.id}
                className="bg-[#FFFDF7] border border-[#D8CBB8] p-5 space-y-4 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[#EAE0CE]">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-serif text-lg font-bold text-[#A4412A]">
                        {cr.bookingCode}
                      </span>
                      <span
                        className={`px-2 py-0.5 text-[11px] font-bold uppercase ${
                          cr.type === 'cancel'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-amber-100 text-amber-900'
                        }`}
                      >
                        {cr.type === 'cancel' ? 'Yêu cầu hủy bàn' : 'Yêu cầu điều chỉnh'}
                      </span>
                    </div>
                    <p className="text-xs text-[#493428]/80 mt-0.5">
                      Khách: <strong>{cr.customerName}</strong> ({cr.customerPhone}) · Gửi lúc{' '}
                      {formatDateTimeVN(cr.createdAt)}
                    </p>
                  </div>

                  <span
                    className={`px-2.5 py-1 text-xs font-bold ${
                      cr.status === 'approved'
                        ? 'bg-[#354D37] text-white'
                        : cr.status === 'rejected'
                        ? 'bg-rose-600 text-white'
                        : 'bg-amber-500 text-white'
                    }`}
                  >
                    {cr.status === 'approved'
                      ? 'Đã phê duyệt'
                      : cr.status === 'rejected'
                      ? 'Đã từ chối'
                      : 'Chờ xử lý'}
                  </span>
                </div>

                {/* Comparison */}
                {res && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 bg-[#F8F3E8] border border-[#EAE0CE]">
                      <p className="font-bold text-[#493428] uppercase text-[10px]">
                        Thông tin hiện tại
                      </p>
                      <p className="mt-1">
                        Thời gian: <strong>{res.startTime}</strong> ngày{' '}
                        <strong>{formatDateVN(res.date)}</strong>
                      </p>
                      <p>
                        Số khách: <strong>{res.partySize} khách</strong> · Bàn hiện tại:{' '}
                        <strong>{currentTableCodes || 'Chưa xếp'}</strong>
                      </p>
                    </div>
                    <div className="p-3 bg-amber-50 border border-amber-300">
                      <p className="font-bold text-amber-900 uppercase text-[10px]">
                        Nội dung khách yêu cầu
                      </p>
                      {cr.type === 'cancel' ? (
                        <p className="mt-1 font-bold text-rose-700">Hủy toàn bộ lượt đặt bàn</p>
                      ) : (
                        <>
                          <p className="mt-1">
                            Thời gian mới: <strong>{cr.requestedStartTime}</strong> ngày{' '}
                            <strong>{formatDateVN(cr.requestedDate)}</strong>
                          </p>
                          <p>
                            Số khách mới: <strong>{cr.requestedPartySize} khách</strong>
                          </p>
                        </>
                      )}
                      <p className="mt-1 text-amber-950">Lý do: “{cr.reason}”</p>
                    </div>
                  </div>
                )}

                {/* Table re-selection for pending modify requests (Scenario 4!) */}
                {cr.status === 'pending' && cr.type === 'modify' && evaluation && (
                  <div className="p-3.5 bg-[#F8F3E8] border border-[#D8CBB8] space-y-2">
                    <p className="text-xs font-bold text-[#29231D] flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-[#A4412A]" />
                      Chọn bàn phù hợp cho {cr.requestedPartySize} khách lúc {cr.requestedStartTime}:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {evaluation.eligibleSingleTables.slice(0, 8).map((item) => {
                        const active =
                          chosenTables.length === 1 && chosenTables[0] === item.table.id;
                        return (
                          <button
                            key={item.table.id}
                            type="button"
                            onClick={() =>
                              setSelectedTablesByReq((prev) => ({
                                ...prev,
                                [cr.id]: [item.table.id],
                              }))
                            }
                            className={`px-3 py-1.5 border text-xs font-semibold ${
                              active
                                ? 'bg-[#354D37] text-white border-[#354D37]'
                                : 'bg-white border-[#D8CBB8] hover:border-[#354D37]'
                            }`}
                          >
                            {item.table.code} ({item.table.capacity} chỗ · {item.badge})
                          </button>
                        );
                      })}
                      {evaluation.combinableOptions.slice(0, 3).map((opt) => {
                        const active =
                          chosenTables.length === 2 &&
                          opt.tableIds.every((id) => chosenTables.includes(id));
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() =>
                              setSelectedTablesByReq((prev) => ({
                                ...prev,
                                [cr.id]: opt.tableIds,
                              }))
                            }
                            className={`px-3 py-1.5 border text-xs font-semibold ${
                              active
                                ? 'bg-[#354D37] text-white border-[#354D37]'
                                : 'bg-white border-[#D8CBB8] hover:border-[#354D37]'
                            }`}
                          >
                            Ghép {opt.codes} ({opt.totalCapacity} chỗ)
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {cr.status === 'pending' ? (
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <input
                      type="text"
                      value={reviewNotes[cr.id] || ''}
                      onChange={(e) =>
                        setReviewNotes((prev) => ({ ...prev, [cr.id]: e.target.value }))
                      }
                      placeholder="Ghi chú phản hồi (tùy chọn)..."
                      className="flex-1 min-w-[200px] px-3 py-2 bg-[#F8F3E8] border border-[#D8CBB8] text-xs"
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={() =>
                          processChangeRequest(cr.id, 'approved', {
                            tableIds: cr.type === 'modify' ? chosenTables : [],
                            reviewNote: reviewNotes[cr.id] || '',
                          })
                        }
                        className="px-4 py-2 bg-[#354D37] hover:bg-[#243B26] text-white text-xs font-bold inline-flex items-center gap-1.5"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Phê duyệt & Áp dụng</span>
                      </button>
                      <button
                        onClick={() =>
                          processChangeRequest(cr.id, 'rejected', {
                            reviewNote: reviewNotes[cr.id] || 'Không còn bàn trống phù hợp',
                          })
                        }
                        className="px-4 py-2 border border-rose-600 text-rose-700 hover:bg-rose-50 text-xs font-bold inline-flex items-center gap-1.5"
                      >
                        <XCircle className="w-4 h-4" />
                        <span>Từ chối</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-[#493428]/75">
                    Xử lý bởi <strong>{cr.reviewedBy}</strong> lúc {formatDateTimeVN(cr.reviewedAt)}
                    {cr.reviewNote ? ` · Ghi chú: ${cr.reviewNote}` : ''}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
