import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Shuffle,
  Plus,
  Minus,
  Trash2,
  ArrowRight,
  Users,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatVND } from '../../utils/dateUtils';

export function BayMamPage() {
  const {
    db,
    tray,
    trayTotal,
    setTrayPartySize,
    replaceTrayItems,
    addToTray,
    updateTrayItemQty,
    removeFromTray,
    notify,
  } = useApp();

  const navigate = useNavigate();
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [activeCat, setActiveCat] = useState('all');

  const pickRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];

  // Generate a well-balanced Central Vietnam meal tray based on party size
  const handleRandomizeTray = () => {
    setSpinning(true);
    setRotation((prev) => prev + 360);

    setTimeout(() => {
      const byCat = (catId) => db.menuItems.filter((m) => m.categoryId === catId);
      const count = tray.partySize;
      const chosen = [];

      const addUnique = (dish, qty = 1) => {
        if (!dish) return;
        const existing = chosen.find((c) => c.menuItemId === dish.id);
        if (existing) {
          existing.quantity += qty;
        } else {
          chosen.push({
            menuItemId: dish.id,
            name: dish.name,
            price: dish.price,
            image: dish.image,
            categoryId: dish.categoryId,
            quantity: qty,
          });
        }
      };

      // Always include 1 signature local dish
      addUnique(pickRandom(byCat('cat-local')), count >= 6 ? 2 : 1);
      // 1 salad/veggie
      addUnique(pickRandom(byCat('cat-salad')), 1);
      // 1 seafood or meat
      addUnique(pickRandom(byCat('cat-seafood')), 1);
      if (count >= 3) {
        addUnique(pickRandom(byCat('cat-meat')), 1);
      }
      // 1 soup/hotpot for 4+ guests
      if (count >= 4) {
        addUnique(pickRandom(byCat('cat-soup')), 1);
      }
      // 1 rice dish
      addUnique(pickRandom(byCat('cat-rice')), count >= 6 ? 2 : 1);
      // Drinks/dessert
      addUnique(pickRandom(byCat('cat-dessert')), Math.min(count, 4));

      replaceTrayItems(chosen, count);
      setSpinning(false);
      notify(`GÔM đã bày xong mâm cơm gợi ý cho ${count} người!`, 'success');
    }, 450);
  };

  const avgPerPerson = tray.partySize > 0 ? Math.round(trayTotal / tray.partySize) : 0;

  const displayedMenu = useMemo(() => {
    if (activeCat === 'all') return db.menuItems;
    return db.menuItems.filter((m) => m.categoryId === activeCat);
  }, [db.menuItems, activeCat]);

  const handleBookWithTray = () => {
    navigate('/dat-ban', {
      state: {
        fromTray: true,
        prefill: {
          adults: tray.partySize,
          children: 0,
        },
      },
    });
  };

  // Position dishes around the round ceramic tray (max 7 visual plates)
  const visualPlates = tray.items.slice(0, 7);

  return (
    <div>
      {/* Dark Heritage Header inspired by GÔM #boc-mam */}
      <section className="bg-[#1E1712] text-[#FFFDF7] py-14 border-b border-[#C49A60]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-[#D8B76E] font-semibold">
                Bày mâm trực tuyến · Trải nghiệm đặc trưng GÔM
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl font-bold mt-2">
                Hôm nay đi mấy người,{' '}
                <span className="italic text-[#E4C786]">ăn mâm chi hè?</span>
              </h1>
              <p className="text-sm text-[#F8F3E8]/80 mt-3 max-w-2xl">
                Chọn số người ăn, nhấn xoay mâm để GÔM gợi ý mâm cơm miền Trung cân đối hoặc tự tay
                chọn từng món yêu thích. Sau đó đính kèm thẳng vào đơn đặt bàn.
              </p>
            </div>

            {/* Party Size + Spin CTA */}
            <div className="flex flex-wrap items-center gap-3 bg-[#29231D] border border-[#C49A60]/40 p-3">
              <div className="flex items-center gap-2 px-2">
                <Users className="w-4 h-4 text-[#D8B76E]" />
                <span className="text-xs text-[#F8F3E8]/80">Số người:</span>
                <button
                  onClick={() => setTrayPartySize(tray.partySize - 1)}
                  className="w-7 h-7 border border-[#C49A60]/40 flex items-center justify-center hover:bg-white/10"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-7 text-center font-serif text-lg font-bold text-[#E4C786]">
                  {tray.partySize}
                </span>
                <button
                  onClick={() => setTrayPartySize(tray.partySize + 1)}
                  className="w-7 h-7 border border-[#C49A60]/40 flex items-center justify-center hover:bg-white/10"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                onClick={handleRandomizeTray}
                disabled={spinning}
                className="px-5 py-2.5 bg-[#D8B76E] hover:bg-[#C49A60] text-[#29231D] text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 transition"
              >
                <Shuffle className={`w-4 h-4 ${spinning ? 'animate-spin' : ''}`} />
                <span>{spinning ? 'Đang bày mâm...' : 'Bày mâm ngẫu nhiên'}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Interactive Round Table + Summary Panel */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Interactive Wooden Round Table Visual */}
          <div className="lg:col-span-7 bg-[#29231D] text-[#FFFDF7] border border-[#493428] p-6 sm:p-10 flex flex-col items-center justify-center relative overflow-hidden min-h-[460px]">
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#D8B76E] mb-4">
              Chạm mâm gỗ để xoay & gợi ý mâm mới
            </p>

            {/* Wooden round dining table */}
            <div className="relative w-72 h-72 sm:w-96 sm:h-96 flex items-center justify-center">
              {/* Outer wooden rim */}
              <div className="absolute inset-0 rounded-full bg-[#493428] border-4 border-[#6B4E3D] shadow-2xl" />
              {/* Inner ceramic lazy susan */}
              <motion.button
                type="button"
                onClick={handleRandomizeTray}
                animate={{ rotate: rotation }}
                transition={{ duration: 0.7, ease: 'easeOut' }}
                className="relative w-60 h-60 sm:w-80 sm:h-80 rounded-full bg-[#36261E] border-2 border-[#D8B76E]/50 flex items-center justify-center cursor-pointer group"
                title="Nhấn để bày mâm ngẫu nhiên"
              >
                {/* Center emblem */}
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#A4412A] border-2 border-[#D8B76E] flex flex-col items-center justify-center z-10 shadow-lg group-hover:scale-105 transition">
                  <Sparkles className="w-4 h-4 text-[#E4C786]" />
                  <span className="font-serif text-xs font-bold tracking-widest mt-0.5">GÔM</span>
                </div>

                {/* Dishes arranged circularly */}
                {visualPlates.map((plate, idx) => {
                  const angle = (idx / visualPlates.length) * 2 * Math.PI - Math.PI / 2;
                  const radius = 36; // percent
                  const left = 50 + radius * Math.cos(angle);
                  const top = 50 + radius * Math.sin(angle);
                  return (
                    <div
                      key={plate.menuItemId}
                      style={{
                        left: `${left}%`,
                        top: `${top}%`,
                        transform: `translate(-50%, -50%) rotate(${-rotation}deg)`,
                      }}
                      className="absolute w-16 h-16 sm:w-20 sm:h-20 rounded-full border-2 border-[#F8F3E8] overflow-hidden shadow-lg bg-[#FFFDF7]"
                      title={`${plate.name} (x${plate.quantity})`}
                    >
                      <img
                        src={plate.image}
                        alt={plate.name}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute bottom-0 inset-x-0 bg-black/70 text-[9px] text-white text-center py-0.5 truncate px-1">
                        x{plate.quantity}
                      </span>
                    </div>
                  );
                })}
              </motion.button>
            </div>

            {tray.items.length === 0 ? (
              <p className="mt-6 text-sm text-[#F8F3E8]/75 text-center max-w-md">
                Mâm cơm đang trống. Nhấn vào nút <strong className="text-[#D8B76E]">Bày mâm ngẫu nhiên</strong> hoặc chọn món bên dưới để sắp lên bàn.
              </p>
            ) : (
              <div className="mt-6 flex flex-wrap justify-center gap-2 max-w-lg">
                {tray.items.map((item) => (
                  <span
                    key={item.menuItemId}
                    className="text-[11px] px-2.5 py-1 bg-[#493428] border border-[#C49A60]/30 text-[#F8F3E8]"
                  >
                    {item.name} × {item.quantity}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Tray Summary & CTA */}
          <div className="lg:col-span-5 bg-[#FFFDF7] border border-[#D8CBB8] p-6">
            <div className="flex items-center justify-between pb-4 border-b border-[#EAE0CE]">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-[#A4412A] font-semibold">
                  Mâm cơm dự kiến cho {tray.partySize} người
                </p>
                <h2 className="font-serif text-2xl font-bold text-[#29231D]">
                  Danh sách món trên mâm
                </h2>
              </div>
              <span className="px-2.5 py-1 bg-[#F8F3E8] border border-[#D8CBB8] text-xs font-bold text-[#493428]">
                {tray.items.reduce((s, i) => s + i.quantity, 0)} phần
              </span>
            </div>

            {tray.items.length === 0 ? (
              <div className="py-10 text-center space-y-3">
                <p className="text-sm text-[#493428]/80">Chưa có món nào trên mâm.</p>
                <button
                  onClick={handleRandomizeTray}
                  className="px-4 py-2 bg-[#A4412A] text-white text-xs font-semibold uppercase tracking-wider"
                >
                  Gợi ý mâm cho {tray.partySize} người
                </button>
              </div>
            ) : (
              <ul className="divide-y divide-[#EAE0CE] max-h-72 overflow-y-auto my-3 pr-1">
                {tray.items.map((item) => (
                  <li key={item.menuItemId} className="py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-11 h-11 object-cover border border-[#D8CBB8] shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#29231D] truncate">{item.name}</p>
                        <p className="text-xs text-[#A4412A] font-medium">
                          {formatVND(item.price)} × {item.quantity} ={' '}
                          <strong>{formatVND(item.price * item.quantity)}</strong>
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => updateTrayItemQty(item.menuItemId, -1)}
                        className="w-7 h-7 border border-[#D8CBB8] flex items-center justify-center hover:bg-[#F8F3E8]"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-6 text-center text-xs font-bold">{item.quantity}</span>
                      <button
                        onClick={() => updateTrayItemQty(item.menuItemId, 1)}
                        className="w-7 h-7 border border-[#D8CBB8] flex items-center justify-center hover:bg-[#F8F3E8]"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => removeFromTray(item.menuItemId)}
                        className="p-1.5 text-[#493428]/50 hover:text-[#A4412A]"
                        aria-label="Xóa món"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            {/* Totals */}
            <div className="mt-4 pt-4 border-t border-[#EAE0CE] space-y-2.5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-[#493428]">Tổng chi phí dự kiến:</span>
                <span className="font-serif text-2xl font-bold text-[#A4412A]">
                  {formatVND(trayTotal)}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs bg-[#F8F3E8] px-3 py-2 border border-[#EAE0CE]">
                <span className="text-[#493428]">Chi phí trung bình / người ({tray.partySize} khách):</span>
                <span className="font-bold text-[#354D37]">{formatVND(avgPerPerson)} / người</span>
              </div>

              <p className="text-[11px] text-[#493428]/75 leading-relaxed pt-1">
                <CheckCircle2 className="w-3.5 h-3.5 inline mr-1 text-[#354D37]" />
                Mâm món chỉ giúp nhà hàng tham khảo và chuẩn bị nguyên liệu tươi trước, không tự
                động tạo hóa đơn hay yêu cầu đặt cọc.
              </p>

              <button
                onClick={handleBookWithTray}
                className="w-full mt-2 py-3.5 px-5 bg-[#A4412A] hover:bg-[#86321E] text-[#FFFDF7] text-sm font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 transition shadow-md"
              >
                <span>ĐẶT BÀN VỚI MÂM NÀY</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Quick Add Dish Section */}
        <div className="mt-14">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="font-serif text-2xl font-bold text-[#29231D]">
                Thêm hoặc thay đổi món trên mâm
              </h2>
              <p className="text-xs text-[#493428]/75 mt-0.5">
                Nhấn "+ Thêm" để bổ sung trực tiếp lên mâm cơm tròn phía trên.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={() => setActiveCat('all')}
                className={`px-3 py-1.5 text-xs font-semibold border ${
                  activeCat === 'all'
                    ? 'bg-[#493428] text-white border-[#493428]'
                    : 'bg-[#FFFDF7] text-[#493428] border-[#D8CBB8]'
                }`}
              >
                Tất cả
              </button>
              {db.menuCategories.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setActiveCat(c.id)}
                  className={`px-3 py-1.5 text-xs font-semibold border ${
                    activeCat === c.id
                      ? 'bg-[#493428] text-white border-[#493428]'
                      : 'bg-[#FFFDF7] text-[#493428] border-[#D8CBB8]'
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {displayedMenu.map((dish) => (
              <div
                key={dish.id}
                className="bg-[#FFFDF7] border border-[#E2D6C3] p-3 flex items-center gap-3 justify-between"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={dish.image}
                    alt={dish.name}
                    className="w-14 h-14 object-cover border border-[#EAE0CE] shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#29231D] line-clamp-2">{dish.name}</p>
                    <p className="text-xs font-bold text-[#A4412A] mt-0.5">{formatVND(dish.price)}</p>
                  </div>
                </div>
                <button
                  onClick={() => addToTray(dish)}
                  className="shrink-0 px-2.5 py-1.5 bg-[#F8F3E8] hover:bg-[#A4412A] hover:text-white border border-[#D8CBB8] text-[#493428] text-xs font-semibold transition"
                >
                  + Thêm
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
