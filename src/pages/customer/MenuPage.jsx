import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Plus, Minus, CalendarCheck, ArrowRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatVND } from '../../utils/dateUtils';
import { EmptyState } from '../../components/common/EmptyState';

export function MenuPage() {
  const { db, preOrderDraft, addPreOrderDish, updatePreOrderQty, notify } = useApp();

  const [selectedCat, setSelectedCat] = useState('all');
  const [search, setSearch] = useState('');

  const availableItems = useMemo(
    () => db.menuItems.filter((m) => m.isAvailable),
    [db.menuItems]
  );

  const catMap = useMemo(
    () => Object.fromEntries(db.menuCategories.map((c) => [c.id, c.name])),
    [db.menuCategories]
  );

  const filtered = useMemo(() => {
    return availableItems.filter((item) => {
      if (selectedCat !== 'all' && item.categoryId !== selectedCat) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        if (!item.name.toLowerCase().includes(q) && !item.description.toLowerCase().includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [availableItems, selectedCat, search]);

  const getDraftQty = (id) => preOrderDraft.find((i) => i.menuItemId === id)?.quantity || 0;
  const draftCount = preOrderDraft.reduce((s, i) => s + i.quantity, 0);
  const draftTotal = preOrderDraft.reduce((s, i) => s + i.price * i.quantity, 0);

  return (
    <div className="pt-20 bg-[#F7F3EA]">
      {/* Editorial Header inspired by nhahanggom.vn/thuc-don */}
      <section className="bg-[#1B0D0E] text-[#FFFDF7] py-14 border-b border-[#D8B76E]/30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-xs uppercase tracking-[0.26em] text-[#D8B76E] font-semibold">
              Thực đơn GÔM · Đặc sản miền Trung
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-bold mt-2">
              Hương vị xứ Quảng{' '}
              <span className="italic text-[#E4C786]">trọn mâm cơm nhà</span>
            </h1>
            <p className="text-sm text-[#F8F3E8]/80 mt-3 max-w-2xl leading-relaxed">
              Khám phá {availableItems.length} món đặc sản miền Trung được chế biến từ nguyên liệu
              tươi ngon mỗi ngày. Bạn có thể chọn trước món yêu thích để đính kèm khi bấm{' '}
              <strong className="text-[#E4C786]">Đặt bàn</strong>.
            </p>
          </div>

          <Link
            to="/dat-ban"
            className="shrink-0 px-6 py-3.5 rounded-full bg-[#D8B76E] hover:bg-[#C4A156] text-[#1B0D0E] text-xs font-bold uppercase tracking-[0.16em] inline-flex items-center gap-2 transition"
          >
            <CalendarCheck className="w-4 h-4" />
            <span>
              {draftCount > 0 ? `Đặt bàn kèm ${draftCount} món` : 'Đặt bàn ngay'}
            </span>
          </Link>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-7">
        {/* Search & 7 Categories Bar */}
        <div className="bg-[#FFFDF7] border border-[#E2D6C3] p-4 sm:p-5 space-y-4">
          <div className="relative max-w-xl">
            <Search className="w-4 h-4 text-[#493428]/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm món ăn (bánh xèo, cao lầu, mì Quảng, canh chua...)"
              className="w-full pl-10 pr-4 py-2.5 bg-[#F8F3E8] border border-[#D8CBB8] text-sm focus:outline-none focus:border-[#A4412A]"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedCat('all')}
              className={`px-3.5 py-1.5 text-xs font-semibold border transition ${
                selectedCat === 'all'
                  ? 'bg-[#5D161A] text-white border-[#5D161A]'
                  : 'bg-[#F7F3EA] text-[#493428] border-[#D8CBB8] hover:border-[#5D161A]'
              }`}
            >
              Tất cả ({availableItems.length})
            </button>
            {db.menuCategories.map((c) => {
              const count = availableItems.filter((m) => m.categoryId === c.id).length;
              return (
                <button
                  key={c.id}
                  onClick={() => setSelectedCat(c.id)}
                  className={`px-3.5 py-1.5 text-xs font-semibold border transition ${
                    selectedCat === c.id
                      ? 'bg-[#A4412A] text-white border-[#A4412A]'
                      : 'bg-[#F8F3E8] text-[#493428] border-[#D8CBB8] hover:border-[#A4412A]'
                  }`}
                >
                  {c.name} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {/* Dish Grid */}
        {filtered.length === 0 ? (
          <EmptyState
            title="Không tìm thấy món ăn phù hợp"
            description="Thử tìm với từ khóa khác hoặc chọn lại danh mục."
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((dish) => {
              const qty = getDraftQty(dish.id);
              return (
                <article
                  key={dish.id}
                  className="bg-[#FFFDF7] border border-[#E2D6C3] overflow-hidden flex flex-col group"
                >
                  <div className="relative h-52 bg-[#29231D] overflow-hidden">
                    <img
                      src={dish.image}
                      alt={dish.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                    <span className="absolute bottom-3 right-3 px-3 py-1 bg-[#29231D]/90 text-[#E4C786] text-sm font-bold">
                      {formatVND(dish.price)}
                    </span>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-[#A4412A] font-semibold">
                        {catMap[dish.categoryId]}
                      </p>
                      <h2 className="font-serif text-xl font-bold text-[#29231D] mt-1">
                        {dish.name}
                      </h2>
                      <p className="text-xs text-[#493428]/80 mt-2 leading-relaxed">
                        {dish.description}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-[#EAE0CE] flex items-center justify-between">
                      <span className="text-xs text-[#493428]/70">Đơn vị: {dish.unit}</span>

                      {qty === 0 ? (
                        <button
                          onClick={() => {
                            addPreOrderDish(dish);
                            notify(`Đã chọn trước "${dish.name}" để đính kèm khi đặt bàn.`, 'success');
                          }}
                          className="px-3 py-1.5 border border-[#A4412A] text-[#A4412A] hover:bg-[#A4412A] hover:text-white text-xs font-semibold inline-flex items-center gap-1 transition"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Chọn kèm đặt bàn</span>
                        </button>
                      ) : (
                        <div className="inline-flex items-center border border-[#A4412A] bg-[#F8F3E8]">
                          <button
                            onClick={() => updatePreOrderQty(dish.id, -1)}
                            className="px-2.5 py-1 text-[#A4412A] hover:bg-[#A4412A] hover:text-white"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-3 text-xs font-bold">{qty}</span>
                          <button
                            onClick={() => updatePreOrderQty(dish.id, 1)}
                            className="px-2.5 py-1 text-[#A4412A] hover:bg-[#A4412A] hover:text-white"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Bottom Floating Bar if user selected dishes from Menu */}
      {draftCount > 0 && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100vw-2rem)] max-w-xl bg-[#29231D] text-[#FFFDF7] border border-[#C49A60]/60 shadow-2xl px-5 py-3 flex items-center justify-between gap-4">
          <div className="text-xs sm:text-sm">
            <p className="text-[#D8B76E] font-semibold">
              Đã chọn trước {draftCount} phần món ăn
            </p>
            <p className="font-bold">Tạm tính: {formatVND(draftTotal)}</p>
          </div>
          <Link
            to="/dat-ban"
            className="px-4 py-2.5 bg-[#A4412A] hover:bg-[#86321E] text-white text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 shrink-0"
          >
            <span>Đi tới Đặt bàn</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      )}
    </div>
  );
}
