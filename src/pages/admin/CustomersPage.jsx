import React, { useMemo, useState } from 'react';
import { Search, User, Save, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { RESERVATION_STATUS } from '../../data/constants';
import { formatDateVN } from '../../utils/dateUtils';
import { StatusBadge } from '../../components/common/StatusBadge';

export function CustomersPage() {
  const { db, updateCustomer } = useApp();
  const [search, setSearch] = useState('');
  const [selectedCustId, setSelectedCustId] = useState(null);
  const [editNotes, setEditNotes] = useState('');

  const enrichedCustomers = useMemo(() => {
    return db.customers.map((c) => {
      const history = db.reservations
        .filter((r) => r.customerId === c.id || r.customerPhone === c.phone)
        .sort((a, b) => b.date.localeCompare(a.date));
      const visits = history.filter(
        (r) => r.status === RESERVATION_STATUS.COMPLETED || r.status === RESERVATION_STATUS.CHECKED_IN
      ).length;
      const cancels = history.filter((r) => r.status === RESERVATION_STATUS.CANCELLED).length;
      const noShows = history.filter((r) => r.status === RESERVATION_STATUS.NO_SHOW).length;
      const lastDate = history[0]?.date || null;
      return {
        ...c,
        totalBookings: history.length,
        visits,
        cancels,
        noShows,
        lastDate,
        history,
      };
    });
  }, [db.customers, db.reservations]);

  const filtered = useMemo(() => {
    if (!search.trim()) return enrichedCustomers;
    const q = search.trim().toLowerCase();
    return enrichedCustomers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        (c.email || '').toLowerCase().includes(q)
    );
  }, [enrichedCustomers, search]);

  const selectedCustomer = enrichedCustomers.find((c) => c.id === selectedCustId) || null;

  const openCustomer = (c) => {
    setSelectedCustId(c.id);
    setEditNotes(c.notes || '');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#29231D]">
            Quản lý khách hàng ({filtered.length})
          </h1>
          <p className="text-xs text-[#493428]/75 mt-0.5">
            Tự động nhận diện khách hàng quay lại theo số điện thoại và lưu sở thích cá nhân.
          </p>
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-[#493428]/50 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm mã KH, họ tên, SĐT..."
            className="w-full pl-9 pr-3 py-2 bg-[#FFFDF7] border border-[#D8CBB8] text-xs"
          />
        </div>
      </div>

      <div className="bg-[#FFFDF7] border border-[#E2D6C3] overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#F8F3E8] border-b border-[#E2D6C3] text-[#493428] uppercase tracking-wider">
            <tr>
              <th className="py-3 px-3.5">Mã KH</th>
              <th className="py-3 px-3.5">Họ tên</th>
              <th className="py-3 px-3.5">SĐT</th>
              <th className="py-3 px-3.5">Email</th>
              <th className="py-3 px-3.5 text-center">Tổng đặt</th>
              <th className="py-3 px-3.5 text-center">Đã đến</th>
              <th className="py-3 px-3.5 text-center">Hủy / K.đến</th>
              <th className="py-3 px-3.5">Gần nhất</th>
              <th className="py-3 px-3.5">Ghi chú / Sở thích</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EAE0CE]">
            {filtered.map((c) => (
              <tr
                key={c.id}
                onClick={() => openCustomer(c)}
                className="hover:bg-[#F8F3E8]/70 cursor-pointer"
              >
                <td className="py-3 px-3.5 font-bold text-[#A4412A]">{c.code}</td>
                <td className="py-3 px-3.5 font-semibold text-[#29231D]">
                  {c.name}
                  {c.totalBookings >= 2 && (
                    <span className="ml-1.5 px-1.5 py-0.5 text-[10px] bg-[#354D37]/15 text-[#354D37] font-bold">
                      Khách quen
                    </span>
                  )}
                </td>
                <td className="py-3 px-3.5">{c.phone}</td>
                <td className="py-3 px-3.5 text-[#493428]/80">{c.email || '—'}</td>
                <td className="py-3 px-3.5 text-center font-bold">{c.totalBookings}</td>
                <td className="py-3 px-3.5 text-center font-bold text-[#354D37]">{c.visits}</td>
                <td className="py-3 px-3.5 text-center text-rose-700">
                  {c.cancels} / {c.noShows}
                </td>
                <td className="py-3 px-3.5">{c.lastDate ? formatDateVN(c.lastDate) : '—'}</td>
                <td className="py-3 px-3.5 max-w-[200px] truncate text-[#493428]/80">
                  {c.notes || '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Customer Detail Modal */}
      {selectedCustomer && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelectedCustId(null)}
        >
          <div
            className="bg-[#FFFDF7] border border-[#D8CBB8] max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 bg-[#29231D] text-[#FFFDF7] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <User className="w-5 h-5 text-[#D8B76E]" />
                <div>
                  <h2 className="font-serif text-lg font-bold">
                    {selectedCustomer.name} ({selectedCustomer.code})
                  </h2>
                  <p className="text-xs text-[#D8B76E]">
                    {selectedCustomer.phone} · {selectedCustomer.email || 'Chưa có email'}
                  </p>
                </div>
              </div>
              <button onClick={() => setSelectedCustId(null)} className="text-white/70 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5 text-xs">
              <div className="grid grid-cols-4 gap-2 text-center">
                <div className="p-3 bg-[#F8F3E8] border border-[#EAE0CE]">
                  <p className="text-[#493428]/70">Tổng đặt</p>
                  <p className="font-serif text-xl font-bold">{selectedCustomer.totalBookings}</p>
                </div>
                <div className="p-3 bg-[#F8F3E8] border border-[#EAE0CE]">
                  <p className="text-[#493428]/70">Đã đến</p>
                  <p className="font-serif text-xl font-bold text-[#354D37]">
                    {selectedCustomer.visits}
                  </p>
                </div>
                <div className="p-3 bg-[#F8F3E8] border border-[#EAE0CE]">
                  <p className="text-[#493428]/70">Đã hủy</p>
                  <p className="font-serif text-xl font-bold">{selectedCustomer.cancels}</p>
                </div>
                <div className="p-3 bg-[#F8F3E8] border border-[#EAE0CE]">
                  <p className="text-[#493428]/70">Không đến</p>
                  <p className="font-serif text-xl font-bold text-rose-700">
                    {selectedCustomer.noShows}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block font-bold text-[#29231D]">Sở thích & Ghi chú khách hàng</label>
                <textarea
                  rows={2}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-[#F8F3E8] border border-[#D8CBB8]"
                />
                <button
                  onClick={() => updateCustomer(selectedCustomer.id, { notes: editNotes })}
                  className="px-3.5 py-1.5 bg-[#354D37] text-white font-semibold inline-flex items-center gap-1"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Lưu ghi chú</span>
                </button>
              </div>

              <div>
                <h3 className="font-serif text-base font-bold text-[#29231D] mb-2">
                  Lịch sử đặt bàn ({selectedCustomer.history.length})
                </h3>
                {selectedCustomer.history.length === 0 ? (
                  <p className="text-[#493428]/70">Chưa có lịch sử đặt bàn.</p>
                ) : (
                  <ul className="divide-y divide-[#EAE0CE] border border-[#EAE0CE]">
                    {selectedCustomer.history.map((r) => (
                      <li key={r.id} className="p-3 flex items-center justify-between gap-2">
                        <div>
                          <p className="font-bold text-[#29231D]">
                            {r.bookingCode} · {formatDateVN(r.date)} ({r.startTime})
                          </p>
                          <p className="text-[#493428]/75">
                            {r.partySize} khách · {r.occasion}
                          </p>
                        </div>
                        <StatusBadge status={r.status} size="xs" />
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
