import { buildSeedDatabase } from '../data/seedData.js';
import { ORDER_ITEM_STATUS, RESERVATION_STATUS } from '../data/constants.js';
import { addMinutesToTime, generateBookingCode } from '../utils/dateUtils.js';
import { validateTableForReservation } from './businessRules.js';

const STORAGE_KEY = 'gom_restaurant_compact_db_v5';

export function loadDatabase() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seeded = buildSeedDatabase();
      saveDatabase(seeded);
      return seeded;
    }
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.version !== 2 || !Array.isArray(parsed.orders)) {
      const seeded = buildSeedDatabase();
      saveDatabase(seeded);
      return seeded;
    }
    return parsed;
  } catch {
    const seeded = buildSeedDatabase();
    saveDatabase(seeded);
    return seeded;
  }
}

export function saveDatabase(db) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  return db;
}

export function resetDatabase() {
  const seeded = buildSeedDatabase();
  saveDatabase(seeded);
  return seeded;
}

/**
 * Khách hàng tạo lượt đặt bàn mới (mặc định Chờ xác nhận),
 * có thể đính kèm danh sách món chọn trước (preOrderItems - tùy chọn).
 */
export function createReservationInDb(db, payload) {
  const durationMinutes = db.policy.defaultDurationMinutes || 90;
  const endTime = addMinutesToTime(payload.startTime, durationMinutes);
  const bookingCode = generateBookingCode(payload.date, db.reservations);

  const preOrderItems = Array.isArray(payload.preOrderItems)
    ? payload.preOrderItems.filter((i) => i.quantity > 0)
    : [];

  const newRes = {
    id: `res-${Date.now()}`,
    bookingCode,
    customerName: payload.customerName.trim(),
    customerPhone: payload.customerPhone.replace(/\s+/g, ''),
    date: payload.date,
    startTime: payload.startTime,
    endTime,
    durationMinutes,
    partySize: Number(payload.partySize),
    tableId: null,
    status: RESERVATION_STATUS.PENDING,
    note: (payload.note || '').trim(),
    preOrderItems,
    createdAt: new Date().toISOString(),
  };

  const nextDb = {
    ...db,
    reservations: [newRes, ...db.reservations],
  };
  saveDatabase(nextDb);
  return { ok: true, db: nextDb, reservation: newRes };
}

/**
 * Nhân viên xếp bàn & xác nhận lượt đặt (kiểm tra đủ chỗ + không trùng lịch).
 * Quy tắc cốt lõi: Nếu lượt đặt có đính kèm món, tự động tạo/cập nhật Đơn gọi món
 * gắn chặt với bàn vừa xếp (tableId)!
 */
export function confirmReservationInDb(db, reservationId, tableId) {
  const target = db.reservations.find((r) => r.id === reservationId);
  if (!target) return { ok: false, error: 'Không tìm thấy lượt đặt bàn.' };
  if (target.status === RESERVATION_STATUS.CANCELLED) {
    return { ok: false, error: 'Không thể xác nhận lượt đặt đã hủy.' };
  }

  const check = validateTableForReservation({
    tableId,
    date: target.date,
    startTime: target.startTime,
    durationMinutes: target.durationMinutes,
    partySize: target.partySize,
    tables: db.tables,
    reservations: db.reservations,
    excludeReservationId: target.id,
  });

  if (!check.ok) {
    return { ok: false, error: check.reason };
  }

  let nextOrders = [...db.orders];
  const preItems = target.preOrderItems || [];
  if (preItems.length > 0) {
    const existingOrderIdx = nextOrders.findIndex((o) => o.reservationId === target.id);
    if (existingOrderIdx >= 0) {
      // Nếu nhân viên đổi bàn cho lượt đặt đã có đơn món, cập nhật lại tableId của đơn
      nextOrders[existingOrderIdx] = {
        ...nextOrders[existingOrderIdx],
        tableId,
      };
    } else {
      const nextNum = nextOrders.length + 1;
      const newOrder = {
        id: `ord-${Date.now()}`,
        orderCode: `OM-${String(nextNum).padStart(3, '0')}`,
        orderType: 'preorder',
        tableId,
        reservationId: target.id,
        bookingCode: target.bookingCode,
        customerName: target.customerName,
        arrivalTime: `${target.date} · ${target.startTime}`,
        customerNote: target.note || '',
        createdAt: new Date().toISOString(),
        items: preItems.map((item, idx) => ({
          id: `oi-${Date.now()}-${idx}`,
          menuItemId: item.menuItemId,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          status: ORDER_ITEM_STATUS.PENDING,
        })),
      };
      nextOrders = [newOrder, ...nextOrders];
    }
  }

  const nextDb = {
    ...db,
    reservations: db.reservations.map((r) =>
      r.id === target.id
        ? { ...r, tableId, status: RESERVATION_STATUS.CONFIRMED }
        : r
    ),
    orders: nextOrders,
  };
  saveDatabase(nextDb);
  return { ok: true, db: nextDb };
}

/**
 * Nhân viên hủy lượt đặt bàn và giải phóng bàn.
 */
export function cancelReservationInDb(db, reservationId) {
  const target = db.reservations.find((r) => r.id === reservationId);
  if (!target) return { ok: false, error: 'Không tìm thấy lượt đặt bàn.' };

  // Giải phóng bàn và gỡ đơn đặt món trước gắn với lượt đặt bị hủy (nếu có)
  const nextDb = {
    ...db,
    reservations: db.reservations.map((r) =>
      r.id === target.id
        ? { ...r, tableId: null, status: RESERVATION_STATUS.CANCELLED }
        : r
    ),
    orders: db.orders.filter((o) => o.reservationId !== target.id),
  };
  saveDatabase(nextDb);
  return { ok: true, db: nextDb };
}

/**
 * Nhân viên tạo đơn gọi món trực tiếp tại bàn (bắt buộc gắn với một bàn hợp lệ).
 */
export function createOrderInDb(db, { tableId, items, customerNote = '' }) {
  if (!tableId) {
    return { ok: false, error: 'Đơn gọi món bắt buộc phải gắn với một bàn.' };
  }
  const table = db.tables.find((t) => t.id === tableId);
  if (!table) {
    return { ok: false, error: 'Bàn được chọn không tồn tại.' };
  }
  if (table.isLocked) {
    return { ok: false, error: `Bàn ${table.code} đang tạm khóa, không thể gọi món.` };
  }
  if (!Array.isArray(items) || items.length === 0) {
    return { ok: false, error: 'Vui lòng chọn ít nhất một món ăn.' };
  }

  const nextNum = db.orders.length + 1;
  const orderCode = `OM-${String(nextNum).padStart(3, '0')}`;
  const newOrder = {
    id: `ord-${Date.now()}`,
    orderCode,
    orderType: 'dine_in',
    tableId,
    customerNote: customerNote.trim(),
    createdAt: new Date().toISOString(),
    items: items.map((item, idx) => ({
      id: `oi-${Date.now()}-${idx}`,
      menuItemId: item.menuItemId,
      name: item.name,
      price: item.price,
      quantity: item.quantity,
      status: ORDER_ITEM_STATUS.PENDING,
    })),
  };

  const nextDb = {
    ...db,
    orders: [newOrder, ...db.orders],
  };
  saveDatabase(nextDb);
  return { ok: true, db: nextDb, order: newOrder };
}

/**
 * Nhân viên cập nhật trạng thái từng món ("Đang chuẩn bị", "Đã phục vụ",...).
 */
export function updateOrderItemStatusInDb(db, orderId, itemId, nextStatus) {
  const nextDb = {
    ...db,
    orders: db.orders.map((ord) => {
      if (ord.id !== orderId) return ord;
      return {
        ...ord,
        items: ord.items.map((it) =>
          it.id === itemId ? { ...it, status: nextStatus } : it
        ),
      };
    }),
  };
  saveDatabase(nextDb);
  return { ok: true, db: nextDb };
}

/**
 * Nhân viên thêm / sửa thông tin bàn.
 */
export function saveTableInDb(db, tableData) {
  const code = tableData.code.trim().toUpperCase();
  const duplicate = db.tables.some(
    (t) => t.code.toUpperCase() === code && t.id !== tableData.id
  );
  if (duplicate) {
    return { ok: false, error: `Mã bàn "${code}" đã tồn tại.` };
  }

  const exists = db.tables.some((t) => t.id === tableData.id);
  const nextTables = exists
    ? db.tables.map((t) =>
        t.id === tableData.id
          ? { ...t, ...tableData, code, capacity: Number(tableData.capacity) }
          : t
      )
    : [
        ...db.tables,
        {
          id: `t-${Date.now()}`,
          code,
          areaId: tableData.areaId,
          capacity: Number(tableData.capacity),
          isLocked: Boolean(tableData.isLocked),
        },
      ];

  const nextDb = { ...db, tables: nextTables };
  saveDatabase(nextDb);
  return { ok: true, db: nextDb };
}

/**
 * Nhân viên thêm / sửa món ăn và giá món.
 */
export function saveMenuItemInDb(db, itemData) {
  const name = itemData.name.trim();
  const price = Number(itemData.price);
  if (!name) return { ok: false, error: 'Tên món ăn không được để trống.' };
  if (Number.isNaN(price) || price <= 0) {
    return { ok: false, error: 'Giá món phải lớn hơn 0.' };
  }

  const exists = db.menuItems.some((m) => m.id === itemData.id);
  const nextItems = exists
    ? db.menuItems.map((m) =>
        m.id === itemData.id ? { ...m, ...itemData, name, price } : m
      )
    : [
        ...db.menuItems,
        {
          id: `m-${Date.now()}`,
          categoryId: itemData.categoryId,
          name,
          price,
          unit: itemData.unit || 'Phần',
          description: itemData.description || '',
          image: itemData.image || '/images/dish-banhxeo.jpg',
          isAvailable: itemData.isAvailable !== false,
        },
      ];

  const nextDb = { ...db, menuItems: nextItems };
  saveDatabase(nextDb);
  return { ok: true, db: nextDb };
}
