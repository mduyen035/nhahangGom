import React, { useState } from 'react';
import { Plus, Lock, Unlock, Edit2, Power } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { MEDIA_IMAGES, USER_ROLES } from '../../data/constants';

export function AreasTablesPage() {
  const { db, role, saveArea, toggleAreaActive, saveTable, toggleTableLock } = useApp();

  const [editingTable, setEditingTable] = useState(null);
  const [editingArea, setEditingArea] = useState(null);

  if (role !== USER_ROLES.MANAGER) {
    return (
      <div className="bg-[#FFFDF7] border border-[#D8CBB8] p-8 text-center">
        <p className="font-serif text-xl font-bold text-[#A4412A]">
          Chức năng chỉ dành cho Quản lý nhà hàng
        </p>
        <p className="text-xs text-[#493428]/80 mt-2">
          Hãy chuyển vai trò demo sang “Quản lý” ở góc dưới thanh bên trái để thao tác quản trị khu
          vực và bàn ăn.
        </p>
      </div>
    );
  }

  const handleSaveTable = (e) => {
    e.preventDefault();
    const res = saveTable({
      ...editingTable,
      capacity: Number(editingTable.capacity),
    });
    if (res?.ok !== false) setEditingTable(null);
  };

  const handleSaveArea = (e) => {
    e.preventDefault();
    saveArea({
      ...editingArea,
      highlights:
        typeof editingArea.highlights === 'string'
          ? editingArea.highlights.split(',').map((s) => s.trim()).filter(Boolean)
          : editingArea.highlights,
    });
    setEditingArea(null);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#29231D]">
            Quản lý Khu vực & Bàn ăn
          </h1>
          <p className="text-xs text-[#493428]/75 mt-0.5">
            Hệ thống chặn khóa/ngừng sử dụng khu vực hoặc bàn khi vẫn còn lượt đặt hợp lệ (BR16).
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() =>
              setEditingArea({
                code: String.fromCharCode(65 + db.areas.length),
                name: '',
                shortName: '',
                description: '',
                capacityRange: '2 – 4 khách/bàn',
                highlights: ['Không gian thoáng mát'],
                image: MEDIA_IMAGES.areaIndoor,
                isActive: true,
              })
            }
            className="px-3.5 py-2 border border-[#493428] text-[#493428] hover:bg-[#F8F3E8] text-xs font-bold inline-flex items-center gap-1"
          >
            <Plus className="w-4 h-4" />
            <span>Thêm khu vực</span>
          </button>
          <button
            onClick={() =>
              setEditingTable({
                code: '',
                areaId: db.areas[0]?.id || '',
                capacity: 4,
                shape: 'rect',
                isCombinable: true,
              })
            }
            className="px-3.5 py-2 bg-[#A4412A] hover:bg-[#86321E] text-white text-xs font-bold inline-flex items-center gap-1"
          >
            <Plus className="w-4 h-4" />
            <span>Thêm bàn mới</span>
          </button>
        </div>
      </div>

      {/* Areas Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {db.areas.map((area) => {
          const areaTables = db.tables.filter((t) => t.areaId === area.id);
          return (
            <div
              key={area.id}
              className={`bg-[#FFFDF7] border p-5 space-y-3 ${
                area.isActive ? 'border-[#D8CBB8]' : 'border-stone-300 opacity-70'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold uppercase text-[#A4412A]">
                    Khu {area.code} · {areaTables.length} bàn
                  </span>
                  <h2 className="font-serif text-xl font-bold text-[#29231D]">{area.name}</h2>
                </div>
                <div className="flex gap-1.5">
                  <button
                    onClick={() =>
                      setEditingArea({
                        ...area,
                        highlights: area.highlights.join(', '),
                      })
                    }
                    className="p-1.5 border border-[#D8CBB8] hover:bg-[#F8F3E8]"
                    title="Sửa khu vực"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => toggleAreaActive(area.id)}
                    className={`px-2.5 py-1 text-[11px] font-bold inline-flex items-center gap-1 ${
                      area.isActive
                        ? 'bg-[#354D37] text-white'
                        : 'bg-stone-400 text-white'
                    }`}
                  >
                    <Power className="w-3 h-3" />
                    {area.isActive ? 'Đang hoạt động' : 'Tạm ngưng'}
                  </button>
                </div>
              </div>
              <p className="text-xs text-[#493428]/80">{area.description}</p>
            </div>
          );
        })}
      </div>

      {/* Tables List */}
      <div className="bg-[#FFFDF7] border border-[#E2D6C3] overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#F8F3E8] border-b border-[#E2D6C3] uppercase text-[#493428]">
            <tr>
              <th className="py-3 px-4">Mã bàn</th>
              <th className="py-3 px-4">Khu vực</th>
              <th className="py-3 px-4 text-center">Sức chứa</th>
              <th className="py-3 px-4">Hình dáng</th>
              <th className="py-3 px-4">Ghép bàn</th>
              <th className="py-3 px-4">Trạng thái</th>
              <th className="py-3 px-4 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EAE0CE]">
            {db.tables.map((t) => {
              const area = db.areas.find((a) => a.id === t.areaId);
              return (
                <tr key={t.id} className="hover:bg-[#F8F3E8]/60">
                  <td className="py-3 px-4 font-bold text-[#29231D]">{t.code}</td>
                  <td className="py-3 px-4">{area?.name || '—'}</td>
                  <td className="py-3 px-4 text-center font-bold">{t.capacity} chỗ</td>
                  <td className="py-3 px-4">{t.shape === 'round' ? 'Bàn tròn' : 'Bàn chữ nhật'}</td>
                  <td className="py-3 px-4">
                    {t.isCombinable ? (
                      <span className="text-[#354D37] font-semibold">Cho phép ghép</span>
                    ) : (
                      <span className="text-stone-500">Cố định</span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    {t.isLocked ? (
                      <span className="px-2 py-0.5 bg-stone-200 text-stone-700 font-semibold">
                        Tạm khóa
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 bg-[#354D37]/15 text-[#354D37] font-semibold">
                        Sẵn sàng
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right space-x-2">
                    <button
                      onClick={() => setEditingTable(t)}
                      className="px-2.5 py-1 border border-[#D8CBB8] hover:bg-[#F8F3E8] font-semibold"
                    >
                      Sửa
                    </button>
                    <button
                      onClick={() => toggleTableLock(t.id)}
                      className="px-2.5 py-1 border border-[#A4412A] text-[#A4412A] hover:bg-[#A4412A] hover:text-white font-semibold inline-flex items-center gap-1"
                    >
                      {t.isLocked ? <Unlock className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                      {t.isLocked ? 'Mở khóa' : 'Tạm khóa'}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Edit/Add Table Modal */}
      {editingTable && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleSaveTable}
            className="bg-[#FFFDF7] border border-[#D8CBB8] max-w-md w-full p-6 space-y-4 text-sm"
          >
            <h3 className="font-serif text-xl font-bold">
              {editingTable.id ? `Chỉnh sửa bàn ${editingTable.code}` : 'Thêm bàn mới'}
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Mã bàn *</label>
                <input
                  required
                  value={editingTable.code}
                  onChange={(e) => setEditingTable({ ...editingTable, code: e.target.value.toUpperCase() })}
                  placeholder="A07"
                  className="w-full px-3 py-2 bg-[#F8F3E8] border border-[#D8CBB8]"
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
                  onChange={(e) => setEditingTable({ ...editingTable, capacity: e.target.value })}
                  className="w-full px-3 py-2 bg-[#F8F3E8] border border-[#D8CBB8]"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Khu vực</label>
              <select
                value={editingTable.areaId}
                onChange={(e) => setEditingTable({ ...editingTable, areaId: e.target.value })}
                className="w-full px-3 py-2 bg-[#F8F3E8] border border-[#D8CBB8]"
              >
                {db.areas.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Hình dáng</label>
                <select
                  value={editingTable.shape}
                  onChange={(e) => setEditingTable({ ...editingTable, shape: e.target.value })}
                  className="w-full px-3 py-2 bg-[#F8F3E8] border border-[#D8CBB8]"
                >
                  <option value="rect">Bàn chữ nhật</option>
                  <option value="round">Bàn tròn</option>
                </select>
              </div>
              <div className="flex items-end pb-2">
                <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingTable.isCombinable}
                    onChange={(e) =>
                      setEditingTable({ ...editingTable, isCombinable: e.target.checked })
                    }
                    className="accent-[#A4412A]"
                  />
                  <span>Cho phép ghép bàn</span>
                </label>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingTable(null)}
                className="px-4 py-2 border border-[#D8CBB8] text-xs font-semibold"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-[#A4412A] text-white text-xs font-bold"
              >
                Lưu bàn
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit/Add Area Modal */}
      {editingArea && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleSaveArea}
            className="bg-[#FFFDF7] border border-[#D8CBB8] max-w-md w-full p-6 space-y-4 text-sm"
          >
            <h3 className="font-serif text-xl font-bold">
              {editingArea.id ? `Chỉnh sửa ${editingArea.name}` : 'Thêm khu vực mới'}
            </h3>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Mã khu *</label>
                <input
                  required
                  value={editingArea.code}
                  onChange={(e) => setEditingArea({ ...editingArea, code: e.target.value.toUpperCase() })}
                  className="w-full px-3 py-2 bg-[#F8F3E8] border border-[#D8CBB8]"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-semibold mb-1">Tên khu vực *</label>
                <input
                  required
                  value={editingArea.name}
                  onChange={(e) =>
                    setEditingArea({
                      ...editingArea,
                      name: e.target.value,
                      shortName: editingArea.shortName || e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 bg-[#F8F3E8] border border-[#D8CBB8]"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Mô tả</label>
              <textarea
                rows={3}
                value={editingArea.description}
                onChange={(e) => setEditingArea({ ...editingArea, description: e.target.value })}
                className="w-full px-3 py-2 bg-[#F8F3E8] border border-[#D8CBB8]"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingArea(null)}
                className="px-4 py-2 border border-[#D8CBB8] text-xs font-semibold"
              >
                Hủy
              </button>
              <button type="submit" className="px-4 py-2 bg-[#A4412A] text-white text-xs font-bold">
                Lưu khu vực
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
