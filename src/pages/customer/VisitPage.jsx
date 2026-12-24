import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Clock, ExternalLink, Info, ArrowRight } from 'lucide-react';
import { RESTAURANT_INFO } from '../../data/constants';
import { useApp } from '../../context/AppContext';

export function VisitPage() {
  const { db } = useApp();

  return (
    <div>
      <section className="bg-[#5D161A] text-[#FFFDF7] py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center">
          <p className="text-xs uppercase tracking-[0.25em] text-[#D8B76E] font-semibold">
            Ghé GÔM · Đà Nẵng
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold mt-3">
            Mình gặp nhau hè!
          </h1>
          <p className="text-[#F8F3E8]/85 mt-4 max-w-xl mx-auto">
            Nhà hàng GÔM mở cửa đón khách từ bữa sáng sớm đến bữa tối sum vầy tại trung tâm quận
            Hải Châu.
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#FFFDF7] border border-[#E2D6C3] p-7 space-y-5">
            <h2 className="font-serif text-2xl font-bold text-[#29231D]">Thông tin liên hệ</h2>

            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#A4412A] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs uppercase tracking-wider text-[#493428]/70 font-semibold">
                  Địa chỉ
                </p>
                <p className="text-sm font-medium text-[#29231D] mt-0.5">
                  {RESTAURANT_INFO.address}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-[#A4412A] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs uppercase tracking-wider text-[#493428]/70 font-semibold">
                  Hotline đặt bàn
                </p>
                <a
                  href={`tel:${RESTAURANT_INFO.hotline.replace(/\s+/g, '')}`}
                  className="text-base font-bold text-[#A4412A] hover:underline mt-0.5 inline-block"
                >
                  {RESTAURANT_INFO.hotline}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-[#A4412A] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs uppercase tracking-wider text-[#493428]/70 font-semibold">
                  Giờ hoạt động
                </p>
                <p className="text-sm font-medium text-[#29231D] mt-0.5">
                  {db.policy.openTime} – {db.policy.closeTime} (Tất cả các ngày trong tuần)
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-[#EAE0CE] flex flex-col gap-2.5">
              <Link
                to="/dat-ban"
                className="w-full py-3 px-4 bg-[#A4412A] hover:bg-[#86321E] text-white text-sm font-semibold uppercase tracking-wider inline-flex items-center justify-center gap-2 transition"
              >
                <span>Đặt bàn trực tuyến ngay</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href={RESTAURANT_INFO.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="w-full py-2.5 px-4 border border-[#493428] text-[#493428] hover:bg-[#F8F3E8] text-sm font-semibold inline-flex items-center justify-center gap-2 transition"
              >
                <span>Mở Google Maps chỉ đường</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div className="bg-[#FFFDF7] border border-[#E2D6C3] p-6">
            <h3 className="font-serif text-lg font-bold text-[#29231D] flex items-center gap-2">
              <Info className="w-4 h-4 text-[#A4412A]" />
              Phân biệt thông tin công khai & giả định demo
            </h3>
            <ul className="text-xs text-[#493428] space-y-2 mt-3 leading-relaxed">
              <li>
                <strong>Thông tin công khai:</strong> Tên thương hiệu GÔM, địa chỉ 25 Lê Hồng Phong,
                Hotline 0905 689 025, giờ mở cửa 06:30 – 22:00, khẩu hiệu “Quây tròn ăn uống. Xôm
                vui chuyện trò.”, danh mục thực đơn đặc sản miền Trung.
              </li>
              <li>
                <strong>Quy tắc giả định cho đồ án:</strong> 4 khu vực với 18 bàn mẫu (A01–D04),
                thời lượng giữ bàn {db.policy.defaultDurationMinutes} phút, khung giờ cách nhau{' '}
                {db.policy.slotIntervalMinutes} phút, quy trình duyệt đặt chỗ 6 trạng thái.
              </li>
            </ul>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="bg-[#FFFDF7] border border-[#E2D6C3] p-3 h-full min-h-[420px] flex flex-col">
            <iframe
              title="Bản đồ vị trí Nhà hàng GÔM - 25 Lê Hồng Phong, Đà Nẵng"
              src="https://www.google.com/maps?q=25+Le+Hong+Phong,+Hai+Chau,+Da+Nang&output=embed"
              className="w-full flex-1 min-h-[380px] border-0"
              loading="lazy"
            />
            <div className="px-3 pt-3 pb-1 flex items-center justify-between text-xs text-[#493428]/75">
              <span>25 Lê Hồng Phong, Phước Ninh, Hải Châu, Đà Nẵng</span>
              <span>Có chỗ đậu xe máy & ô tô gần nhà hàng</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
