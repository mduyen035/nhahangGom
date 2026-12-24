import React, { useState } from 'react';
import { Save, RotateCcw, Info } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { USER_ROLES } from '../../data/constants';

export function SettingsPage() {
  const { db, role, updatePolicy, handleResetSeedData } = useApp();
  const [form, setForm] = useState(db.policy);

  if (role !== USER_ROLES.MANAGER) {
    return (
      <div className="bg-[#FFFDF7] border border-[#D8CBB8] p-8 text-center">
        <p className="font-serif text-xl font-bold text-[#A4412A]">
          Cài đặt quy định đặt bàn chỉ dành cho Quản lý nhà hàng
        </p>
      </div>
    );
  }

  const handleSave = (e) => {
    e.preventDefault();
    updatePolicy({
      ...form,
      defaultDurationMinutes: Number(form.defaultDurationMinutes),
      slotIntervalMinutes: Number(form.slotIntervalMinutes),
      lateWarningMinutes: Number(form.lateWarningMinutes),
      cancellationNoticeHours: Number(form.cancellationNoticeHours),
      maxPartySizeOnline: Number(form.maxPartySizeOnline),
    });
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#29231D]">
          Cài đặt quy định đặt bàn (BookingPolicy)
        </h1>
        <p className="text-xs text-[#493428]/75 mt-0.5">
          Các tham số nghiệp vụ giả định (BR03–BR05, BR13) có thể điều chỉnh linh hoạt và áp dụng
          ngay cho toàn bộ website.
        </p>
      </div>

      <form onSubmit={handleSave} className="bg-[#FFFDF7] border border-[#D8CBB8] p-6 space-y-5 text-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Giờ mở cửa (BR05)</label>
            <input
              type="time"
              value={form.openTime}
              onChange={(e) => setForm({ ...form, openTime: e.target.value })}
              className="w-full px-3 py-2 bg-[#F8F3E8] border border-[#D8CBB8]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Giờ đóng cửa (BR05)</label>
            <input
              type="time"
              value={form.closeTime}
              onChange={(e) => setForm({ ...form, closeTime: e.target.value })}
              className="w-full px-3 py-2 bg-[#F8F3E8] border border-[#D8CBB8]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">
              Thời lượng giữ bàn mặc định (phút — BR03)
            </label>
            <input
              type="number"
              min={30}
              max={240}
              step={15}
              value={form.defaultDurationMinutes}
              onChange={(e) => setForm({ ...form, defaultDurationMinutes: e.target.value })}
              className="w-full px-3 py-2 bg-[#F8F3E8] border border-[#D8CBB8]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">
              Khoảng cách khung giờ (phút — BR04)
            </label>
            <select
              value={form.slotIntervalMinutes}
              onChange={(e) => setForm({ ...form, slotIntervalMinutes: Number(e.target.value) })}
              className="w-full px-3 py-2 bg-[#F8F3E8] border border-[#D8CBB8]"
            >
              <option value={15}>15 phút</option>
              <option value={30}>30 phút (Mặc định)</option>
              <option value={60}>60 phút</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">
              Cảnh báo khách đến trễ sau (phút — BR13)
            </label>
            <input
              type="number"
              min={5}
              max={60}
              value={form.lateWarningMinutes}
              onChange={(e) => setForm({ ...form, lateWarningMinutes: e.target.value })}
              className="w-full px-3 py-2 bg-[#F8F3E8] border border-[#D8CBB8]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">
              Thời gian báo hủy trước (giờ)
            </label>
            <input
              type="number"
              min={1}
              max={24}
              value={form.cancellationNoticeHours}
              onChange={(e) => setForm({ ...form, cancellationNoticeHours: e.target.value })}
              className="w-full px-3 py-2 bg-[#F8F3E8] border border-[#D8CBB8]"
            />
          </div>
        </div>

        <div className="p-3.5 bg-[#F8F3E8] border border-[#EAE0CE] text-xs text-[#493428] flex items-start gap-2">
          <Info className="w-4 h-4 text-[#A4412A] shrink-0 mt-0.5" />
          <span>{form.note}</span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={handleResetSeedData}
            className="px-4 py-2 border border-[#A4412A] text-[#A4412A] hover:bg-[#A4412A] hover:text-white text-xs font-bold inline-flex items-center gap-1.5 transition"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Khôi phục dữ liệu mẫu ban đầu</span>
          </button>

          <button
            type="submit"
            className="px-5 py-2.5 bg-[#354D37] hover:bg-[#243B26] text-white text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5"
          >
            <Save className="w-4 h-4" />
            <span>Lưu quy định</span>
          </button>
        </div>
      </form>
    </div>
  );
}
