import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { USER_ROLES } from '../data/constants';
import {
  cancelReservationInDb,
  confirmReservationInDb,
  createOrderInDb,
  createReservationInDb,
  loadDatabase,
  resetDatabase,
  saveMenuItemInDb,
  saveTableInDb,
  updateOrderItemStatusInDb,
} from '../services/storageService';

const ROLE_KEY = 'gom_compact_role_v2';
const PREORDER_KEY = 'gom_preorder_draft_v1';
const AUTH_KEY = 'gom_staff_auth_v1';

const STAFF_ACCOUNTS = [
  { username: 'admin', password: '123', name: 'Quản trị viên GÔM', role: USER_ROLES.ADMIN, roleLabel: 'Admin' },
  { username: 'nhanvien', password: '123', name: 'Nhân viên lễ tân GÔM', role: USER_ROLES.STAFF, roleLabel: 'Nhân viên' },
];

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
      if (e.key === 'gom_restaurant_compact_db_v4') {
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

  const loginStaff = useCallback((username, password) => {
    const cleanUser = username.trim().toLowerCase();
    const acc = STAFF_ACCOUNTS.find(
      (a) => a.username === cleanUser && a.password === password
    );
    if (!acc) {
      return { ok: false, error: 'Tên đăng nhập hoặc mật khẩu không chính xác.' };
    }
    const session = {
      username: acc.username,
      name: acc.name,
      role: acc.role,
      roleLabel: acc.roleLabel,
    };
    setAuthUser(session);
    localStorage.setItem(AUTH_KEY, JSON.stringify(session));
    setRole(acc.role);
    return { ok: true, user: session };
  }, [setRole]);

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

  // Draft pre-order dish helpers (shared between Menu page and Booking page)
  const addPreOrderDish = useCallback((dish) => {
    setPreOrderDraft((prev) => {
      const idx = prev.findIndex((i) => i.menuItemId === dish.id);
      if (idx >= 0) {
        return prev.map((i, k) => (k === idx ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [
        ...prev,
        { menuItemId: dish.id, name: dish.name, price: dish.price, quantity: 1 },
      ];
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

  const confirmReservation = useCallback(
    (reservationId, tableId) => {
      const target = db.reservations.find((r) => r.id === reservationId);
      const res = confirmReservationInDb(db, reservationId, tableId);
      if (!res.ok) {
        notify(res.error, 'error', 'Không thể xếp bàn');
        return res;
      }
      setDb(res.db);
      notify(
        target?.preOrderItems?.length
          ? 'Đã xếp bàn, xác nhận và chuyển món đính kèm sang Quản lý gọi món theo bàn.'
          : 'Đã xếp bàn và xác nhận lượt đặt bàn thành công.',
        'success'
      );
      return res;
    },
    [db, notify]
  );

  const cancelReservation = useCallback(
    (reservationId) => {
      const res = cancelReservationInDb(db, reservationId);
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

  const createOrder = useCallback(
    (payload) => {
      const res = createOrderInDb(db, payload);
      if (!res.ok) {
        notify(res.error, 'error', 'Không thể gửi đơn gọi món');
        return res;
      }
      setDb(res.db);
      notify(`Đã tạo đơn gọi món (${res.order.orderCode}) theo bàn.`, 'success');
      return res;
    },
    [db, notify]
  );

  const updateOrderItemStatus = useCallback(
    (orderId, itemId, nextStatus) => {
      const res = updateOrderItemStatusInDb(db, orderId, itemId, nextStatus);
      if (res.ok) {
        setDb(res.db);
        notify('Đã cập nhật trạng thái món ăn.', 'success');
      }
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

  const handleResetSeedData = useCallback(async () => {
    const ok = await askConfirm({
      title: 'Khôi phục dữ liệu mẫu?',
      message: 'Toàn bộ dữ liệu đặt bàn, đơn gọi món, bàn và thực đơn sẽ trở về trạng thái mẫu ban đầu.',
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
        confirmReservation,
        cancelReservation,
        createOrder,
        updateOrderItemStatus,
        saveTable,
        saveMenuItem,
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
