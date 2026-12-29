import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { USER_ROLES } from '../data/constants';
import {
  cancelReservationInDb,
  confirmReservationInDb,
  createReservationInDb,
  deleteMenuItemInDb,
  deleteStaffAccountInDb,
  loadDatabase,
  resetDatabase,
  saveMenuItemInDb,
  saveStaffAccountInDb,
  saveTableInDb,
  updateReservationInDb,
} from '../services/storageService';

const ROLE_KEY = 'gom_compact_role_v2';
const PREORDER_KEY = 'gom_preorder_draft_v1';
const AUTH_KEY = 'gom_staff_auth_v1';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [db, setDb] = useState(() => loadDatabase());
  const [role, setRoleState] = useState(() => localStorage.getItem(ROLE_KEY) || USER_ROLES.CUSTOMER);
  const [authUser, setAuthUser] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(AUTH_KEY) || 'null');
      if (!saved) return null;
      return {
        ...saved,
        role: saved.role || (saved.username === 'admin' ? USER_ROLES.ADMIN : USER_ROLES.STAFF),
      };
    } catch {
      return null;
    }
  });
  const [preOrderDraft, setPreOrderDraft] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(PREORDER_KEY) || '[]');
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });
  const [toasts, setToasts] = useState([]);
  const [confirmState, setConfirmState] = useState(null);

  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === 'gom_restaurant_compact_db_v6') {
        setDb(loadDatabase());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  useEffect(() => {
    localStorage.setItem(PREORDER_KEY, JSON.stringify(preOrderDraft));
  }, [preOrderDraft]);

  const setRole = useCallback((nextRole) => {
    setRoleState(nextRole);
    localStorage.setItem(ROLE_KEY, nextRole);
  }, []);

  // Đăng nhập đối chiếu trực tiếp với danh sách tài khoản trong db.accounts
  const loginStaff = useCallback(
    (username, password) => {
      const cleanUser = username.trim().toLowerCase();
      const acc = (db.accounts || []).find(
        (a) => a.username.toLowerCase() === cleanUser && a.password === password
      );
      if (!acc) {
        return { ok: false, error: 'Tên đăng nhập hoặc mật khẩu không chính xác.' };
      }
      if (acc.isActive === false) {
        return { ok: false, error: 'Tài khoản này đang bị tạm khóa.' };
      }
      const session = {
        id: acc.id,
        username: acc.username,
        name: acc.name,
        role: acc.role,
        roleLabel: acc.roleLabel || (acc.role === USER_ROLES.ADMIN ? 'Admin' : 'Nhân viên'),
      };
      setAuthUser(session);
      localStorage.setItem(AUTH_KEY, JSON.stringify(session));
      setRole(acc.role);
      return { ok: true, user: session };
    },
    [db.accounts, setRole]
  );

  const logoutStaff = useCallback(() => {
    setAuthUser(null);
    localStorage.removeItem(AUTH_KEY);
    setRole(USER_ROLES.CUSTOMER);
  }, [setRole]);

  const notify = useCallback((message, type = 'success', title = '') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type, title }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const askConfirm = useCallback((options) => {
    return new Promise((resolve) => {
      setConfirmState({
        title: options.title || 'Xác nhận thao tác',
        message: options.message || '',
        confirmText: options.confirmText || 'Xác nhận',
        cancelText: options.cancelText || 'Hủy',
        variant: options.variant || 'primary',
        onConfirm: () => {
          setConfirmState(null);
          resolve(true);
        },
        onCancel: () => {
          setConfirmState(null);
          resolve(false);
        },
      });
    });
  }, []);

  // Draft pre-order dish helpers
  const addPreOrderDish = useCallback((dish) => {
    setPreOrderDraft((prev) => {
      const idx = prev.findIndex((i) => i.menuItemId === dish.id);
      if (idx >= 0) {
        return prev.map((i, k) => (k === idx ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [...prev, { menuItemId: dish.id, name: dish.name, price: dish.price, quantity: 1 }];
    });
  }, []);

  const updatePreOrderQty = useCallback((menuItemId, delta) => {
    setPreOrderDraft((prev) =>
      prev
        .map((i) => (i.menuItemId === menuItemId ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    );
  }, []);

  const removePreOrderDish = useCallback((menuItemId) => {
    setPreOrderDraft((prev) => prev.filter((i) => i.menuItemId !== menuItemId));
  }, []);

  const clearPreOrderDraft = useCallback(() => {
    setPreOrderDraft([]);
  }, []);

  const createReservation = useCallback(
    (payload) => {
      const res = createReservationInDb(db, payload);
      if (!res.ok) {
        notify(res.error, 'error');
        return res;
      }
      setDb(res.db);
      return res;
    },
    [db, notify]
  );

  const updateReservation = useCallback(
    (reservationId, patch) => {
      const res = updateReservationInDb(db, reservationId, patch);
      if (!res.ok) {
        notify(res.error, 'error');
        return res;
      }
      setDb(res.db);
      notify('Đã cập nhật thông tin đặt bàn thành công.', 'success');
      return res;
    },
    [db, notify]
  );

  const confirmReservation = useCallback(
    (reservationId, tableId) => {
      const res = confirmReservationInDb(db, reservationId, tableId);
      if (!res.ok) {
        notify(res.error, 'error', 'Không thể xếp bàn');
        return res;
      }
      setDb(res.db);
      notify('Đã xếp bàn và xác nhận lượt đặt bàn thành công.', 'success');
      return res;
    },
    [db, notify]
  );

  const cancelReservation = useCallback(
    (reservationId, cancelReason = '') => {
      const res = cancelReservationInDb(db, reservationId, cancelReason);
      if (!res.ok) {
        notify(res.error, 'error');
        return res;
      }
      setDb(res.db);
      notify('Đã hủy lượt đặt bàn và giải phóng bàn.', 'success');
      return res;
    },
    [db, notify]
  );

  const saveTable = useCallback(
    (tableData) => {
      const res = saveTableInDb(db, tableData);
      if (!res.ok) {
        notify(res.error, 'error');
        return res;
      }
      setDb(res.db);
      notify(`Đã lưu thông tin bàn ${tableData.code.toUpperCase()}.`, 'success');
      return res;
    },
    [db, notify]
  );

  const saveMenuItem = useCallback(
    (itemData) => {
      const res = saveMenuItemInDb(db, itemData);
      if (!res.ok) {
        notify(res.error, 'error');
        return res;
      }
      setDb(res.db);
      notify(`Đã lưu món "${itemData.name}".`, 'success');
      return res;
    },
    [db, notify]
  );

  const deleteMenuItem = useCallback(
    (menuItemId) => {
      const res = deleteMenuItemInDb(db, menuItemId);
      if (res.ok) {
        setDb(res.db);
        notify('Đã xóa món ăn khỏi thực đơn.', 'success');
      }
      return res;
    },
    [db, notify]
  );

  const saveStaffAccount = useCallback(
    (accData) => {
      const res = saveStaffAccountInDb(db, accData);
      if (!res.ok) {
        notify(res.error, 'error');
        return res;
      }
      setDb(res.db);
      notify(`Đã lưu tài khoản nhân viên "${accData.name}".`, 'success');
      return res;
    },
    [db, notify]
  );

  const deleteStaffAccount = useCallback(
    (accountId) => {
      const res = deleteStaffAccountInDb(db, accountId);
      if (!res.ok) {
        notify(res.error, 'error');
        return res;
      }
      setDb(res.db);
      notify('Đã xóa tài khoản nhân viên.', 'success');
      return res;
    },
    [db, notify]
  );

  const handleResetSeedData = useCallback(async () => {
    const ok = await askConfirm({
      title: 'Khôi phục dữ liệu mẫu?',
      message: 'Toàn bộ dữ liệu đặt bàn, bàn, thực đơn và tài khoản nhân viên sẽ trở về trạng thái mẫu ban đầu.',
      confirmText: 'Khôi phục',
      variant: 'danger',
    });
    if (!ok) return;
    setDb(resetDatabase());
    setPreOrderDraft([]);
    notify('Đã khôi phục dữ liệu mẫu.', 'success');
  }, [askConfirm, notify]);

  return (
    <AppContext.Provider
      value={{
        db,
        role,
        setRole,
        authUser,
        loginStaff,
        logoutStaff,
        preOrderDraft,
        addPreOrderDish,
        updatePreOrderQty,
        removePreOrderDish,
        clearPreOrderDraft,
        toasts,
        notify,
        dismissToast,
        confirmState,
        askConfirm,
        createReservation,
        updateReservation,
        confirmReservation,
        cancelReservation,
        saveTable,
        saveMenuItem,
        deleteMenuItem,
        saveStaffAccount,
        deleteStaffAccount,
        handleResetSeedData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
