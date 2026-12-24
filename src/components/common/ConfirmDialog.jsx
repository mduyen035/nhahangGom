import React from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function ConfirmDialog() {
  const { confirmState } = useApp();
  if (!confirmState) return null;

  const isDanger = confirmState.variant === 'danger';

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 p-4">
      <div className="bg-[#FFFDF7] border border-[#D8CBB8] max-w-md w-full shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#EAE0CE] flex items-center justify-between bg-[#F8F3E8]">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className={`w-5 h-5 ${isDanger ? 'text-[#A4412A]' : 'text-[#C49A60]'}`} />
            <h3 className="font-serif text-lg font-semibold text-[#29231D]">{confirmState.title}</h3>
          </div>
          <button
            onClick={confirmState.onCancel}
            className="text-[#493428]/60 hover:text-[#29231D] p-1"
            aria-label="Đóng"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="px-6 py-5 text-sm text-[#493428] leading-relaxed">
          {confirmState.message}
        </div>
        <div className="px-6 py-4 bg-[#F8F3E8]/60 border-t border-[#EAE0CE] flex items-center justify-end gap-3">
          <button
            onClick={confirmState.onCancel}
            className="px-4 py-2 text-sm font-medium border border-[#D8CBB8] text-[#493428] hover:bg-[#EAE0CE]/60 transition"
          >
            {confirmState.cancelText}
          </button>
          <button
            onClick={confirmState.onConfirm}
            className={`px-4 py-2 text-sm font-medium text-white transition ${
              isDanger
                ? 'bg-[#A4412A] hover:bg-[#86321E]'
                : 'bg-[#354D37] hover:bg-[#273B29]'
            }`}
          >
            {confirmState.confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
