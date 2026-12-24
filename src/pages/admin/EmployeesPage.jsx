import React, { useState } from 'react';
import { Plus, Edit2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ROLE_META, USER_ROLES } from '../../data/constants';

export function EmployeesPage() {
  const { db, role, saveEmployee } = useApp();
  const [editing, setEditing] = useState(null);

  if (role !== USER_ROLES.MANAGER) {
    return (
      <div className="bg-[#FFFDF7] border border-[#D8CBB8] p-8 text-center">
        <p className="font-serif text-xl font-bold text-[#A4412A]">
          Chức năng chỉ dành cho Quản lý nhà hàng
        </p>
      </div>
    );
  }

  const handleSave = (e) => {
    e.preventDefault();
    saveEmployee(editing);
    setEditing(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#29231D]">
            Quản lý nhân viên ({db.employees.length})
          </h1>
          <p className="text-xs text-[#493428]/75 mt-0.5">
            Danh sách tài khoản nhân viên lễ tân và quản lý vận hành hệ thống đặt bàn GÔM.
          </p>
        </div>
        <button
          onClick={() =>
            setEditing({
              name: '',
              role: USER_ROLES.STAFF,
              title: 'Nhân viên lễ tân',
              phone: '',
              email: '',
              shift: 'Ca sáng (06:30 – 14:30)',
              status: 'active',
            })
          }
          className="px-4 py-2 bg-[#A4412A] hover:bg-[#86321E] text-white text-xs font-bold inline-flex items-center gap-1"
        >
          <Plus className="w-4 h-4" />
          <span>Thêm nhân viên</span>
        </button>
      </div>

      <div className="bg-[#FFFDF7] border border-[#E2D6C3] overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#F8F3E8] border-b border-[#E2D6C3] uppercase text-[#493428]">
            <tr>
              <th className="py-3 px-4">Mã NV</th>
              <th className="py-3 px-4">Họ tên</th>
              <th className="py-3 px-4">Chức danh</th>
              <th className="py-3 px-4">Vai trò</th>
              <th className="py-3 px-4">SĐT / Email</th>
              <th className="py-3 px-4">Ca làm việc</th>
              <th className="py-3 px-4">Trạng thái</th>
              <th className="py-3 px-4 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EAE0CE]">
            {db.employees.map((emp) => (
              <tr key={emp.id} className="hover:bg-[#F8F3E8]/60">
                <td className="py-3 px-4 font-bold text-[#A4412A]">{emp.code}</td>
                <td className="py-3 px-4 font-semibold text-[#29231D]">{emp.name}</td>
                <td className="py-3 px-4">{emp.title}</td>
                <td className="py-3 px-4">
                  <span
                    className={`px-2 py-0.5 font-semibold ${
                      emp.role === USER_ROLES.MANAGER
                        ? 'bg-[#A4412A]/15 text-[#A4412A]'
                        : 'bg-[#354D37]/15 text-[#354D37]'
                    }`}
                  >
                    {ROLE_META[emp.role]?.label || emp.role}
                  </span>
                </td>
                <td className="py-3 px-4">
                  <div>{emp.phone}</div>
                  <div className="text-[11px] text-[#493428]/70">{emp.email}</div>
                </td>
                <td className="py-3 px-4">{emp.shift}</td>
                <td className="py-3 px-4">
                  <span
                    className={`px-2 py-0.5 font-semibold ${
                      emp.status === 'active'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-stone-200 text-stone-600'
                    }`}
                  >
                    {emp.status === 'active' ? 'Đang làm việc' : 'Tạm nghỉ'}
                  </span>
                </td>
                <td className="py-3 px-4 text-right">
                  <button
                    onClick={() => setEditing(emp)}
                    className="px-2.5 py-1 border border-[#D8CBB8] hover:bg-[#F8F3E8] inline-flex items-center gap-1 font-semibold"
                  >
                    <Edit2 className="w-3 h-3" />
                    <span>Sửa</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleSave}
            className="bg-[#FFFDF7] border border-[#D8CBB8] max-w-md w-full p-6 space-y-3 text-sm"
          >
            <h3 className="font-serif text-xl font-bold">
              {editing.id ? `Chỉnh sửa ${editing.name}` : 'Thêm nhân viên mới'}
            </h3>
            <div>
              <label className="block text-xs font-semibold mb-1">Họ tên *</label>
              <input
                required
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                className="w-full px-3 py-2 bg-[#F8F3E8] border border-[#D8CBB8]"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Chức danh</label>
                <input
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  className="w-full px-3 py-2 bg-[#F8F3E8] border border-[#D8CBB8]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Vai trò</label>
                <select
                  value={editing.role}
                  onChange={(e) => setEditing({ ...editing, role: e.target.value })}
                  className="w-full px-3 py-2 bg-[#F8F3E8] border border-[#D8CBB8]"
                >
                  <option value={USER_ROLES.STAFF}>Nhân viên lễ tân</option>
                  <option value={USER_ROLES.MANAGER}>Quản lý</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">SĐT</label>
                <input
                  value={editing.phone}
                  onChange={(e) => setEditing({ ...editing, phone: e.target.value })}
                  className="w-full px-3 py-2 bg-[#F8F3E8] border border-[#D8CBB8]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Email</label>
                <input
                  value={editing.email}
                  onChange={(e) => setEditing({ ...editing, email: e.target.value })}
                  className="w-full px-3 py-2 bg-[#F8F3E8] border border-[#D8CBB8]"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Ca làm việc</label>
              <input
                value={editing.shift}
                onChange={(e) => setEditing({ ...editing, shift: e.target.value })}
                className="w-full px-3 py-2 bg-[#F8F3E8] border border-[#D8CBB8]"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 border border-[#D8CBB8] text-xs font-semibold"
              >
                Hủy
              </button>
              <button type="submit" className="px-4 py-2 bg-[#A4412A] text-white text-xs font-bold">
                Lưu nhân viên
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
