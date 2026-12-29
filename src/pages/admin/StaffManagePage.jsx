import React, { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { USER_ROLES } from '../../data/constants';

export function StaffManagePage() {
  const { db, authUser, saveStaffAccount, deleteStaffAccount, askConfirm } = useApp();
  const [editing, setEditing] = useState(null);

  if (authUser?.role !== USER_ROLES.ADMIN) {
    return <Navigate to="/admin" replace />;
  }

  const staffList = (db.accounts || []).filter((a) => a.role === USER_ROLES.STAFF);

  const handleSave = (e) => {
    e.preventDefault();
    const res = saveStaffAccount(editing);
    if (res.ok) setEditing(null);
  };

  const handleDelete = async (acc) => {
    const ok = await askConfirm({
      title: `Xóa tài khoản nhân viên "${acc.name}"?`,
      message: `Tài khoản @${acc.username} sẽ không còn đăng nhập được vào hệ thống.`,
      confirmText: 'Xóa tài khoản',
      variant: 'danger',
    });
    if (ok) deleteStaffAccount(acc.id);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#1B0D0E]">
            Quản lý tài khoản nhân viên
          </h1>
          <span className="inline-flex items-center justify-center min-w-[2.2rem] h-8 px-2.5 bg-[#5D161A] text-[#FFFDF7] text-sm font-bold border border-[#D8B76E]/50">
            {staffList.length}
          </span>
        </div>

        <button
          onClick={() =>
            setEditing({
              name: '',
              username: '',
              password: '123',
              phone: '',
              isActive: true,
            })
          }
          className="px-4 py-2.5 bg-[#5D161A] hover:bg-[#471013] text-white text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4 text-[#D8B76E]" />
          <span>Thêm nhân viên</span>
        </button>
      </div>

      <div className="bg-[#FFFDF7] border border-[#E2D6C3] overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#F7F3EA] border-b border-[#E2D6C3] uppercase text-[#493428]">
            <tr>
              <th className="py-3 px-4">Họ và tên</th>
              <th className="py-3 px-4">Tên đăng nhập</th>
              <th className="py-3 px-4">Số điện thoại</th>
              <th className="py-3 px-4">Trạng thái</th>
              <th className="py-3 px-4 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EAE0CE]">
            {staffList.map((acc) => (
              <tr key={acc.id} className="hover:bg-[#F7F3EA]/60">
                <td className="py-3 px-4 font-bold text-[#1B0D0E]">{acc.name}</td>
                <td className="py-3 px-4 font-mono text-[#5D161A]">{acc.username}</td>
                <td className="py-3 px-4">{acc.phone || '—'}</td>
                <td className="py-3 px-4">
                  {acc.isActive !== false ? (
                    <span className="px-2 py-0.5 bg-[#354D37]/15 text-[#354D37] font-semibold">
                      Đang hoạt động
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 bg-stone-200 text-stone-600 font-semibold">
                      Tạm khóa
                    </span>
                  )}
                </td>
                <td className="py-3 px-4 text-right whitespace-nowrap space-x-1.5">
                  <button
                    onClick={() => setEditing(acc)}
                    className="px-2.5 py-1 border border-[#D8CBB8] hover:bg-[#F7F3EA] font-semibold inline-flex items-center gap-1"
                  >
                    <Edit2 className="w-3 h-3" />
                    <span>Sửa</span>
                  </button>
                  <button
                    onClick={() => handleDelete(acc)}
                    className="px-2.5 py-1 border border-rose-500 text-rose-700 hover:bg-rose-600 hover:text-white font-semibold inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Xóa</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal Thêm / Sửa tài khoản nhân viên */}
      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setEditing(null)}
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="bg-[#FFFDF7] border border-[#D8CBB8] max-w-md w-full p-6 space-y-3.5 text-sm"
          >
            <h3 className="font-serif text-xl font-bold">
              {editing.id ? 'Sửa tài khoản nhân viên' : 'Thêm tài khoản nhân viên'}
            </h3>
            <div>
              <label className="block text-xs font-semibold mb-1">Họ và tên *</label>
              <input
                required
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                placeholder="Nguyễn Thị Lan"
                className="w-full px-3 py-2 bg-[#F7F3EA] border border-[#D8CBB8]"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Tên đăng nhập *</label>
                <input
                  required
                  value={editing.username}
                  onChange={(e) => setEditing({ ...editing, username: e.target.value })}
                  placeholder="nv_lan"
                  className="w-full px-3 py-2 bg-[#F7F3EA] border border-[#D8CBB8]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Mật khẩu *</label>
                <input
                  required
                  value={editing.password}
                  onChange={(e) => setEditing({ ...editing, password: e.target.value })}
                  className="w-full px-3 py-2 bg-[#F7F3EA] border border-[#D8CBB8]"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Số điện thoại</label>
              <input
                value={editing.phone || ''}
                onChange={(e) => setEditing({ ...editing, phone: e.target.value })}
                placeholder="0905xxxxxx"
                className="w-full px-3 py-2 bg-[#F7F3EA] border border-[#D8CBB8]"
              />
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={editing.isActive !== false}
                onChange={(e) => setEditing({ ...editing, isActive: e.target.checked })}
                className="accent-[#5D161A]"
              />
              <span>Cho phép đăng nhập (Đang hoạt động)</span>
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 border border-[#D8CBB8] text-xs font-semibold"
              >
                Hủy
              </button>
              <button type="submit" className="px-5 py-2 bg-[#5D161A] text-white text-xs font-bold">
                Lưu tài khoản
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
