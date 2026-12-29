import React, { useMemo, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Plus, Edit2, Trash2, Search } from 'lucide-react';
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

export function MenuManagePage() {
  const { db, authUser, saveMenuItem, deleteMenuItem, askConfirm } = useApp();
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [editingDish, setEditingDish] = useState(null);

  if (authUser?.role !== USER_ROLES.ADMIN) {
    return <Navigate to="/admin" replace />;
  }

  const catMap = Object.fromEntries(db.menuCategories.map((c) => [c.id, c.name]));

  const filtered = useMemo(() => {
    return db.menuItems.filter((m) => {
      if (catFilter !== 'all' && m.categoryId !== catFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        if (!m.name.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [db.menuItems, catFilter, search]);

  const handleSaveDish = (e) => {
    e.preventDefault();
    const res = saveMenuItem(editingDish);
    if (res.ok) setEditingDish(null);
  };

  const handleDelete = async (dish) => {
    const ok = await askConfirm({
      title: `Xóa món "${dish.name}"?`,
      message: 'Món ăn sẽ bị xóa khỏi thực đơn hiển thị với khách hàng.',
      confirmText: 'Xóa món',
      variant: 'danger',
    });
    if (ok) deleteMenuItem(dish.id);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#1B0D0E]">
            Quản lý thực đơn
          </h1>
          <span className="inline-flex items-center justify-center min-w-[2.2rem] h-8 px-2.5 bg-[#5D161A] text-[#FFFDF7] text-sm font-bold border border-[#D8B76E]/50">
            {filtered.length}
          </span>
        </div>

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
          className="px-4 py-2.5 bg-[#5D161A] hover:bg-[#471013] text-white text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4 text-[#D8B76E]" />
          <span>Thêm món mới</span>
        </button>
      </div>

      {/* Search & Category filter */}
      <div className="bg-[#FFFDF7] border border-[#E2D6C3] p-4 space-y-3 text-xs">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-[#493428]/50 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm tên món ăn..."
            className="w-full pl-9 pr-3 py-2 bg-[#F7F3EA] border border-[#D8CBB8]"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setCatFilter('all')}
            className={`px-3 py-1.5 border font-semibold ${
              catFilter === 'all'
                ? 'bg-[#5D161A] text-white border-[#5D161A]'
                : 'bg-[#F7F3EA] text-[#493428] border-[#D8CBB8]'
            }`}
          >
            Tất cả
          </button>
          {db.menuCategories.map((c) => (
            <button
              key={c.id}
              onClick={() => setCatFilter(c.id)}
              className={`px-3 py-1.5 border font-semibold ${
                catFilter === c.id
                  ? 'bg-[#5D161A] text-white border-[#5D161A]'
                  : 'bg-[#F7F3EA] text-[#493428] border-[#D8CBB8]'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-[#FFFDF7] border border-[#E2D6C3] overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#F7F3EA] border-b border-[#E2D6C3] uppercase text-[#493428]">
            <tr>
              <th className="py-3 px-4">Món ăn</th>
              <th className="py-3 px-4">Danh mục</th>
              <th className="py-3 px-4">Giá món</th>
              <th className="py-3 px-4">Trạng thái</th>
              <th className="py-3 px-4 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EAE0CE]">
            {filtered.map((m) => (
              <tr key={m.id} className="hover:bg-[#F7F3EA]/60">
                <td className="py-3 px-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={m.image}
                      alt={m.name}
                      className="w-10 h-10 object-cover border border-[#EAE0CE] shrink-0"
                    />
                    <div>
                      <p className="font-bold text-[#1B0D0E]">{m.name}</p>
                      <p className="text-[11px] text-[#493428]/70 line-clamp-1">{m.description}</p>
                    </div>
                  </div>
                </td>
                <td className="py-3 px-4">{catMap[m.categoryId] || '—'}</td>
                <td className="py-3 px-4 font-bold text-[#5D161A] whitespace-nowrap">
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
                <td className="py-3 px-4 text-right whitespace-nowrap space-x-1.5">
                  <button
                    onClick={() => setEditingDish(m)}
                    className="px-2.5 py-1 border border-[#D8CBB8] hover:bg-[#F7F3EA] font-semibold inline-flex items-center gap-1"
                  >
                    <Edit2 className="w-3 h-3" />
                    <span>Sửa / Đổi giá</span>
                  </button>
                  <button
                    onClick={() => handleDelete(m)}
                    className="px-2.5 py-1 border border-rose-500 text-rose-700 hover:bg-rose-600 hover:text-white font-semibold inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Xóa</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal Thêm / Sửa món */}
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
              {editingDish.id ? 'Sửa món ăn & Thay đổi giá' : 'Thêm món ăn mới'}
            </h3>
            <div>
              <label className="block text-xs font-semibold mb-1">Tên món ăn *</label>
              <input
                required
                value={editingDish.name}
                onChange={(e) => setEditingDish({ ...editingDish, name: e.target.value })}
                className="w-full px-3 py-2 bg-[#F7F3EA] border border-[#D8CBB8]"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Danh mục</label>
                <select
                  value={editingDish.categoryId}
                  onChange={(e) => setEditingDish({ ...editingDish, categoryId: e.target.value })}
                  className="w-full px-3 py-2 bg-[#F7F3EA] border border-[#D8CBB8]"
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
                  className="w-full px-3 py-2 bg-[#F7F3EA] border border-[#D8CBB8]"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Đơn vị</label>
                <input
                  value={editingDish.unit}
                  onChange={(e) => setEditingDish({ ...editingDish, unit: e.target.value })}
                  className="w-full px-3 py-2 bg-[#F7F3EA] border border-[#D8CBB8]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Ảnh minh họa</label>
                <select
                  value={editingDish.image}
                  onChange={(e) => setEditingDish({ ...editingDish, image: e.target.value })}
                  className="w-full px-3 py-2 bg-[#F7F3EA] border border-[#D8CBB8]"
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
                className="w-full px-3 py-2 bg-[#F7F3EA] border border-[#D8CBB8]"
              />
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={editingDish.isAvailable}
                onChange={(e) => setEditingDish({ ...editingDish, isAvailable: e.target.checked })}
                className="accent-[#5D161A]"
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
              <button type="submit" className="px-5 py-2 bg-[#5D161A] text-white text-xs font-bold">
                Lưu món
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
