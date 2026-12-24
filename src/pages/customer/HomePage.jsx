import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  MapPin,
  Phone,
  Clock,
  CalendarCheck,
  UtensilsCrossed,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { MEDIA_IMAGES, RESTAURANT_INFO } from '../../data/constants';
import { formatVND } from '../../utils/dateUtils';

const FIVE_FRESH = [
  {
    code: '01',
    title: 'Sản phẩm tươi ngon',
    desc: 'Nguyên liệu được tuyển chọn mỗi sáng từ biển Đà Nẵng và làng rau Trà Quế, giữ trọn độ ngọt tự nhiên và hương vị nguyên bản miền Trung.',
    image: MEDIA_IMAGES.dishSeafood,
  },
  {
    code: '02',
    title: 'Bầu không khí tươi vui',
    desc: 'Mâm cơm xôm tụ nơi gia đình, bạn bè quây quần bên nhau, rộn ràng tiếng cười và những câu chuyện thân tình đất Quảng.',
    image: MEDIA_IMAGES.dishBanhXeo,
  },
  {
    code: '03',
    title: 'Nét đẹp truyền thống tươi mới',
    desc: 'Gìn giữ công thức cổ truyền xứ Quảng nhưng trình bày tinh tế, hiện đại — gần gũi với mọi thế hệ thực khách.',
    image: MEDIA_IMAGES.dishNoodles,
  },
  {
    code: '04',
    title: 'Tình người tươi tắn',
    desc: 'Sự hiếu khách chân thành, mộc mạc của người miền Trung gửi gắm trong từng nụ cười và cách chăm chút bữa ăn.',
    image: MEDIA_IMAGES.dishDessert,
  },
  {
    code: '05',
    title: 'Không gian tươi xanh',
    desc: 'Ngôi nhà mang dấu ấn kiến trúc 1969 tại 25 Lê Hồng Phong hòa cùng khoảng sân nhiều cây xanh, ánh sáng tự nhiên và đồ gốm thủ công.',
    image: MEDIA_IMAGES.areaIndoor,
  },
];

const SPACE_MOMENTS = [
  {
    code: '01',
    tabLabel: 'Nắng sớm bên ô cửa',
    headline: 'Nắng sớm dịu dàng\nbên ô cửa gỗ 1969.',
    desc: 'Ánh nắng ban mai xuyên qua khung cửa chớp gỗ truyền thống, rọi nhẹ lên bàn gỗ mộc, tô mì Quảng nóng hổi và tách trà thảo mộc đầu ngày.',
    image: MEDIA_IMAGES.areaWindow,
  },
  {
    code: '02',
    tabLabel: 'Khoảng xanh buổi trưa',
    headline: 'Khoảng xanh dịu mát giữa trưa\nĐà Nẵng.',
    desc: 'Tán cây rợp bóng cùng sắc tường xanh mộc mạc tạo nên khoảng nghỉ dễ chịu cho bữa trưa sum vầy cùng đồng nghiệp và gia đình.',
    image: MEDIA_IMAGES.areaGarden,
  },
  {
    code: '03',
    tabLabel: 'Ánh đèn ấm buổi tối',
    headline: 'Ánh đèn ấm áp cho bữa tối\nsum vầy.',
    desc: 'Khi thành phố lên đèn, sắc vàng dịu từ đèn tre và gốm đất nung phủ ấm không gian — lý tưởng cho những buổi chuyện trò thân tình.',
    image: MEDIA_IMAGES.areaPrivate,
  },
];

export function HomePage() {
  const { db } = useApp();
  const [freshIdx, setFreshIdx] = useState(0);
  const [momentIdx, setMomentIdx] = useState(0);

  const featuredDishes = db.menuItems.filter((m) => m.isAvailable).slice(0, 6);
  const catMap = Object.fromEntries(db.menuCategories.map((c) => [c.id, c.name]));

  return (
    <div className="bg-[#F7F3EA]">
      {/* 1. HERO FULL-BLEED (#1B0D0E) matching nhahanggom.vn */}
      <section className="relative min-h-screen flex flex-col justify-between bg-[#1B0D0E] text-[#FFFDF7] overflow-hidden pt-20">
        <img
          src={MEDIA_IMAGES.heroTable}
          alt="Không gian Nhà hàng GÔM"
          className="absolute inset-0 w-full h-full object-cover opacity-45 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#1B0D0E]/80 via-[#1B0D0E]/55 to-[#1B0D0E]" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 my-auto py-16 w-full">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="max-w-3xl"
          >
            <p className="text-[11px] sm:text-xs uppercase tracking-[0.28em] text-[#D8B76E] font-semibold">
              GÔM · NHÀ HÀNG ẨM THỰC ĐẶC SẢN MIỀN TRUNG · ĐÀ NẴNG
            </p>
            <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl font-semibold mt-5 leading-[1.12] text-[#FFFDF7]">
              Quây tròn ăn uống.
              <br />
              <span className="italic font-normal text-[#D8B76E]">Xôm vui chuyện trò.</span>
            </h1>
            <p className="mt-6 text-sm sm:text-base text-[#F7F3EA]/80 max-w-xl leading-relaxed">
              Khám phá nhiều hương vị đặc sản miền Trung trong một bữa ăn — gôm những tinh hoa đậm
              đà & tươi ngon của vùng đất đầy nắng gió về chung một bàn.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                to="/dat-ban"
                className="px-7 py-3.5 rounded-full bg-[#D8B76E] hover:bg-[#C4A156] text-[#1B0D0E] text-xs font-bold uppercase tracking-[0.18em] inline-flex items-center gap-2 transition"
              >
                <CalendarCheck className="w-4 h-4" />
                <span>Đặt bàn ngay</span>
              </Link>
              <Link
                to="/thuc-don"
                className="px-7 py-3.5 rounded-full border border-[#D8B76E]/55 hover:bg-white/10 text-[#FFFDF7] text-xs font-semibold uppercase tracking-[0.18em] inline-flex items-center gap-2 transition"
              >
                <UtensilsCrossed className="w-4 h-4 text-[#D8B76E]" />
                <span>Khám phá thực đơn</span>
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Hero Bottom Numbered Shortcuts (without 03 Chơi cùng GÔM) */}
        <div className="relative z-10 border-t border-white/10 bg-[#1B0D0E]/70 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-white/10">
            <Link
              to="/thuc-don"
              className="py-4 sm:px-5 flex items-center justify-between group hover:bg-white/5 transition"
            >
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono text-[#D8B76E]">01</span>
                <span className="text-xs uppercase tracking-[0.16em] font-semibold">
                  Khám phá thực đơn
                </span>
              </div>
              <ArrowUpRight className="w-4 h-4 text-[#D8B76E] group-hover:translate-x-0.5 transition" />
            </Link>

            <Link
              to="/dat-ban"
              className="py-4 sm:px-5 flex items-center justify-between group hover:bg-white/5 transition"
            >
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono text-[#D8B76E]">02</span>
                <span className="text-xs uppercase tracking-[0.16em] font-semibold">
                  Đặt bàn & Chọn món trước
                </span>
              </div>
              <ArrowUpRight className="w-4 h-4 text-[#D8B76E] group-hover:translate-x-0.5 transition" />
            </Link>

            <a
              href="#khong-gian"
              className="py-4 sm:px-5 flex items-center justify-between group hover:bg-white/5 transition"
            >
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono text-[#D8B76E]">03</span>
                <span className="text-xs uppercase tracking-[0.16em] font-semibold">
                  Không gian 25 Lê Hồng Phong
                </span>
              </div>
              <ArrowUpRight className="w-4 h-4 text-[#D8B76E] group-hover:translate-x-0.5 transition" />
            </a>
          </div>
        </div>
      </section>

      {/* 2. CHUYỆN GÔM — 2 ĐẬM · 5 TƯƠI (#F7F3EA) */}
      <section id="chuyen-gom" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 space-y-5">
            <p className="text-xs uppercase tracking-[0.26em] text-[#5D161A] font-bold">
              Chuyện GÔM · 2 Đậm · 5 Tươi
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#1B0D0E] leading-tight">
              Gìn giữ nếp nhà 1969 &{' '}
              <span className="italic text-[#5D161A]">vị ngon xứ Quảng</span>
            </h2>
            <p className="text-sm text-[#493428] leading-relaxed">
              Ở GÔM, mỗi bữa ăn được chăm chút theo tinh thần <strong>2 Đậm</strong> (Đậm đà chuẩn
              hương vị miền Trung, Đậm bản sắc văn hóa địa phương) và <strong>5 Tươi</strong> — để
              mỗi lần ghé quán đều ấm cúng như trở về mâm cơm nhà.
            </p>

            {/* 5 Interactive Tabs */}
            <div className="pt-4 space-y-1.5">
              {FIVE_FRESH.map((item, idx) => {
                const active = idx === freshIdx;
                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => setFreshIdx(idx)}
                    className={`w-full text-left px-4 py-3 border transition flex items-center justify-between ${
                      active
                        ? 'bg-[#5D161A] text-[#FFFDF7] border-[#5D161A]'
                        : 'bg-[#FFFDF7] text-[#241715] border-[#E2D6C3] hover:border-[#5D161A]/50'
                    }`}
                  >
                    <span className="flex items-center gap-3 text-sm font-semibold">
                      <span className={`font-mono text-xs ${active ? 'text-[#D8B76E]' : 'text-[#5D161A]'}`}>
                        {item.code}
                      </span>
                      <span>{item.title}</span>
                    </span>
                    <ArrowRight className={`w-4 h-4 ${active ? 'text-[#D8B76E]' : 'opacity-30'}`} />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="bg-[#FFFDF7] border border-[#E2D6C3] overflow-hidden shadow-sm">
              <div className="relative h-80 sm:h-[420px] bg-[#1B0D0E]">
                <img
                  src={FIVE_FRESH[freshIdx].image}
                  alt={FIVE_FRESH[freshIdx].title}
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-4 left-4 px-3 py-1 bg-[#1B0D0E]/85 text-[#D8B76E] text-xs font-mono tracking-widest">
                  TƯƠI · {FIVE_FRESH[freshIdx].code} / 05
                </span>
              </div>
              <div className="p-6 sm:p-8">
                <h3 className="font-serif text-2xl font-bold text-[#5D161A]">
                  {FIVE_FRESH[freshIdx].title}
                </h3>
                <p className="text-sm text-[#493428] mt-2 leading-relaxed">
                  {FIVE_FRESH[freshIdx].desc}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. KHÔNG GIAN · 25 LÊ HỒNG PHONG — Full-bleed Hover Showcase matching nhahanggom.vn */}
      <section
        id="khong-gian"
        className="relative min-h-[78vh] flex flex-col justify-between bg-[#1B0D0E] text-[#FFFDF7] overflow-hidden"
      >
        {/* Background Image with smooth crossfade */}
        {SPACE_MOMENTS.map((m, idx) => (
          <img
            key={m.code}
            src={m.image}
            alt={m.tabLabel}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
              idx === momentIdx ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-r from-[#1B0D0E]/85 via-[#1B0D0E]/55 to-[#1B0D0E]/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1B0D0E]/90 via-transparent to-[#1B0D0E]/45" />

        {/* Content Overlay */}
        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-24 pb-10 my-auto">
          <div className="max-w-2xl">
            <p className="text-[11px] sm:text-xs uppercase tracking-[0.26em] text-[#D8B76E] font-semibold">
              KHÔNG GIAN · 25 LÊ HỒNG PHONG
            </p>
            <h2 className="font-sans sm:font-serif text-3xl sm:text-5xl font-bold mt-4 leading-[1.2] text-[#FFFDF7] whitespace-pre-line">
              {SPACE_MOMENTS[momentIdx].headline}
            </h2>
            <p className="mt-5 text-sm sm:text-base text-[#F7F3EA]/85 max-w-xl leading-relaxed">
              {SPACE_MOMENTS[momentIdx].desc}
            </p>
          </div>
        </div>

        {/* Bottom 3 Horizontal Hover Tabs matching nhahanggom.vn */}
        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pb-12">
          <div className="border-t border-white/20 pt-5 grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-3xl">
            {SPACE_MOMENTS.map((m, idx) => {
              const active = idx === momentIdx;
              return (
                <button
                  key={m.code}
                  type="button"
                  onMouseEnter={() => setMomentIdx(idx)}
                  onFocus={() => setMomentIdx(idx)}
                  onClick={() => setMomentIdx(idx)}
                  className="text-left group cursor-pointer pb-3 relative"
                >
                  <div className="flex items-center gap-2.5 text-sm transition">
                    <span
                      className={`font-mono text-xs ${
                        active ? 'text-[#D8B76E] font-bold' : 'text-[#D8B76E]/70'
                      }`}
                    >
                      {m.code}
                    </span>
                    <span
                      className={`transition ${
                        active
                          ? 'text-[#FFFDF7] font-semibold'
                          : 'text-[#F7F3EA]/65 group-hover:text-[#F7F3EA]'
                      }`}
                    >
                      {m.tabLabel}
                    </span>
                  </div>
                  {/* Thin underline + gold active bar */}
                  <div className="mt-3 h-px w-full bg-white/20 relative overflow-hidden">
                    <div
                      className={`absolute left-0 top-0 h-[2px] bg-[#D8B76E] transition-all duration-300 ${
                        active ? 'w-1/2' : 'w-0 group-hover:w-1/3'
                      }`}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. THỰC ĐƠN GÔM (#F7F3EA) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <p className="text-xs uppercase tracking-[0.26em] text-[#5D161A] font-bold">
              Thực đơn GÔM · Ăn chi hè?
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1B0D0E] mt-2">
              Hương vị miền Trung{' '}
              <span className="italic text-[#5D161A]">trọn mâm cơm nhà</span>
            </h2>
          </div>

          <Link
            to="/thuc-don"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#5D161A] border-b-2 border-[#D8B76E] pb-1 hover:text-[#1B0D0E] transition"
          >
            <span>Xem trọn bộ {db.menuItems.filter((m) => m.isAvailable).length} món miền Trung</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {featuredDishes.map((dish) => (
            <article
              key={dish.id}
              className="bg-[#FFFDF7] border border-[#E2D6C3] overflow-hidden flex flex-col group"
            >
              <div className="relative h-56 bg-[#1B0D0E] overflow-hidden">
                <img
                  src={dish.image}
                  alt={dish.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-700"
                />
                <span className="absolute bottom-3 right-3 px-3 py-1 bg-[#1B0D0E]/90 text-[#D8B76E] text-sm font-bold">
                  {formatVND(dish.price)}
                </span>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[#5D161A] font-bold">
                    {catMap[dish.categoryId]}
                  </p>
                  <h3 className="font-serif text-xl font-bold text-[#1B0D0E] mt-1">{dish.name}</h3>
                  <p className="text-xs text-[#493428]/80 mt-2 line-clamp-2 leading-relaxed">
                    {dish.description}
                  </p>
                </div>
                <Link
                  to="/thuc-don"
                  className="mt-4 pt-3 border-t border-[#EAE0CE] text-xs font-semibold text-[#5D161A] hover:underline inline-flex items-center gap-1"
                >
                  <span>Xem trong thực đơn</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 5. GHÉ GÔM — Deep Burgundy Lattice Section (#5D161A) matching nhahanggom.vn */}
      <section id="ghe-gom" className="gom-lattice-bg text-[#FFFDF7] py-20 lg:py-24 border-t border-[#D8B76E]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <p className="text-xs uppercase tracking-[0.28em] text-[#D8B76E] font-semibold">
              Ghé GÔM · Đặt bàn tại GÔM
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl font-semibold leading-tight">
              Giữ một chỗ ngồi thật vui,
              <br />
              <span className="italic font-normal text-[#D8B76E]">mình gặp nhau hè!</span>
            </h2>

            <div className="space-y-3 text-sm text-[#F7F3EA]/90 pt-2">
              <p className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#D8B76E] shrink-0 mt-0.5" />
                <span>{RESTAURANT_INFO.address}</span>
              </p>
              <p className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-[#D8B76E] shrink-0" />
                <span>Mở cửa: {RESTAURANT_INFO.openTime} – {RESTAURANT_INFO.closeTime} hàng ngày</span>
              </p>
              <p className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-[#D8B76E] shrink-0" />
                <a
                  href={`tel:${RESTAURANT_INFO.hotline.replace(/\s+/g, '')}`}
                  className="font-bold text-[#D8B76E] hover:underline"
                >
                  Hotline: {RESTAURANT_INFO.hotline}
                </a>
              </p>
            </div>

            <div className="pt-3 flex flex-wrap gap-3">
              <Link
                to="/dat-ban"
                className="px-7 py-3.5 rounded-full bg-[#D8B76E] hover:bg-[#C4A156] text-[#1B0D0E] text-xs font-bold uppercase tracking-[0.18em] inline-flex items-center gap-2 transition shadow-lg"
              >
                <CalendarCheck className="w-4 h-4" />
                <span>Đặt bàn trực tuyến ngay</span>
              </Link>
              <Link
                to="/thuc-don"
                className="px-6 py-3.5 rounded-full border border-[#D8B76E]/55 hover:bg-white/10 text-[#FFFDF7] text-xs font-semibold uppercase tracking-[0.18em] transition"
              >
                Xem thực đơn
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="bg-[#1B0D0E]/60 border border-[#D8B76E]/35 p-2.5 shadow-2xl">
              <iframe
                title="Bản đồ Nhà hàng GÔM - 25 Lê Hồng Phong, Đà Nẵng"
                src="https://www.google.com/maps?q=25+Le+Hong+Phong,+Hai+Chau,+Da+Nang&output=embed"
                className="w-full h-80 sm:h-96 border-0"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
