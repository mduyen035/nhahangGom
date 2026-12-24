import React, { useMemo, useState } from 'react';
import {
  Search,
  Plus,
  Minus,
  Trash2,
  Send,
  UtensilsCrossed,
  Clock,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ORDER_ITEM_STATUS_META } from '../../data/constants';
import { formatDateTimeVN, formatVND } from '../../utils/dateUtils';

export function OrderPage() {
  const { db, createOrder, notify } = useApp();

  const [selectedTableId, setSelectedTableId] = useState('');
  const [selectedCat, setSelectedCat] = useState('all');
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState([]);
  const [customerNote, setCustomerNote] = useState('');

  const activeTables = useMemo(() => db.tables.filter((t) => !t.isLocked), [db.tables]);
  const areaMap = useMemo(
    () => Object.fromEntries(db.areas.map((a) => [a.id, a.name])),
    [db.areas]
  );

  const filteredMenu = useMemo(() => {
    return db.menuItems.filter((item) => {
      if (!item.isAvailable) return false;
      if (selectedCat !== 'all' && item.categoryId !== selectedCat) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        if (!item.name.toLowerCase().includes(q) && !item.description.toLowerCase().includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [db.menuItems, selectedCat, search]);

  const addItem = (dish) => {
    setCart((prev) => {
      const found = prev.find((i) => i.menuItemId === dish.id);
      if (found) {
        return prev.map((i) =>
          i.menuItemId === dish.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [
        ...prev,
        { menuItemId: dish.id, name: dish.name, price: dish.price, quantity: 1 },
      ];
    });
  };

  const updateQty = (menuItemId, delta) => {
    setCart((prev) =>
      prev
        .map((i) => (i.menuItemId === menuItemId ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    );
  };

  const removeItem = (menuItemId) => {
    setCart((prev) => prev.filter((i) => i.menuItemId !== menuItemId));
  };

  const cartTotal = cart.reduce((s, i) => s + i.price * i.quantity, 0);

  const handleSendOrder = (e) => {
    e.preventDefault();
    if (!selectedTableId) {
      notify('Vui lòng chọn bàn trước khi gửi yêu cầu gọi món.', 'error');
      return;
    }
    if (cart.length === 0) {
      notify('Vui lòng chọn ít nhất một món ăn.', 'error');
      return;
    }
    const res = createOrder({
      tableId: selectedTableId,
      items: cart,
      customerNote,
    });
    if (res.ok) {
      setCart([]);
      setCustomerNote('');
    }
  };

  // Show live orders for the currently selected table
  const tableOrders = useMemo(() => {
    if (!selectedTableId) return [];
    return db.orders.filter((o) => o.tableId === selectedTableId);
  }, [db.orders, selectedTableId]);

  const selectedTableObj = db.tables.find((t) => t.id === selectedTableId);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Header + Required Table Selector */}
      <div className="bg-[#29231D] text-[#FFFDF7] p-6 sm:p-8 border border-[#C49A60]/40 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-[#D8B76E] font-semibold">
            Gọi món theo bàn · Thực đơn GÔM
          </p>
          <h1 className="font-serif text-3xl font-bold mt-1">
            Chọn món & Gửi yêu cầu tới bếp
          </h1>
          <p className="text-xs text-[#F8F3E8]/80 mt-1.5">
            Quy tắc bắt buộc: mỗi đơn gọi món phải gắn với một bàn cụ thể.
          </p>
        </div>

        <div className="w-full md:w-72">
          <label className="block text-[11px] uppercase tracking-wider text-[#D8B76E] font-semibold mb-1.5">
            Chọn bàn đang ngồi *
          </label>
          <select
            value={selectedTableId}
            onChange={(e) => setSelectedTableId(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-[#FFFDF7] text-[#29231D] text-sm font-semibold border border-[#D8B76E]"
          >
            <option value="">— Vui lòng chọn bàn —</option>
            {activeTables.map((t) => (
              <option key={t.id} value={t.id}>
                Bàn {t.code} ({areaMap[t.areaId]} · {t.capacity} chỗ)
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Menu */}
        <div className="lg:col-span-8 space-y-5">
          <div className="bg-[#FFFDF7] border border-[#E2D6C3] p-4 space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#493428]/50 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm món ăn (bánh xèo, cao lầu, mì Quảng...)"
                className="w-full pl-9 pr-3 py-2 bg-[#F8F3E8] border border-[#D8CBB8] text-sm"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={() => setSelectedCat('all')}
                className={`px-3 py-1.5 text-xs font-semibold border ${
                  selectedCat === 'all'
                    ? 'bg-[#A4412A] text-white border-[#A4412A]'
                    : 'bg-[#F8F3E8] text-[#493428] border-[#D8CBB8]'
                }`}
              >
                Tất cả
              </button>
              {db.menuCategories.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setSelectedCat(c.id)}
                  className={`px-3 py-1.5 text-xs font-semibold border ${
                    selectedCat === c.id
                      ? 'bg-[#A4412A] text-white border-[#A4412A]'
                      : 'bg-[#F8F3E8] text-[#493428] border-[#D8CBB8]'
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filteredMenu.map((dish) => {
              const inCart = cart.find((i) => i.menuItemId === dish.id);
              return (
                <div
                  key={dish.id}
                  className="bg-[#FFFDF7] border border-[#E2D6C3] overflow-hidden flex flex-col"
                >
                  <div className="relative h-40 bg-[#29231D]">
                    <img src={dish.image} alt={dish.name} className="w-full h-full object-cover" />
                    <span className="absolute bottom-2 right-2 px-2.5 py-0.5 bg-[#29231D]/90 text-[#E4C786] text-xs font-bold">
                      {formatVND(dish.price)}
                    </span>
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-serif text-base font-bold text-[#29231D]">{dish.name}</h3>
                      <p className="text-xs text-[#493428]/75 mt-1 line-clamp-2">{dish.description}</p>
                    </div>
                    <div className="mt-3 pt-3 border-t border-[#EAE0CE] flex justify-end">
                      {!inCart ? (
                        <button
                          onClick={() => addItem(dish)}
                          className="px-3.5 py-1.5 bg-[#A4412A] hover:bg-[#86321E] text-white text-xs font-semibold inline-flex items-center gap-1"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Chọn món</span>
                        </button>
                      ) : (
                        <div className="inline-flex items-center border border-[#A4412A] bg-[#F8F3E8]">
                          <button
                            onClick={() => updateQty(dish.id, -1)}
                            className="px-2.5 py-1 text-[#A4412A] hover:bg-[#A4412A] hover:text-white"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-3 text-xs font-bold">{inCart.quantity}</span>
                          <button
                            onClick={() => updateQty(dish.id, 1)}
                            className="px-2.5 py-1 text-[#A4412A] hover:bg-[#A4412A] hover:text-white"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Order Cart + Live Table Order Status */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-5">
          <form
            onSubmit={handleSendOrder}
            className="bg-[#FFFDF7] border border-[#D8CBB8] p-5 space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#EAE0CE]">
              <h2 className="font-serif text-xl font-bold text-[#29231D]">Phiếu gọi món</h2>
              <span className="text-xs font-bold px-2.5 py-1 bg-[#F8F3E8] border border-[#D8CBB8] text-[#A4412A]">
                {selectedTableObj ? `Bàn ${selectedTableObj.code}` : 'Chưa chọn bàn'}
              </span>
            </div>

            {cart.length === 0 ? (
              <div className="py-6 text-center text-xs text-[#493428]/70">
                <UtensilsCrossed className="w-7 h-7 text-[#C49A60] mx-auto mb-2" />
                Chọn món ở thực đơn bên trái để thêm vào phiếu gọi món.
              </div>
            ) : (
              <ul className="divide-y divide-[#EAE0CE] max-h-60 overflow-y-auto">
                {cart.map((item) => (
                  <li key={item.menuItemId} className="py-2 flex items-center justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <p className="font-semibold text-[#29231D] truncate">{item.name}</p>
                      <p className="text-[#A4412A] font-medium">
                        {formatVND(item.price * item.quantity)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => updateQty(item.menuItemId, -1)}
                        className="w-6 h-6 border border-[#D8CBB8] flex items-center justify-center"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-5 text-center font-bold">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.menuItemId, 1)}
                        className="w-6 h-6 border border-[#D8CBB8] flex items-center justify-center"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeItem(item.menuItemId)}
                        className="p-1 text-[#493428]/50 hover:text-[#A4412A]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <div>
              <label className="block text-xs font-semibold mb-1">Ghi chú món ăn (tùy chọn)</label>
              <input
                type="text"
                value={customerNote}
                onChange={(e) => setCustomerNote(e.target.value)}
                placeholder="Ví dụ: Ít cay, không hành..."
                className="w-full px-3 py-2 bg-[#F8F3E8] border border-[#D8CBB8] text-xs"
              />
            </div>

            <div className="pt-3 border-t border-[#EAE0CE] flex items-center justify-between">
              <span className="text-sm font-medium">Tổng tạm tính:</span>
              <span className="font-serif text-xl font-bold text-[#A4412A]">
                {formatVND(cartTotal)}
              </span>
            </div>

            <button
              type="submit"
              disabled={!selectedTableId || cart.length === 0}
              className="w-full py-3 bg-[#A4412A] hover:bg-[#86321E] disabled:opacity-45 text-white text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 transition"
            >
              <Send className="w-4 h-4" />
              <span>Gửi yêu cầu gọi món</span>
            </button>
          </form>

          {/* Live Orders Status for Selected Table */}
          {selectedTableObj && (
            <div className="bg-[#FFFDF7] border border-[#D8CBB8] p-5 space-y-3">
              <h3 className="font-serif text-base font-bold text-[#29231D] flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#A4412A]" />
                Trạng thái món đã gọi — Bàn {selectedTableObj.code}
              </h3>

              {tableOrders.length === 0 ? (
                <p className="text-xs text-[#493428]/70">
                  Bàn {selectedTableObj.code} chưa có đơn gọi món nào.
                </p>
              ) : (
                <div className="space-y-3">
                  {tableOrders.map((ord) => (
                    <div key={ord.id} className="p-3 bg-[#F8F3E8] border border-[#EAE0CE] space-y-2 text-xs">
                      <div className="flex justify-between font-bold text-[#29231D]">
                        <span>{ord.orderCode}</span>
                        <span className="font-normal text-[#493428]/70">
                          {formatDateTimeVN(ord.createdAt)}
                        </span>
                      </div>
                      <ul className="space-y-1.5">
                        {ord.items.map((it) => {
                          const meta = ORDER_ITEM_STATUS_META[it.status];
                          return (
                            <li key={it.id} className="flex items-center justify-between gap-2">
                              <span className="truncate">
                                {it.name} × <strong>{it.quantity}</strong>
                              </span>
                              <span className={`px-2 py-0.5 text-[10px] font-semibold border shrink-0 ${meta.color}`}>
                                {meta.label}
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
