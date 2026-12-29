import React, { useMemo, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Plus, Edit2, Search, Eye, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { RESERVATION_STATUS, USER_ROLES } from '../../data/constants';
import { formatDateVN } from '../../utils/dateUtils';
import { StatusBadge } from '../../components/common/StatusBadge';

export function TablesManagePage() {
  const { db, authUser, saveTable } = useApp();

  const [search, setSearch] = useState('');
  const [floorFilter, setFloorFilter] = useState('all');
  const [editingTable, setEditingTable] = useState(null);
  const [inspectTable, setInspectTable] = useState(null);

  if (authUser?.role !== USER_ROLES.ADMIN) {
    return <Navigate to="/admin" replace />;
  }

  const areaMap = Object.fromEntries(db.areas.map((a) => [a.id, a.name]));

  const filtered = useMemo(() => {
    return db.tables.filter((t) => {
      if (floorFilter !== 'all' && t.areaId !== floorFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const floorName = (areaMap[t.areaId] || '').toLowerCase();
        if (!t.code.toLowerCase().includes(q) && !floorName.includes(q)) return false;
      }
      return true;
    });
  }, [db.tables, floorFilter, search, areaMap]);

  const handleSaveTable = (e) => {
    e.preventDefault();
    const res = saveTable(editingTable);
    if (res.ok) setEditingTable(null);
  };

  const inspectBookings = useMemo(() => {
    if (!inspectTable) return [];
    return db.reservations.filter(
      (r) => r.tableId === inspectTable.id && r.status !== RESERVATION_STATUS.CANCELLED
    );
  }, [db.reservations, inspectTable]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#1B0D0E]">
            Quản lý bàn
          </h1>
          <span className="inline-flex items-center justify-center min-w-[2.2rem] h-8 px-2.5 bg-[#5D161A] text-[#FFFDF7] text-sm font-bold border border-[#D8B76E]/50">
            {filtered.length}
          </span>
        </div>

        <button
          onClick={() =>
            setEditingTable({
              code: '',
              areaId: db.areas[0]?.id || 'tang-1',
              capacity: 4,
              isLocked: false,
            })
          }
          className="px-4 py-2.5 bg-[#5D161A] hover:bg-[#471013] text-white text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4 text-[#D8B76E]" />
          <span>Thêm bàn mới</span>
        </button>
      </div>

      {/* Tra cứu thông tin bàn theo Mã bàn & Tầng 1, Tầng 2, Tầng 3 */}
      <div className="bg-[#FFFDF7] border border-[#E2D6C3] p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search className="w-4 h-4 text-[#493428]/50 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tra cứu mã bàn (ví dụ: T1-01, T2-02)..."
            className="w-full pl-9 pr-3 py-2 bg-[#F7F3EA] border border-[#D8CBB8]"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setFloorFilter('all')}
            className={`px-3.5 py-2 border font-semibold ${
              floorFilter === 'all'
                ? 'bg-[#5D161A] text-white border-[#5D161A]'
                : 'bg-[#F7F3EA] text-[#493428] border-[#D8CBB8]'
            }`}
          >
            Tất cả tầng
          </button>
          {db.areas.map((a) => (
            <button
              key={a.id}
              onClick={() => setFloorFilter(a.id)}
              className={`px-3.5 py-2 border font-semibold ${
                floorFilter === a.id
                  ? 'bg-[#5D161A] text-white border-[#5D161A]'
                  : 'bg-[#F7F3EA] text-[#493428] border-[#D8CBB8]'
              }`}
            >
              {a.name}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-[#FFFDF7] border border-[#E2D6C3] overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#F7F3EA] border-b border-[#E2D6C3] uppercase text-[#493428]">
            <tr>
              <th className="py-3 px-4">Mã bàn</th>
              <th className="py-3 px-4">Khu vực</th>
              <th className="py-3 px-4 text-center">Sức chứa</th>
              <th className="py-3 px-4 text-center">Lượt đặt hiện tại</th>
              <th className="py-3 px-4">Trạng thái</th>
              <th className="py-3 px-4 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EAE0CE]">
            {filtered.map((t) => {
              const activeCount = db.reservations.filter(
                (r) => r.tableId === t.id && r.status === RESERVATION_STATUS.CONFIRMED
              ).length;
              return (
                <tr key={t.id} className="hover:bg-[#F7F3EA]/60">
                  <td className="py-3 px-4 font-bold text-[#1B0D0E]">{t.code}</td>
                  <td className="py-3 px-4 font-medium">{areaMap[t.areaId] || '—'}</td>
                  <td className="py-3 px-4 text-center font-bold">{t.capacity} chỗ</td>
                  <td className="py-3 px-4 text-center font-semibold text-[#5D161A]">
                    {activeCount} lượt
                  </td>
                  <td className="py-3 px-4">
                    {t.isLocked ? (
                      <span className="px-2 py-0.5 bg-stone-200 text-stone-700 font-semibold">
                        Tạm khóa
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 bg-[#354D37]/15 text-[#354D37] font-semibold">
                        Đang hoạt động
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap space-x-1.5">
                    <button
                      onClick={() => setInspectTable(t)}
                      className="px-2.5 py-1 border border-[#D8CBB8] hover:bg-[#F7F3EA] font-semibold inline-flex items-center gap-1"
                    >
                      <Eye className="w-3 h-3" />
                      <span>Tra cứu</span>
                    </button>
                    <button
                      onClick={() => setEditingTable(t)}
                      className="px-2.5 py-1 bg-[#493428] hover:bg-[#29231D] text-white font-semibold inline-flex items-center gap-1"
                    >
                      <Edit2 className="w-3 h-3" />
                      <span>Sửa bàn</span>
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Modal Tra cứu thông tin bàn */}
      {inspectTable && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setInspectTable(null)}
        >
          <div
            className="bg-[#FFFDF7] border border-[#D8CBB8] max-w-md w-full shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-[#1B0D0E] text-[#FFFDF7] flex items-center justify-between">
              <div>
                <h3 className="font-serif text-lg font-bold">
                  Thông tin bàn {inspectTable.code}
                </h3>
                <p className="text-xs text-[#D8B76E]">
                  {areaMap[inspectTable.areaId]} · Sức chứa {inspectTable.capacity} chỗ
                </p>
              </div>
              <button onClick={() => setInspectTable(null)} className="text-white/75 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-xs">
              <p className="font-bold text-[#1B0D0E]">
                Lịch đặt bàn đang giữ ({inspectBookings.length}):
              </p>
              {inspectBookings.length === 0 ? (
                <p className="text-[#493428]/70">Bàn hiện chưa có lịch đặt nào.</p>
              ) : (
                <ul className="divide-y divide-[#EAE0CE] border border-[#EAE0CE]">
                  {inspectBookings.map((r) => (
                    <li key={r.id} className="p-3 flex items-center justify-between gap-2">
                      <div>
                        <p className="font-bold text-[#5D161A]">
                          {r.bookingCode} · {r.customerName}
                        </p>
                        <p className="text-[#493428]">
                          {formatDateVN(r.date)} · {r.startTime}–{r.endTime} ({r.partySize} khách)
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
      )}

      {/* Modal Thêm / Sửa bàn */}
      {editingTable && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setEditingTable(null)}
        >
          <form
            onSubmit={handleSaveTable}
            onClick={(e) => e.stopPropagation()}
            className="bg-[#FFFDF7] border border-[#D8CBB8] max-w-md w-full p-6 space-y-4 text-sm"
          >
            <h3 className="font-serif text-xl font-bold">
              {editingTable.id ? `Sửa thông tin bàn ${editingTable.code}` : 'Thêm bàn mới'}
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Mã bàn *</label>
                <input
                  required
                  value={editingTable.code}
                  onChange={(e) =>
                    setEditingTable({ ...editingTable, code: e.target.value.toUpperCase() })
                  }
                  placeholder="T1-05"
                  className="w-full px-3 py-2 bg-[#F7F3EA] border border-[#D8CBB8]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Sức chứa *</label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  required
                  value={editingTable.capacity}
                  onChange={(e) =>
                    setEditingTable({ ...editingTable, capacity: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 bg-[#F7F3EA] border border-[#D8CBB8]"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Khu vực (Tầng)</label>
              <select
                value={editingTable.areaId}
                onChange={(e) => setEditingTable({ ...editingTable, areaId: e.target.value })}
                className="w-full px-3 py-2 bg-[#F7F3EA] border border-[#D8CBB8]"
              >
                {db.areas.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={editingTable.isLocked}
                onChange={(e) => setEditingTable({ ...editingTable, isLocked: e.target.checked })}
                className="accent-[#5D161A]"
              />
              <span>Tạm khóa bàn này</span>
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingTable(null)}
                className="px-4 py-2 border border-[#D8CBB8] text-xs font-semibold"
              >
                Hủy
              </button>
              <button type="submit" className="px-5 py-2 bg-[#5D161A] text-white text-xs font-bold">
                Lưu bàn
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
