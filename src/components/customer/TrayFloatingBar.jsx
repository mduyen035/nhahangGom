import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { UtensilsCrossed, ArrowRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatVND } from '../../utils/dateUtils';

export function TrayFloatingBar() {
  const { tray, trayTotal } = useApp();
  const location = useLocation();

  if (!tray.items.length || location.pathname === '/dat-ban' || location.pathname === '/bay-mam') {
    return null;
  }

  const totalQty = tray.items.reduce((s, i) => s + i.quantity, 0);

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100vw-2rem)] max-w-2xl bg-[#29231D] text-[#FFFDF7] border border-[#C49A60]/50 shadow-2xl px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-9 h-9 bg-[#A4412A] flex items-center justify-center shrink-0">
          <UtensilsCrossed className="w-4 h-4 text-[#FFFDF7]" />
        </div>
        <div className="min-w-0">
          <p className="text-xs text-[#D8B76E] font-medium">
            Mâm món dự kiến ({totalQty} phần · {tray.partySize} khách)
          </p>
          <p className="text-sm font-semibold truncate">
            Tạm tính: {formatVND(trayTotal)}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <Link
          to="/bay-mam"
          className="px-3 py-2 text-xs font-medium border border-[#D8B76E]/50 text-[#D8B76E] hover:bg-white/10 transition"
        >
          Xem mâm
        </Link>
        <Link
          to="/dat-ban"
          className="px-3.5 py-2 text-xs font-semibold bg-[#A4412A] hover:bg-[#86321E] text-white inline-flex items-center gap-1.5 transition"
        >
          <span>Đặt bàn</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
