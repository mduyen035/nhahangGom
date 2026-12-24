import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, ArrowUpRight, Phone, MapPin } from 'lucide-react';
import { GomLogo } from '../common/GomLogo';
import { RESTAURANT_INFO } from '../../data/constants';
import { useApp } from '../../context/AppContext';

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [overlayOpen, setOverlayOpen] = useState(false);
  const { preOrderDraft } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const isHomeTop = location.pathname === '/' && !scrolled;
  const totalDraftDishes = preOrderDraft.reduce((s, i) => s + i.quantity, 0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOverlayOpen(false);
  }, [location.pathname, location.hash]);

  const scrollToSection = (sectionId) => {
    setOverlayOpen(false);
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
          isHomeTop
            ? 'bg-gradient-to-b from-[#1B0D0E]/90 to-transparent text-[#FFFDF7]'
            : 'bg-[#F7F3EA]/96 backdrop-blur-md text-[#5D161A] border-b border-[#D8B76E]/35 shadow-sm'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          <Link to="/" aria-label="Trang chủ Nhà hàng GÔM">
            <GomLogo light={isHomeTop} />
          </Link>

          {/* Desktop Navigation matching nhahanggom.vn (without Chơi cùng GÔM) */}
          <nav className="hidden lg:flex items-center gap-7 text-xs uppercase tracking-[0.18em] font-semibold">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `transition hover:text-[#D8B76E] ${
                  isActive
                    ? isHomeTop
                      ? 'text-[#D8B76E]'
                      : 'text-[#5D161A] underline underline-offset-8 decoration-[#D8B76E] decoration-2'
                    : ''
                }`
              }
            >
              Trang chủ
            </NavLink>
            <button
              type="button"
              onClick={() => scrollToSection('chuyen-gom')}
              className="uppercase tracking-[0.18em] transition hover:text-[#D8B76E] cursor-pointer"
            >
              Chuyện GÔM
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('khong-gian')}
              className="uppercase tracking-[0.18em] transition hover:text-[#D8B76E] cursor-pointer"
            >
              Không gian
            </button>
            <NavLink
              to="/thuc-don"
              className={({ isActive }) =>
                `transition hover:text-[#D8B76E] ${
                  isActive
                    ? isHomeTop
                      ? 'text-[#D8B76E]'
                      : 'text-[#5D161A] underline underline-offset-8 decoration-[#D8B76E] decoration-2'
                    : ''
                }`
              }
            >
              Khám phá thực đơn
            </NavLink>
            <button
              type="button"
              onClick={() => scrollToSection('ghe-gom')}
              className="uppercase tracking-[0.18em] transition hover:text-[#D8B76E] cursor-pointer"
            >
              Ghé GÔM
            </button>
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            <Link
              to="/dat-ban"
              className={`px-5 py-2.5 text-xs font-bold uppercase tracking-[0.15em] inline-flex items-center gap-2 transition rounded-full shadow-sm ${
                isHomeTop
                  ? 'bg-[#D8B76E] hover:bg-[#C4A156] text-[#1B0D0E]'
                  : 'bg-[#5D161A] hover:bg-[#471013] text-[#FFFDF7]'
              }`}
            >
              <span>Đặt bàn</span>
              {totalDraftDishes > 0 && (
                <span className="px-1.5 py-0.5 text-[10px] rounded-full bg-[#1B0D0E] text-[#D8B76E]">
                  +{totalDraftDishes}
                </span>
              )}
            </Link>

            <Link
              to="/login"
              className={`hidden sm:inline-flex items-center px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] rounded-full border transition ${
                isHomeTop
                  ? 'border-[#D8B76E]/55 text-[#FFFDF7] hover:bg-white/10'
                  : 'border-[#5D161A]/35 text-[#5D161A] hover:bg-[#5D161A]/5'
              }`}
            >
              Đăng nhập
            </Link>

            <button
              onClick={() => setOverlayOpen(true)}
              className={`lg:hidden p-2.5 border transition ${
                isHomeTop
                  ? 'border-[#D8B76E]/40 text-[#FFFDF7] hover:bg-white/10'
                  : 'border-[#5D161A]/25 text-[#5D161A] hover:bg-[#5D161A]/5'
              }`}
              aria-label="Mở menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Fullscreen Menu Overlay ("MỤC LỤC GÔM" matching nhahanggom.vn) */}
      {overlayOpen && (
        <div className="fixed inset-0 z-[70] bg-[#1B0D0E] text-[#F7F3EA] flex flex-col">
          <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between border-b border-[#D8B76E]/20">
            <GomLogo light />
            <button
              onClick={() => setOverlayOpen(false)}
              className="p-2.5 border border-[#D8B76E]/40 text-[#D8B76E] hover:bg-white/10 transition"
              aria-label="Đóng mục lục"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center overflow-y-auto">
            <div className="lg:col-span-7 space-y-2">
              <p className="text-xs uppercase tracking-[0.28em] text-[#D8B76E] font-semibold mb-6">
                Mục lục GÔM
              </p>

              {[
                { num: '01', label: 'Trang chủ', action: () => { setOverlayOpen(false); navigate('/'); } },
                { num: '02', label: 'Chuyện GÔM · 2 Đậm 5 Tươi', action: () => scrollToSection('chuyen-gom') },
                { num: '03', label: 'Không gian 25 Lê Hồng Phong', action: () => scrollToSection('khong-gian') },
                { num: '04', label: 'Khám phá thực đơn', action: () => { setOverlayOpen(false); navigate('/thuc-don'); } },
                { num: '05', label: 'Ghé GÔM', action: () => scrollToSection('ghe-gom') },
              ].map((item) => (
                <button
                  key={item.num}
                  type="button"
                  onClick={item.action}
                  className="w-full text-left py-3.5 border-b border-white/10 flex items-baseline justify-between group hover:border-[#D8B76E] transition"
                >
                  <div className="flex items-baseline gap-4">
                    <span className="text-xs font-mono text-[#D8B76E]">{item.num}</span>
                    <span className="font-serif text-2xl sm:text-3xl font-semibold group-hover:text-[#D8B76E] transition">
                      {item.label}
                    </span>
                  </div>
                  <ArrowUpRight className="w-5 h-5 text-[#D8B76E]/60 group-hover:text-[#D8B76E] transition" />
                </button>
              ))}
            </div>

            <div className="lg:col-span-5 bg-[#261415] border border-[#D8B76E]/25 p-7 space-y-6">
              <div>
                <p className="text-xs uppercase tracking-[0.22em] text-[#D8B76E] font-semibold">
                  Giữ một chỗ ngồi thật vui
                </p>
                <p className="font-serif italic text-2xl text-[#FFFDF7] mt-2">
                  “{RESTAURANT_INFO.slogan}”
                </p>
              </div>

              <div className="space-y-2.5 text-sm text-[#F7F3EA]/80">
                <p className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#D8B76E] shrink-0 mt-1" />
                  <span>{RESTAURANT_INFO.address}</span>
                </p>
                <p className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-[#D8B76E] shrink-0" />
                  <span>Hotline: {RESTAURANT_INFO.hotline} · {RESTAURANT_INFO.openTime} – {RESTAURANT_INFO.closeTime}</span>
                </p>
              </div>

              <div className="flex flex-col gap-3 pt-2">
                <Link
                  to="/dat-ban"
                  onClick={() => setOverlayOpen(false)}
                  className="w-full py-3.5 px-6 rounded-full bg-[#D8B76E] hover:bg-[#C4A156] text-[#1B0D0E] text-xs font-bold uppercase tracking-[0.18em] text-center transition"
                >
                  Đặt bàn ngay
                </Link>
                <Link
                  to="/login"
                  onClick={() => setOverlayOpen(false)}
                  className="w-full py-3 px-6 rounded-full border border-[#D8B76E]/45 text-[#D8B76E] hover:bg-white/5 text-xs font-semibold uppercase tracking-[0.16em] text-center transition"
                >
                  Đăng nhập
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
