import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function ToastContainer() {
  const { toasts, dismissToast } = useApp();

  if (!toasts.length) return null;

  return (
    <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)]">
      {toasts.map((t) => {
        const isErr = t.type === 'error';
        const isWarn = t.type === 'warning';
        const Icon = isErr ? AlertCircle : isWarn ? Info : CheckCircle2;
        const style = isErr
          ? 'bg-[#FFF5F3] border-[#A4412A] text-[#6B2314]'
          : isWarn
          ? 'bg-amber-50 border-amber-500 text-amber-950'
          : 'bg-[#FFFDF7] border-[#354D37] text-[#243B26]';

        return (
          <div
            key={t.id}
            className={`flex items-start gap-3 px-4 py-3 border-l-4 shadow-lg border ${style}`}
          >
            <Icon className="w-5 h-5 shrink-0 mt-0.5" />
            <div className="flex-1 text-sm">
              {t.title && <p className="font-semibold mb-0.5">{t.title}</p>}
              <p className="leading-snug">{t.message}</p>
            </div>
            <button
              onClick={() => dismissToast(t.id)}
              className="opacity-60 hover:opacity-100 p-0.5"
              aria-label="Đóng thông báo"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
