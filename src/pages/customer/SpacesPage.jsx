import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Users, Check } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function SpacesPage() {
  const { db } = useApp();
  const navigate = useNavigate();

  const activeAreas = db.areas.filter((a) => a.isActive);

  return (
    <div>
      <section className="bg-[#29231D] text-[#FFFDF7] py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center">
          <p className="text-xs uppercase tracking-[0.25em] text-[#D8B76E] font-semibold">
            Không gian nhà hàng · 25 Lê Hồng Phong
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold mt-3">
            Mộc mạc, xanh mát và ấm cúng
          </h1>
          <p className="text-[#F8F3E8]/80 mt-4 max-w-2xl mx-auto text-sm sm:text-base">
            Bốn khu vực giả định cho hệ thống đặt bàn của GÔM gồm tổng cộng{' '}
            {db.tables.length} bàn, linh hoạt phục vụ cặp đôi, gia đình nhỏ đến tiệc liên hoan riêng
            tư.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
        {activeAreas.map((area, idx) => {
          const areaTables = db.tables.filter((t) => t.areaId === area.id);
          const totalSeats = areaTables.reduce((s, t) => s + t.capacity, 0);
          const reversed = idx % 2 === 1;

          return (
            <div
              key={area.id}
              className="bg-[#FFFDF7] border border-[#E2D6C3] grid grid-cols-1 lg:grid-cols-12 overflow-hidden"
            >
              <div className={`lg:col-span-6 ${reversed ? 'lg:order-2' : ''}`}>
                <img
                  src={area.image}
                  alt={area.name}
                  className="w-full h-72 lg:h-full object-cover min-h-[320px]"
                />
              </div>
              <div className="lg:col-span-6 p-7 sm:p-10 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#A4412A]">
                      Khu vực {area.code}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1 bg-[#F8F3E8] border border-[#EAE0CE] text-[#493428]">
                      <Users className="w-3.5 h-3.5 text-[#A4412A]" />
                      {areaTables.length} bàn · Tổng {totalSeats} chỗ ngồi
                    </span>
                  </div>
                  <h2 className="font-serif text-3xl font-bold text-[#29231D] mt-2">
                    {area.name}
                  </h2>
                  <p className="text-[#493428] mt-3 leading-relaxed">{area.description}</p>

                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-5">
                    {area.highlights.map((h) => (
                      <li key={h} className="flex items-center gap-2 text-sm text-[#493428]">
                        <Check className="w-4 h-4 text-[#354D37] shrink-0" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-5 pt-4 border-t border-[#EAE0CE]">
                    <p className="text-xs font-semibold text-[#493428]/75 mb-2">
                      Cấu trúc bàn khu vực {area.code}:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {areaTables.map((t) => (
                        <span
                          key={t.id}
                          className={`text-xs px-2.5 py-1 border ${
                            t.isLocked
                              ? 'bg-stone-100 text-stone-400 border-stone-300 line-through'
                              : 'bg-[#F8F3E8] text-[#29231D] border-[#D8CBB8]'
                          }`}
                        >
                          {t.code} ({t.capacity} chỗ)
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-7">
                  <button
                    onClick={() =>
                      navigate('/dat-ban', {
                        state: { prefill: { preferredAreaId: area.id } },
                      })
                    }
                    className="inline-flex items-center gap-2 px-5 py-3 bg-[#A4412A] hover:bg-[#86321E] text-white text-sm font-semibold uppercase tracking-wider transition"
                  >
                    <span>Đặt bàn tại {area.shortName}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
