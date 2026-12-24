import React from 'react';

/**
 * Logo chính thức Nhà hàng GÔM (ảnh PNG do người dùng cung cấp)
 * kèm vạch dọc và dòng chữ NHÀ HÀNG ẨM THỰC / ĐẶC SẢN MIỀN TRUNG
 */
export function GomLogo({ light = false, showSubtitle = true, compact = false }) {
  const subText = light ? 'rgba(255,253,247,0.82)' : '#5D161A';
  const divider = light ? 'rgba(216,183,110,0.45)' : 'rgba(93,22,26,0.45)';

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <img
        src="/images/gom-logo.png"
        alt="Logo Nhà hàng GÔM"
        className={`object-contain shrink-0 ${compact ? 'h-8' : 'h-10'} w-auto transition ${
          light ? 'brightness-0 invert' : ''
        }`}
      />

      {showSubtitle && !compact && (
        <>
          <span
            className="h-8 w-px hidden sm:block shrink-0"
            style={{ backgroundColor: divider }}
          />
          <div
            className="hidden sm:flex flex-col text-[10px] leading-[1.35] tracking-[0.16em] uppercase font-semibold"
            style={{ color: subText }}
          >
            <span>Nhà hàng ẩm thực</span>
            <span>Đặc sản miền Trung</span>
          </div>
        </>
      )}
    </div>
  );
}
