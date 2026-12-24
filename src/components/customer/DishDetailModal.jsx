import React from 'react';
import { X, Plus, Users } from 'lucide-react';
import { formatVND } from '../../utils/dateUtils';

export function DishDetailModal({ dish, categoryName, onClose, onAddToTray }) {
  if (!dish) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={onClose}>
      <div
        className="bg-[#FFFDF7] border border-[#D8CBB8] max-w-2xl w-full overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative h-64 md:h-auto bg-[#29231D]">
          <img
            src={dish.image}
            alt={dish.name}
            className="w-full h-full object-cover"
          />
          {dish.isSignature && (
            <span className="absolute top-3 left-3 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider bg-[#A4412A] text-white">
              Đặc trưng GÔM
            </span>
          )}
        </div>

        <div className="p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-2">
              <p className="text-xs uppercase tracking-widest text-[#A4412A] font-semibold">
                {categoryName}
              </p>
              <button
                onClick={onClose}
                className="text-[#493428]/60 hover:text-[#29231D] p-1 -mt-1 -mr-1"
                aria-label="Đóng"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <h3 className="font-serif text-2xl font-bold text-[#29231D] mt-1">
              {dish.name}
            </h3>
            <p className="text-xl font-semibold text-[#A4412A] mt-2">
              {formatVND(dish.price)}{' '}
              <span className="text-xs font-normal text-[#493428]/70">/ {dish.unit}</span>
            </p>

            <div className="flex flex-wrap items-center gap-2 mt-3">
              <span className="inline-flex items-center gap-1 text-xs px-2.5 py-1 bg-[#F8F3E8] border border-[#EAE0CE] text-[#493428]">
                <Users className="w-3.5 h-3.5 text-[#A4412A]" />
                Gợi ý: {dish.servings}
              </span>
              {dish.tags?.map((tag) => (
                <span
                  key={tag}
                  className="text-xs px-2.5 py-1 bg-[#354D37]/10 text-[#354D37] font-medium"
                >
                  {tag}
                </span>
              ))}
            </div>

            <p className="text-sm text-[#493428] leading-relaxed mt-4">
              {dish.fullDesc || dish.shortDesc}
            </p>
          </div>

          <div className="mt-6 pt-4 border-t border-[#EAE0CE] flex items-center justify-between gap-3">
            <p className="text-[11px] text-[#493428]/70">
              Món thêm vào mâm chỉ dùng để nhà hàng chuẩn bị trước.
            </p>
            <button
              onClick={() => {
                onAddToTray(dish);
                onClose();
              }}
              className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#A4412A] hover:bg-[#86321E] text-white text-sm font-semibold transition"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm vào mâm</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
