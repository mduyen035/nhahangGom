/**
 * Date, time, and currency helpers using device-local dates
 * so demo data always stays fresh regardless of the day opened.
 */

export function formatDateISO(date) {
  const d = new Date(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getRelativeDateISO(offsetDays = 0) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + offsetDays);
  return formatDateISO(d);
}

export function formatDateVN(isoDate) {
  if (!isoDate) return '';
  const [y, m, d] = isoDate.split('-');
  return `${d}/${m}/${y}`;
}

export function formatDateTimeVN(isoDateTime) {
  if (!isoDateTime) return '';
  const d = new Date(isoDateTime);
  if (Number.isNaN(d.getTime())) return isoDateTime;
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const mo = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${hh}:${mm} · ${dd}/${mo}/${yyyy}`;
}

export function getWeekdayVN(isoDate) {
  if (!isoDate) return '';
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  const days = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
  return days[dt.getDay()];
}

export function timeToMinutes(timeStr) {
  if (!timeStr) return 0;
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + m;
}

export function minutesToTime(totalMinutes) {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function addMinutesToTime(timeStr, minutes) {
  return minutesToTime(timeToMinutes(timeStr) + minutes);
}

export function generateTimeSlots(openTime = '06:30', closeTime = '22:00', durationMinutes = 90, stepMinutes = 30) {
  const start = timeToMinutes(openTime);
  const lastStart = timeToMinutes(closeTime) - durationMinutes;
  const slots = [];
  for (let m = start; m <= lastStart; m += stepMinutes) {
    slots.push(minutesToTime(m));
  }
  return slots;
}

export function getCurrentTimeStr() {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

export function isPastDateTime(dateISO, timeStr) {
  const todayISO = getRelativeDateISO(0);
  if (dateISO < todayISO) return true;
  if (dateISO > todayISO) return false;
  const nowMin = timeToMinutes(getCurrentTimeStr());
  return timeToMinutes(timeStr) <= nowMin;
}

export function formatVND(amount) {
  if (typeof amount !== 'number' || Number.isNaN(amount)) return '0đ';
  return `${amount.toLocaleString('vi-VN')}đ`;
}

export function generateBookingCode(_dateISO, existingReservations = []) {
  let maxSeq = 0;
  for (const r of existingReservations) {
    if (r.bookingCode && r.bookingCode.startsWith('GOM-')) {
      const parts = r.bookingCode.split('-');
      const seq = parseInt(parts[parts.length - 1], 10);
      if (!Number.isNaN(seq) && seq > maxSeq) maxSeq = seq;
    }
  }
  return `GOM-${String(maxSeq + 1).padStart(2, '0')}`;
}

export function exportToCSV(filename, headers, rows) {
  const escapeCell = (val) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replaceAll('"', '""')}"`;
    }
    return str;
  };
  const csvContent = [
    headers.map(escapeCell).join(','),
    ...rows.map((row) => row.map(escapeCell).join(',')),
  ].join('\n');

  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
