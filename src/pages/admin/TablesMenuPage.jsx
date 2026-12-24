import React, { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Plus, Edit2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { MEDIA_IMAGES, USER_ROLES } from '../../data/constants';
import { formatVND } from '../../utils/dateUtils';

const IMAGE_CHOICES = [
  { label: 'Bánh xèo', value: MEDIA_IMAGES.dishBanhXeo },
  { label: 'Cao lầu / Mì Quảng', value: MEDIA_IMAGES.dishNoodles },
  { label: 'Hải sản / Canh chua', value: MEDIA_IMAGES.dishSeafood },
  { label: 'Cơm / Món thịt', value: MEDIA_IMAGES.dishMeat },
  { label: 'Tráng miệng / Trà', value: MEDIA_IMAGES.dishDessert },
];

export function TablesMenuPage() {
  const { db, authUser, saveTable, saveMenuItem } = useApp();
  const [tab, setTab] = useState('tables'); // 'tables' | 'menu'
  const [editingTable, setEditingTable] = useState(null);
  const [editingDish, setEditingDish] = useState(null);

  // Chỉ Admin mới được phép truy cập Quản lý bàn & Menu
  if (authUser?.username !== 'admin' || authUser?.role !== USER_ROLES.ADMIN) {
    return <Navigate to="/admin" replace />;
  }

  const areaMap = Object.fromEntries(db.areas.map((a) => [a.id, a.name]));
  const catMap = Object.fromEntries(db.menuCategories.map((c) => [c.id, c.name]));

  const handleSaveTable = (e) => {
    e.preventDefault();
    const res = saveTable(editingTable);
    if (res.ok) setEditingTable(null);
  };

  const handleSaveDish = (e) => {
    e.preventDefault();
    const res = saveMenuItem(editingDish);
    if (res.ok) setEditingDish(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#29231D]">
            Quản lý Bàn & Thực đơn
          </h1>
          <p className="text-xs text-[#493428]/75 mt-0.5">
            Thêm, sửa thông tin bàn ăn, món ăn và giá món; thay đổi được đồng bộ ngay cho khách hàng.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setTab('tables')}
            className={`px-4 py-2 text-xs font-bold border ${
              tab === 'tables'
                ? 'bg-[#29231D] text-white border-[#29231D]'
                : 'bg-[#FFFDF7] text-[#493428] border-[#D8CBB8]'
            }`}
          >
            Danh sách Bàn ({db.tables.length})
          </button>
          <button
            onClick={() => setTab('menu')}
            className={`px-4 py-2 text-xs font-bold border ${
              tab === 'menu'
                ? 'bg-[#29231D] text-white border-[#29231D]'
                : 'bg-[#FFFDF7] text-[#493428] border-[#D8CBB8]'
            }`}
          >
            Thực đơn & Giá ({db.menuItems.length})
          </button>
        </div>
      </div>

      {/* TAB 1: TABLES */}
      {tab === 'tables' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              onClick={() =>
                setEditingTable({
                  code: '',
                  areaId: db.areas[0]?.id || '',
                  capacity: 4,
                  isLocked: false,
                })
              }
              className="px-4 py-2 bg-[#A4412A] hover:bg-[#86321E] text-white text-xs font-bold inline-flex items-center gap-1"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm bàn mới</span>
            </button>
          </div>

          <div className="bg-[#FFFDF7] border border-[#E2D6C3] overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8F3E8] border-b border-[#E2D6C3] uppercase text-[#493428]">
                <tr>
                  <th className="py-3 px-4">Mã bàn</th>
                  <th className="py-3 px-4">Khu vực</th>
                  <th className="py-3 px-4 text-center">Sức chứa</th>
                  <th className="py-3 px-4">Trạng thái</th>
                  <th className="py-3 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE0CE]">
                {db.tables.map((t) => (
                  <tr key={t.id} className="hover:bg-[#F8F3E8]/60">
                    <td className="py-3 px-4 font-bold text-[#29231D]">{t.code}</td>
                    <td className="py-3 px-4">{areaMap[t.areaId] || '—'}</td>
                    <td className="py-3 px-4 text-center font-bold">{t.capacity} chỗ</td>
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
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => setEditingTable(t)}
                        className="px-3 py-1 border border-[#D8CBB8] hover:bg-[#F8F3E8] font-semibold inline-flex items-center gap-1"
                      >
                        <Edit2 className="w-3 h-3" />
                        <span>Sửa</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: MENU ITEMS */}
      {tab === 'menu' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              onClick={() =>
                setEditingDish({
                  name: '',
                  categoryId: db.menuCategories[0]?.id || '',
                  price: 85000,
                  unit: 'Phần',
                  description: '',
                  image: MEDIA_IMAGES.dishBanhXeo,
                  isAvailable: true,
                })
              }
              className="px-4 py-2 bg-[#A4412A] hover:bg-[#86321E] text-white text-xs font-bold inline-flex items-center gap-1"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm món mới</span>
            </button>
          </div>

          <div className="bg-[#FFFDF7] border border-[#E2D6C3] overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8F3E8] border-b border-[#E2D6C3] uppercase text-[#493428]">
                <tr>
                  <th className="py-3 px-4">Món ăn</th>
                  <th className="py-3 px-4">Danh mục</th>
                  <th className="py-3 px-4">Giá bán</th>
                  <th className="py-3 px-4">Trạng thái</th>
                  <th className="py-3 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE0CE]">
                {db.menuItems.map((m) => (
                  <tr key={m.id} className="hover:bg-[#F8F3E8]/60">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={m.image}
                          alt={m.name}
                          className="w-10 h-10 object-cover border border-[#EAE0CE] shrink-0"
                        />
                        <div>
                          <p className="font-bold text-[#29231D]">{m.name}</p>
                          <p className="text-[11px] text-[#493428]/70 line-clamp-1">{m.description}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">{catMap[m.categoryId] || '—'}</td>
                    <td className="py-3 px-4 font-bold text-[#A4412A] whitespace-nowrap">
                      {formatVND(m.price)} / {m.unit}
                    </td>
                    <td className="py-3 px-4">
                      {m.isAvailable ? (
                        <span className="px-2 py-0.5 bg-[#354D37]/15 text-[#354D37] font-semibold">
                          Đang bán
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 bg-stone-200 text-stone-600 font-semibold">
                          Tạm hết
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => setEditingDish(m)}
                        className="px-3 py-1 border border-[#D8CBB8] hover:bg-[#F8F3E8] font-semibold inline-flex items-center gap-1"
                      >
                        <Edit2 className="w-3 h-3" />
                        <span>Sửa món / Giá</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal: Add/Edit Table */}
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
                  placeholder="A05"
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
                  onChange={(e) =>
                    setEditingTable({ ...editingTable, capacity: Number(e.target.value) })
                  }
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
            <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={editingTable.isLocked}
                onChange={(e) => setEditingTable({ ...editingTable, isLocked: e.target.checked })}
                className="accent-[#A4412A]"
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
              <button type="submit" className="px-5 py-2 bg-[#A4412A] text-white text-xs font-bold">
                Lưu bàn
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal: Add/Edit Dish */}
      {editingDish && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setEditingDish(null)}
        >
          <form
            onSubmit={handleSaveDish}
            onClick={(e) => e.stopPropagation()}
            className="bg-[#FFFDF7] border border-[#D8CBB8] max-w-md w-full p-6 space-y-3 text-sm"
          >
            <h3 className="font-serif text-xl font-bold">
              {editingDish.id ? 'Chỉnh sửa món ăn & giá' : 'Thêm món ăn mới'}
            </h3>
            <div>
              <label className="block text-xs font-semibold mb-1">Tên món ăn *</label>
              <input
                required
                value={editingDish.name}
                onChange={(e) => setEditingDish({ ...editingDish, name: e.target.value })}
                className="w-full px-3 py-2 bg-[#F8F3E8] border border-[#D8CBB8]"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Danh mục</label>
                <select
                  value={editingDish.categoryId}
                  onChange={(e) => setEditingDish({ ...editingDish, categoryId: e.target.value })}
                  className="w-full px-3 py-2 bg-[#F8F3E8] border border-[#D8CBB8]"
                >
                  {db.menuCategories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Giá món (VNĐ) *</label>
                <input
                  type="number"
                  min={1000}
                  step={1000}
                  required
                  value={editingDish.price}
                  onChange={(e) => setEditingDish({ ...editingDish, price: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-[#F8F3E8] border border-[#D8CBB8]"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Đơn vị</label>
                <input
                  value={editingDish.unit}
                  onChange={(e) => setEditingDish({ ...editingDish, unit: e.target.value })}
                  placeholder="Phần / Tô / Đĩa"
                  className="w-full px-3 py-2 bg-[#F8F3E8] border border-[#D8CBB8]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Ảnh minh họa</label>
                <select
                  value={editingDish.image}
                  onChange={(e) => setEditingDish({ ...editingDish, image: e.target.value })}
                  className="w-full px-3 py-2 bg-[#F8F3E8] border border-[#D8CBB8]"
                >
                  {IMAGE_CHOICES.map((img) => (
                    <option key={img.value} value={img.value}>
                      {img.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Mô tả ngắn</label>
              <textarea
                rows={2}
                value={editingDish.description}
                onChange={(e) => setEditingDish({ ...editingDish, description: e.target.value })}
                className="w-full px-3 py-2 bg-[#F8F3E8] border border-[#D8CBB8]"
              />
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={editingDish.isAvailable}
                onChange={(e) => setEditingDish({ ...editingDish, isAvailable: e.target.checked })}
                className="accent-[#A4412A]"
              />
              <span>Hiển thị trên thực đơn (Đang bán)</span>
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingDish(null)}
                className="px-4 py-2 border border-[#D8CBB8] text-xs font-semibold"
              >
                Hủy
              </button>
              <button type="submit" className="px-5 py-2 bg-[#A4412A] text-white text-xs font-bold">
                Lưu món
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
