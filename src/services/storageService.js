import { buildSeedDatabase } from '../data/seedData.js';
import { RESERVATION_STATUS, USER_ROLES } from '../data/constants.js';
import { addMinutesToTime, generateBookingCode } from '../utils/dateUtils.js';
import { validateTableForReservation } from './businessRules.js';

const STORAGE_KEY = 'gom_restaurant_compact_db_v6';

export function loadDatabase() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seeded = buildSeedDatabase();
      saveDatabase(seeded);
      return seeded;
    }
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.version !== 6 || !Array.isArray(parsed.accounts)) {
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
 * Khách hàng đặt bàn (có thể đặt món trước kèm theo).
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
    cancelReason: '',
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
 * Khách hàng sửa thông tin đặt bàn (ngày, giờ, số khách, tên, SĐT, ghi chú, món đặt trước).
 * Nếu đơn đã được xếp bàn mà giờ mới hoặc số khách mới không còn khớp bàn cũ,
 * hệ thống sẽ chuyển về Chờ xác nhận và bỏ bàn cũ để nhân viên xếp lại.
 */
export function updateReservationInDb(db, reservationId, patch) {
  const target = db.reservations.find((r) => r.id === reservationId);
  if (!target) return { ok: false, error: 'Không tìm thấy lượt đặt bàn.' };
  if (target.status === RESERVATION_STATUS.CANCELLED) {
    return { ok: false, error: 'Không thể sửa lượt đặt bàn đã hủy.' };
  }

  const nextDate = patch.date ?? target.date;
  const nextStart = patch.startTime ?? target.startTime;
  const duration = target.durationMinutes || db.policy.defaultDurationMinutes || 90;
  const nextEnd = addMinutesToTime(nextStart, duration);
  const nextPartySize = Number(patch.partySize ?? target.partySize);

  let nextTableId = target.tableId;
  let nextStatus = target.status;

  if (target.status === RESERVATION_STATUS.CONFIRMED && target.tableId) {
    const stillValid = validateTableForReservation({
      tableId: target.tableId,
      date: nextDate,
      startTime: nextStart,
      durationMinutes: duration,
      partySize: nextPartySize,
      tables: db.tables,
      reservations: db.reservations,
      excludeReservationId: target.id,
    });
    if (!stillValid.ok) {
      nextTableId = null;
      nextStatus = RESERVATION_STATUS.PENDING;
    }
  }

  const updated = {
    ...target,
    customerName: (patch.customerName ?? target.customerName).trim(),
    customerPhone: (patch.customerPhone ?? target.customerPhone).replace(/\s+/g, ''),
    date: nextDate,
    startTime: nextStart,
    endTime: nextEnd,
    partySize: nextPartySize,
    note: (patch.note ?? target.note).trim(),
    preOrderItems:
      patch.preOrderItems !== undefined
        ? patch.preOrderItems.filter((i) => i.quantity > 0)
        : target.preOrderItems,
    tableId: nextTableId,
    status: nextStatus,
  };

  const nextDb = {
    ...db,
    reservations: db.reservations.map((r) => (r.id === target.id ? updated : r)),
  };
  saveDatabase(nextDb);
  return { ok: true, db: nextDb, reservation: updated };
}

/**
 * Nhân viên xếp bàn & xác nhận đặt bàn (đủ chỗ & không trùng lịch).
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

  const nextDb = {
    ...db,
    reservations: db.reservations.map((r) =>
      r.id === target.id
        ? { ...r, tableId, status: RESERVATION_STATUS.CONFIRMED }
        : r
    ),
  };
  saveDatabase(nextDb);
  return { ok: true, db: nextDb };
}

/**
 * Hủy lượt đặt bàn (khách nhập ghi chú, nhân viên bắt buộc nhập lý do hủy) và giải phóng bàn.
 */
export function cancelReservationInDb(db, reservationId, cancelReason = '') {
  const target = db.reservations.find((r) => r.id === reservationId);
  if (!target) return { ok: false, error: 'Không tìm thấy lượt đặt bàn.' };

  const nextDb = {
    ...db,
    reservations: db.reservations.map((r) =>
      r.id === target.id
        ? {
            ...r,
            tableId: null,
            status: RESERVATION_STATUS.CANCELLED,
            cancelReason: (cancelReason || '').trim(),
          }
        : r
    ),
  };
  saveDatabase(nextDb);
  return { ok: true, db: nextDb };
}

/**
 * Admin: Thêm / sửa thông tin bàn (Tầng 1, Tầng 2, Tầng 3).
 */
export function saveTableInDb(db, tableData) {
  const code = tableData.code.trim().toUpperCase();
  if (!code) return { ok: false, error: 'Mã bàn không được để trống.' };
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
 * Admin: Thêm / sửa món ăn và giá món.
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

/**
 * Admin: Xóa món ăn khỏi thực đơn.
 */
export function deleteMenuItemInDb(db, menuItemId) {
  const nextDb = {
    ...db,
    menuItems: db.menuItems.filter((m) => m.id !== menuItemId),
  };
  saveDatabase(nextDb);
  return { ok: true, db: nextDb };
}

/**
 * Admin: Thêm / sửa tài khoản nhân viên.
 */
export function saveStaffAccountInDb(db, accData) {
  const username = accData.username.trim().toLowerCase();
  const name = accData.name.trim();
  const password = (accData.password || '').trim();
  if (!username || !name || !password) {
    return { ok: false, error: 'Vui lòng nhập đầy đủ họ tên, tên đăng nhập và mật khẩu.' };
  }
  const duplicate = db.accounts.some(
    (a) => a.username.toLowerCase() === username && a.id !== accData.id
  );
  if (duplicate) {
    return { ok: false, error: `Tên đăng nhập "${username}" đã tồn tại.` };
  }

  const exists = db.accounts.some((a) => a.id === accData.id);
  const nextAccounts = exists
    ? db.accounts.map((a) =>
        a.id === accData.id
          ? {
              ...a,
              username,
              name,
              password,
              phone: (accData.phone || '').trim(),
              isActive: accData.isActive !== false,
            }
          : a
      )
    : [
        ...db.accounts,
        {
          id: `acc-${Date.now()}`,
          username,
          password,
          name,
          phone: (accData.phone || '').trim(),
          role: USER_ROLES.STAFF,
          roleLabel: 'Nhân viên',
          isActive: accData.isActive !== false,
        },
      ];

  const nextDb = { ...db, accounts: nextAccounts };
  saveDatabase(nextDb);
  return { ok: true, db: nextDb };
}

/**
 * Admin: Xóa tài khoản nhân viên (không cho phép xóa tài khoản Admin gốc).
 */
export function deleteStaffAccountInDb(db, accountId) {
  const target = db.accounts.find((a) => a.id === accountId);
  if (!target) return { ok: false, error: 'Không tìm thấy tài khoản.' };
  if (target.role === USER_ROLES.ADMIN) {
    return { ok: false, error: 'Không thể xóa tài khoản Quản trị viên.' };
  }
  const nextDb = {
    ...db,
    accounts: db.accounts.filter((a) => a.id !== accountId),
  };
  saveDatabase(nextDb);
  return { ok: true, db: nextDb };
}
