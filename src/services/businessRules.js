import { RESERVATION_STATUS } from '../data/constants.js';
import { addMinutesToTime, timeToMinutes } from '../utils/dateUtils.js';

/**
 * Kiểm tra trùng lịch giữa 2 khoảng thời gian:
 * newStart < existingEnd AND newEnd > existingStart
 */
export function isTimeOverlap(startA, endA, startB, endB) {
  const sA = timeToMinutes(startA);
  const eA = timeToMinutes(endA);
  const sB = timeToMinutes(startB);
  const eB = timeToMinutes(endB);
  return sA < eB && eA > sB;
}

/**
 * Tìm các lượt đặt đã xác nhận bị trùng lịch trên cùng 1 bàn.
 */
export function getTableConflicts(tableId, date, startTime, endTime, reservations, excludeId = null) {
  return reservations.filter((r) => {
    if (excludeId && r.id === excludeId) return false;
    if (r.status !== RESERVATION_STATUS.CONFIRMED) return false;
    if (r.date !== date) return false;
    if (r.tableId !== tableId) return false;
    return isTimeOverlap(startTime, endTime, r.startTime, r.endTime);
  });
}

/**
 * Kiểm tra quy tắc cốt lõi cho việc xếp bàn:
 * 1. Bàn không bị khóa
 * 2. Bàn phải đủ chỗ (capacity >= partySize)
 * 3. Bàn không bị trùng lịch
 */
export function validateTableForReservation({
  tableId,
  date,
  startTime,
  durationMinutes = 90,
  partySize,
  tables,
  reservations,
  excludeReservationId = null,
}) {
  if (!tableId) {
    return { ok: false, reason: 'Vui lòng chọn một bàn trước khi xác nhận.' };
  }
  const table = tables.find((t) => t.id === tableId);
  if (!table) {
    return { ok: false, reason: 'Bàn không tồn tại.' };
  }
  if (table.isLocked) {
    return { ok: false, reason: `Bàn ${table.code} đang tạm khóa.` };
  }
  if (table.capacity < partySize) {
    return {
      ok: false,
      reason: `Bàn ${table.code} chỉ có ${table.capacity} chỗ, không đủ cho ${partySize} khách.`,
    };
  }
  const endTime = addMinutesToTime(startTime, durationMinutes);
  const conflicts = getTableConflicts(
    table.id,
    date,
    startTime,
    endTime,
    reservations,
    excludeReservationId
  );
  if (conflicts.length > 0) {
    const c = conflicts[0];
    return {
      ok: false,
      reason: `Bàn ${table.code} bị trùng lịch với đơn ${c.bookingCode} (${c.startTime}–${c.endTime}).`,
    };
  }
  return { ok: true };
}

/**
 * Đánh giá toàn bộ bàn để nhân viên chọn nhanh bàn phù hợp nhất.
 */
export function evaluateTablesForBooking({
  date,
  startTime,
  durationMinutes = 90,
  partySize,
  tables,
  areas,
  reservations,
  excludeReservationId = null,
}) {
  const endTime = addMinutesToTime(startTime, durationMinutes);
  const areaMap = Object.fromEntries(areas.map((a) => [a.id, a.name]));

  return tables
    .map((table) => {
      const check = validateTableForReservation({
        tableId: table.id,
        date,
        startTime,
        durationMinutes,
        partySize,
        tables,
        reservations,
        excludeReservationId,
      });
      return {
        table,
        areaName: areaMap[table.areaId] || '',
        eligible: check.ok,
        reason: check.ok
          ? table.capacity === partySize
            ? 'Vừa vặn sức chứa'
            : `Còn trống (dư ${table.capacity - partySize} chỗ)`
          : check.reason,
        endTime,
      };
    })
    .sort((a, b) => {
      if (a.eligible !== b.eligible) return a.eligible ? -1 : 1;
      return a.table.capacity - b.table.capacity;
    });
}
