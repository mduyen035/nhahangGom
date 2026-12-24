import React, { useMemo, useState } from 'react';
import { UtensilsCrossed } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ORDER_ITEM_STATUS, ORDER_ITEM_STATUS_META } from '../../data/constants';
import { EmptyState } from '../../components/common/EmptyState';
import { formatDateTimeVN, formatVND } from '../../utils/dateUtils';

export function OrdersPage() {
  const { db, updateOrderItemStatus } = useApp();
  const [tableFilter, setTableFilter] = useState('all');

  const tableMap = useMemo(
    () => Object.fromEntries(db.tables.map((t) => [t.id, t])),
    [db.tables]
  );
  const areaMap = useMemo(
    () => Object.fromEntries(db.areas.map((a) => [a.id, a.name])),
    [db.areas]
  );

  const filteredOrders = useMemo(() => {
    if (tableFilter === 'all') return db.orders;
    return db.orders.filter((o) => o.tableId === tableFilter);
  }, [db.orders, tableFilter]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#29231D]">
            Quản lý gọi món theo bàn ({filteredOrders.length} đơn)
          </h1>
          <p className="text-xs text-[#493428]/75 mt-0.5">
            Theo dõi đơn món gắn với từng bàn và cập nhật trạng thái món: Chờ chuẩn bị → Đang chuẩn bị → Đã phục vụ.
          </p>
        </div>

        <select
          value={tableFilter}
          onChange={(e) => setTableFilter(e.target.value)}
          className="px-3.5 py-2 bg-[#FFFDF7] border border-[#D8CBB8] text-xs font-semibold"
        >
          <option value="all">Tất cả các bàn</option>
          {db.tables.map((t) => (
            <option key={t.id} value={t.id}>
              Bàn {t.code} ({areaMap[t.areaId]})
            </option>
          ))}
        </select>
      </div>

      {filteredOrders.length === 0 ? (
        <EmptyState
          icon={UtensilsCrossed}
          title="Chưa có đơn gọi món nào"
          description="Khi khách hàng gửi yêu cầu gọi món từ trang Gọi món, đơn sẽ xuất hiện ngay tại đây."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filteredOrders.map((order) => {
            const table = tableMap[order.tableId];
            const total = order.items.reduce((s, i) => s + i.price * i.quantity, 0);

            return (
              <div
                key={order.id}
                className="bg-[#FFFDF7] border border-[#D8CBB8] p-5 flex flex-col justify-between space-y-4 shadow-sm"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#EAE0CE]">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-1 bg-[#A4412A] text-white text-xs font-bold">
                          Bàn {table?.code || order.tableId}
                        </span>
                        <span className="font-serif font-bold text-base text-[#29231D]">
                          {order.orderCode}
                        </span>
                        {order.bookingCode && (
                          <span className="px-2 py-0.5 bg-[#F8F3E8] border border-[#D8CBB8] text-[10px] font-semibold text-[#493428]">
                            Đặt trước: {order.bookingCode}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-[#493428]/70 mt-1">
                        {table ? `${areaMap[table.areaId]} · ` : ''}
                        Gửi lúc {formatDateTimeVN(order.createdAt)}
                      </p>
                    </div>
                    <span className="font-serif text-lg font-bold text-[#A4412A]">
                      {formatVND(total)}
                    </span>
                  </div>

                  {order.customerNote && (
                    <p className="mt-3 text-xs bg-amber-50 border border-amber-200 px-3 py-1.5 text-amber-950">
                      <strong>Ghi chú khách:</strong> {order.customerNote}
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
                            <p className="font-bold text-[#29231D]">
                              {item.name} × <span className="text-[#A4412A]">{item.quantity}</span>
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
    </div>
  );
}
