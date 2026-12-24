import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Clock } from 'lucide-react';
import { GomLogo } from '../common/GomLogo';
import { RESTAURANT_INFO } from '../../data/constants';

export function Footer() {
  return (
    <footer className="bg-[#1B0D0E] text-[#F7F3EA] border-t border-[#D8B76E]/25">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-5 space-y-4">
          <GomLogo light />
          <p className="font-serif italic text-[#D8B76E] text-lg">
            “{RESTAURANT_INFO.slogan}”
          </p>
          <p className="text-xs text-[#F7F3EA]/70 leading-relaxed max-w-sm">
            Khám phá nhiều hương vị đặc sản miền Trung trong một bữa ăn — gôm những tinh hoa đậm đà
            & tươi ngon của vùng đất đầy nắng gió về chung một bàn.
          </p>
        </div>

        <div className="md:col-span-4 space-y-3 text-xs text-[#F7F3EA]/80">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#D8B76E] font-semibold mb-3">
            Ghé GÔM · Đà Nẵng
          </p>
          <p className="flex items-start gap-2.5">
            <MapPin className="w-4 h-4 text-[#D8B76E] shrink-0 mt-0.5" />
            <span>{RESTAURANT_INFO.address}</span>
          </p>
          <p className="flex items-center gap-2.5">
            <Phone className="w-4 h-4 text-[#D8B76E] shrink-0" />
            <a href={`tel:${RESTAURANT_INFO.hotline.replace(/\s+/g, '')}`} className="hover:text-[#D8B76E]">
              Hotline: {RESTAURANT_INFO.hotline}
            </a>
          </p>
          <p className="flex items-center gap-2.5">
            <Clock className="w-4 h-4 text-[#D8B76E] shrink-0" />
            <span>Mở cửa: {RESTAURANT_INFO.openTime} – {RESTAURANT_INFO.closeTime} hàng ngày</span>
          </p>
        </div>

        <div className="md:col-span-3 space-y-3 text-xs">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#D8B76E] font-semibold mb-3">
            Khám phá
          </p>
          <div className="flex flex-col gap-2 text-[#F7F3EA]/80">
            <Link to="/" className="hover:text-[#D8B76E] transition">Trang chủ</Link>
            <Link to="/thuc-don" className="hover:text-[#D8B76E] transition">Thực đơn GÔM</Link>
            <Link to="/dat-ban" className="hover:text-[#D8B76E] transition">Đặt bàn tại GÔM</Link>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 py-5 px-4 text-center text-[11px] text-[#F7F3EA]/50">
        © {new Date().getFullYear()} Nhà hàng GÔM — 25 Lê Hồng Phong, Hải Châu, Đà Nẵng.
      </div>
    </footer>
  );
}
