import React, { useMemo, useState } from 'react';
import {
  UtensilsCrossed,
  Plus,
  Minus,
  Trash2,
  X,
  Search,
  ChevronDown,
  Clock,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ORDER_ITEM_STATUS, ORDER_ITEM_STATUS_META } from '../../data/constants';
import { EmptyState } from '../../components/common/EmptyState';
import { formatDateTimeVN, formatVND } from '../../utils/dateUtils';

const TYPE_TABS = [
  { id: 'all', label: 'Tất cả đơn' },
  { id: 'dine_in', label: 'Order tại bàn' },
  { id: 'preorder', label: 'Món đặt trước' },
];

export function OrdersPage() {
  const { db, createOrder, updateOrderItemStatus, notify } = useApp();

  const [typeFilter, setTypeFilter] = useState('all');
  const [tableFilter, setTableFilter] = useState('all');
  const [tableMenuOpen, setTableMenuOpen] = useState(false);

  // Modal tạo order trực tiếp tại bàn (do nhân viên thực hiện)
  const [createOpen, setCreateOpen] = useState(false);
  const [orderTableId, setOrderTableId] = useState('');
  const [dishSearch, setDishSearch] = useState('');
  const [dishCat, setDishCat] = useState('all');
  const [draftItems, setDraftItems] = useState([]);
  const [orderNote, setOrderNote] = useState('');

  const tableMap = useMemo(
    () => Object.fromEntries(db.tables.map((t) => [t.id, t])),
    [db.tables]
  );
  const areaMap = useMemo(
    () => Object.fromEntries(db.areas.map((a) => [a.id, a.name])),
    [db.areas]
  );
  const activeTables = useMemo(() => db.tables.filter((t) => !t.isLocked), [db.tables]);

  const filteredOrders = useMemo(() => {
    return db.orders.filter((o) => {
      const normalizedType = o.orderType || (o.bookingCode ? 'preorder' : 'dine_in');
      if (typeFilter !== 'all' && normalizedType !== typeFilter) return false;
      if (tableFilter !== 'all' && o.tableId !== tableFilter) return false;
      return true;
    });
  }, [db.orders, typeFilter, tableFilter]);

  const pickerDishes = useMemo(() => {
    return db.menuItems.filter((m) => {
      if (!m.isAvailable) return false;
      if (dishCat !== 'all' && m.categoryId !== dishCat) return false;
      if (dishSearch.trim()) {
        const q = dishSearch.trim().toLowerCase();
        if (!m.name.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [db.menuItems, dishCat, dishSearch]);

  const addDraftDish = (dish) => {
    setDraftItems((prev) => {
      const idx = prev.findIndex((i) => i.menuItemId === dish.id);
      if (idx >= 0) {
        return prev.map((i, k) => (k === idx ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [...prev, { menuItemId: dish.id, name: dish.name, price: dish.price, quantity: 1 }];
    });
  };

  const updateDraftQty = (menuItemId, delta) => {
    setDraftItems((prev) =>
      prev
        .map((i) => (i.menuItemId === menuItemId ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    );
  };

  const draftTotal = draftItems.reduce((s, i) => s + i.price * i.quantity, 0);

  const handleSubmitOrder = (e) => {
    e.preventDefault();
    if (!orderTableId) {
      notify('Vui lòng chọn bàn cho đơn gọi món.', 'error');
      return;
    }
    if (draftItems.length === 0) {
      notify('Vui lòng chọn ít nhất một món ăn.', 'error');
      return;
    }
    const res = createOrder({
      tableId: orderTableId,
      items: draftItems,
      customerNote: orderNote,
    });
    if (res.ok) {
      setCreateOpen(false);
      setOrderTableId('');
      setDraftItems([]);
      setOrderNote('');
      setDishSearch('');
      setDishCat('all');
    }
  };

  const currentTableFilterLabel =
    tableFilter === 'all'
      ? 'Tất cả các bàn'
      : `Bàn ${tableMap[tableFilter]?.code || ''} (${areaMap[tableMap[tableFilter]?.areaId] || ''})`;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#1B0D0E]">
            Quản lý gọi món
          </h1>
          <span className="inline-flex items-center justify-center min-w-[2.2rem] h-8 px-2.5 bg-[#5D161A] text-[#FFFDF7] text-sm font-bold border border-[#D8B76E]/50">
            {filteredOrders.length}
          </span>
        </div>

        <button
          onClick={() => setCreateOpen(true)}
          className="px-4 py-2.5 bg-[#5D161A] hover:bg-[#471013] text-[#FFFDF7] text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 transition shadow-sm"
        >
          <Plus className="w-4 h-4 text-[#D8B76E]" />
          <span>Tạo order tại bàn</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-[#FFFDF7] border border-[#E2D6C3] p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap gap-1.5">
          {TYPE_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTypeFilter(t.id)}
              className={`px-3.5 py-2 border font-semibold transition ${
                typeFilter === t.id
                  ? 'bg-[#5D161A] text-white border-[#5D161A]'
                  : 'bg-[#F7F3EA] text-[#493428] border-[#D8CBB8] hover:bg-[#EAE0CE]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Custom Table Dropdown (no checkmark) */}
        <div className="relative min-w-[220px]">
          <button
            type="button"
            onClick={() => setTableMenuOpen((v) => !v)}
            className="w-full px-3 py-2 bg-[#F7F3EA] border border-[#D8CBB8] flex items-center justify-between font-medium text-[#1B0D0E]"
          >
            <span className="truncate">{currentTableFilterLabel}</span>
            <ChevronDown className="w-4 h-4 text-[#493428]/70 shrink-0 ml-2" />
          </button>
          {tableMenuOpen && (
            <>
              <div className="fixed inset-0 z-30" onClick={() => setTableMenuOpen(false)} />
              <div className="absolute right-0 left-0 mt-1 bg-[#FFFDF7] border border-[#D8CBB8] shadow-lg z-40 max-h-64 overflow-y-auto py-1">
                <button
                  type="button"
                  onClick={() => {
                    setTableFilter('all');
                    setTableMenuOpen(false);
                  }}
                  className={`w-full text-left px-3.5 py-2 ${
                    tableFilter === 'all'
                      ? 'bg-[#E5DAC8] text-[#1B0D0E] font-bold'
                      : 'text-[#493428] hover:bg-[#F7F3EA]'
                  }`}
                >
                  Tất cả các bàn
                </button>
                {db.tables.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setTableFilter(t.id);
                      setTableMenuOpen(false);
                    }}
                    className={`w-full text-left px-3.5 py-2 ${
                      tableFilter === t.id
                        ? 'bg-[#E5DAC8] text-[#1B0D0E] font-bold'
                        : 'text-[#493428] hover:bg-[#F7F3EA]'
                    }`}
                  >
                    Bàn {t.code} ({areaMap[t.areaId]})
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Orders Grid */}
      {filteredOrders.length === 0 ? (
        <EmptyState
          icon={UtensilsCrossed}
          title="Chưa có đơn gọi món nào"
          description="Nhấn 'Tạo order tại bàn' khi khách gọi món trực tiếp, hoặc xác nhận lượt đặt bàn có đính kèm món đặt trước."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filteredOrders.map((order) => {
            const table = tableMap[order.tableId];
            const total = order.items.reduce((s, i) => s + i.price * i.quantity, 0);
            const isPreorder = order.orderType === 'preorder' || Boolean(order.bookingCode);

            return (
              <div
                key={order.id}
                className="bg-[#FFFDF7] border border-[#D8CBB8] p-5 flex flex-col justify-between space-y-4 shadow-sm"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#EAE0CE]">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-1 bg-[#5D161A] text-white text-xs font-bold">
                          Bàn {table?.code || order.tableId}
                        </span>
                        <span className="font-serif font-bold text-base text-[#1B0D0E]">
                          {order.orderCode}
                        </span>
                        {isPreorder ? (
                          <span className="px-2 py-0.5 bg-amber-100 border border-amber-300 text-amber-900 text-[10px] font-bold">
                            Đặt món trước · {order.bookingCode}
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 bg-[#354D37]/15 border border-[#354D37]/30 text-[#354D37] text-[10px] font-bold">
                            Order tại bàn
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-[#493428]/75 mt-1.5 flex flex-wrap items-center gap-2">
                        <span>{table ? areaMap[table.areaId] : ''}</span>
                        <span>·</span>
                        <span>Tạo lúc {formatDateTimeVN(order.createdAt)}</span>
                        {order.arrivalTime && (
                          <span className="inline-flex items-center gap-1 text-[#5D161A] font-semibold">
                            <Clock className="w-3 h-3" />
                            Giờ khách đến: {order.arrivalTime}
                          </span>
                        )}
                      </p>
                    </div>
                    <span className="font-serif text-lg font-bold text-[#5D161A] shrink-0">
                      {formatVND(total)}
                    </span>
                  </div>

                  {order.customerNote && (
                    <p className="mt-3 text-xs bg-amber-50 border border-amber-200 px-3 py-1.5 text-amber-950">
                      <strong>Ghi chú:</strong> {order.customerNote}
                    </p>
                  )}

                  <ul className="mt-3 divide-y divide-[#EAE0CE]">
                    {order.items.map((item) => {
                      const meta = ORDER_ITEM_STATUS_META[item.status];
                      return (
                        <li
                          key={item.id}
                          className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                        >
                          <div>
                            <p className="font-bold text-[#1B0D0E]">
                              {item.name} × <span className="text-[#5D161A]">{item.quantity}</span>
                            </p>
                            <p className="text-[#493428]/70">
                              {formatVND(item.price * item.quantity)}
                            </p>
                          </div>

                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className={`px-2 py-0.5 text-[11px] font-semibold border ${meta.color}`}>
                              {meta.label}
                            </span>

                            {item.status !== ORDER_ITEM_STATUS.PREPARING &&
                              item.status !== ORDER_ITEM_STATUS.SERVED && (
                                <button
                                  onClick={() =>
                                    updateOrderItemStatus(
                                      order.id,
                                      item.id,
                                      ORDER_ITEM_STATUS.PREPARING
                                    )
                                  }
                                  className="px-2.5 py-1 bg-sky-700 hover:bg-sky-800 text-white font-semibold"
                                >
                                  Đang chuẩn bị
                                </button>
                              )}

                            {item.status !== ORDER_ITEM_STATUS.SERVED && (
                              <button
                                onClick={() =>
                                  updateOrderItemStatus(
                                    order.id,
                                    item.id,
                                    ORDER_ITEM_STATUS.SERVED
                                  )
                                }
                                className="px-2.5 py-1 bg-[#354D37] hover:bg-[#243B26] text-white font-semibold"
                              >
                                Đã phục vụ
                              </button>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Nhân viên Tạo Order trực tiếp tại bàn */}
      {createOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          onClick={() => setCreateOpen(false)}
        >
          <form
            onSubmit={handleSubmitOrder}
            onClick={(e) => e.stopPropagation()}
            className="bg-[#FFFDF7] border border-[#D8CBB8] max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden"
          >
            <div className="px-6 py-4 bg-[#1B0D0E] text-[#FFFDF7] flex items-center justify-between">
              <div>
                <h2 className="font-serif text-xl font-bold">Tạo order tại bàn (Nhân viên)</h2>
                <p className="text-xs text-[#D8B76E]">
                  Ghi nhận món khách gọi trực tiếp tại bàn và chuyển xuống bếp
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="text-white/75 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 text-xs">
              {/* Chọn bàn bắt buộc */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold uppercase tracking-wider text-[#493428] mb-1">
                    Chọn bàn *
                  </label>
                  <select
                    required
                    value={orderTableId}
                    onChange={(e) => setOrderTableId(e.target.value)}
                    className="w-full px-3 py-2.5 bg-[#F7F3EA] border border-[#D8CBB8] text-sm font-semibold"
                  >
                    <option value="">— Chọn bàn đang phục vụ —</option>
                    {activeTables.map((t) => (
                      <option key={t.id} value={t.id}>
                        Bàn {t.code} ({areaMap[t.areaId]} · {t.capacity} chỗ)
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold uppercase tracking-wider text-[#493428] mb-1">
                    Ghi chú cho bếp (tùy chọn)
                  </label>
                  <input
                    type="text"
                    value={orderNote}
                    onChange={(e) => setOrderNote(e.target.value)}
                    placeholder="Ví dụ: Ít cay, lên món sớm..."
                    className="w-full px-3 py-2.5 bg-[#F7F3EA] border border-[#D8CBB8] text-sm"
                  />
                </div>
              </div>

              {/* Tìm kiếm & Lọc món */}
              <div className="space-y-2.5">
                <div className="relative">
                  <Search className="w-4 h-4 text-[#493428]/50 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={dishSearch}
                    onChange={(e) => setDishSearch(e.target.value)}
                    placeholder="Tìm nhanh tên món..."
                    className="w-full pl-9 pr-3 py-2 bg-[#F7F3EA] border border-[#D8CBB8]"
                  />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setDishCat('all')}
                    className={`px-2.5 py-1 border font-semibold ${
                      dishCat === 'all'
                        ? 'bg-[#5D161A] text-white border-[#5D161A]'
                        : 'bg-[#F7F3EA] text-[#493428] border-[#D8CBB8]'
                    }`}
                  >
                    Tất cả
                  </button>
                  {db.menuCategories.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setDishCat(c.id)}
                      className={`px-2.5 py-1 border font-semibold ${
                        dishCat === c.id
                          ? 'bg-[#5D161A] text-white border-[#5D161A]'
                          : 'bg-[#F7F3EA] text-[#493428] border-[#D8CBB8]'
                      }`}
                    >
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Danh sách món để chọn */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-56 overflow-y-auto pr-1">
                {pickerDishes.map((dish) => {
                  const qty = draftItems.find((i) => i.menuItemId === dish.id)?.quantity || 0;
                  return (
                    <div
                      key={dish.id}
                      className="p-2.5 border border-[#EAE0CE] bg-white flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="font-bold text-[#1B0D0E] truncate">{dish.name}</p>
                        <p className="text-[#5D161A] font-semibold">{formatVND(dish.price)}</p>
                      </div>
                      {qty === 0 ? (
                        <button
                          type="button"
                          onClick={() => addDraftDish(dish)}
                          className="shrink-0 px-2.5 py-1 bg-[#F7F3EA] hover:bg-[#5D161A] hover:text-white border border-[#D8CBB8] font-semibold"
                        >
                          + Thêm
                        </button>
                      ) : (
                        <div className="inline-flex items-center border border-[#5D161A] bg-[#F7F3EA] shrink-0">
                          <button
                            type="button"
                            onClick={() => updateDraftQty(dish.id, -1)}
                            className="px-2 py-1 text-[#5D161A]"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2 font-bold">{qty}</span>
                          <button
                            type="button"
                            onClick={() => updateDraftQty(dish.id, 1)}
                            className="px-2 py-1 text-[#5D161A]"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Tóm tắt món đã chọn */}
              {draftItems.length > 0 && (
                <div className="p-3.5 bg-[#F7F3EA] border border-[#D8CBB8] space-y-1.5">
                  <div className="flex justify-between font-bold text-[#1B0D0E]">
                    <span>Món trong order ({draftItems.reduce((s, i) => s + i.quantity, 0)} phần)</span>
                    <span className="text-[#5D161A]">{formatVND(draftTotal)}</span>
                  </div>
                  <ul className="divide-y divide-[#EAE0CE]">
                    {draftItems.map((i) => (
                      <li key={i.menuItemId} className="py-1 flex items-center justify-between gap-2">
                        <span>
                          {i.name} × <strong>{i.quantity}</strong>
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setDraftItems((prev) => prev.filter((x) => x.menuItemId !== i.menuItemId))
                          }
                          className="text-[#493428]/60 hover:text-rose-700"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="px-6 py-4 bg-[#F7F3EA] border-t border-[#D8CBB8] flex items-center justify-between">
              <span className="text-xs font-bold text-[#1B0D0E]">
                Tổng cộng: <span className="text-base text-[#5D161A]">{formatVND(draftTotal)}</span>
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="px-4 py-2 border border-[#D8CBB8] text-xs font-semibold"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={!orderTableId || draftItems.length === 0}
                  className="px-5 py-2 bg-[#5D161A] hover:bg-[#471013] disabled:opacity-45 text-white text-xs font-bold uppercase tracking-wider"
                >
                  Gửi order xuống bếp
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
