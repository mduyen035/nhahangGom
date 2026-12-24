import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { MEDIA_IMAGES } from '../../data/constants';

const FIVE_FRESH = [
  {
    code: '01',
    title: 'Sản phẩm tươi ngon',
    desc: 'Hải sản đánh bắt trong ngày tại biển Đà Nẵng, rau thơm từ làng rau Trà Quế, sợi cao lầu nước tro củi phố Hội.',
  },
  {
    code: '02',
    title: 'Bầu không khí tươi vui',
    desc: 'Âm thanh rộn ràng bên mâm cơm chung, nơi gia đình và bạn bè tạm gác bận rộn để xôm vui chuyện trò.',
  },
  {
    code: '03',
    title: 'Nét đẹp truyền thống tươi mới',
    desc: 'Kế thừa công thức cổ truyền nhưng trình bày chỉn chu, phù hợp khẩu vị đa thế hệ và nhịp sống hiện đại.',
  },
  {
    code: '04',
    title: 'Tình người tươi tắn',
    desc: 'Sự hiếu khách chân thành, mộc mạc của người miền Trung trong từng lời chào và cách chăm chút bàn ăn.',
  },
  {
    code: '05',
    title: 'Không gian tươi xanh',
    desc: 'Ngôi nhà mang dấu ấn kiến trúc 1969 tại 25 Lê Hồng Phong hòa cùng cây xanh, gạch đất nung và đồ gốm thủ công.',
  },
];

export function StoryPage() {
  const [activeTab, setActiveTab] = useState(0);

  return (
    <div>
      {/* Editorial Hero */}
      <section className="bg-[#29231D] text-[#FFFDF7] py-16 sm:py-24">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center">
          <p className="text-xs uppercase tracking-[0.25em] text-[#D8B76E] font-semibold">
            Chuyện GÔM · Nhà hàng ẩm thực đặc sản miền Trung
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold mt-4 leading-tight">
            Từ chữ “Gôm” bình dị đến mâm cơm sum vầy xứ Quảng
          </h1>
          <p className="text-[#F8F3E8]/80 mt-5 max-w-2xl mx-auto leading-relaxed">
            Trong tiếng miền Trung, “gôm” là gom góp, tụ hội. Nhà hàng GÔM ra đời với mong muốn gom
            những món ngon tinh túy nhất của dải đất miền Trung nắng gió về trên một chiếc bàn gỗ mộc.
          </p>
        </div>
      </section>

      {/* Story Content */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6">
            <img
              src={MEDIA_IMAGES.areaIndoor}
              alt="Không gian bên trong Nhà hàng GÔM"
              className="w-full h-[420px] object-cover border border-[#D8CBB8]"
            />
          </div>
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs uppercase tracking-[0.2em] text-[#A4412A] font-semibold">
              Dấu ấn 1969 · 25 Lê Hồng Phong
            </p>
            <h2 className="font-serif text-3xl font-bold text-[#29231D]">
              Nếp nhà xưa giữa lòng Đà Nẵng
            </h2>
            <p className="text-[#493428] leading-relaxed">
              Thay vì xây mới hoàn toàn, GÔM gìn giữ kết cấu ngôi nhà cổ mang hơi thở 1969, điểm
              xuyết thêm tường vôi kem, mái ngói đất nung, khung cửa chớp gỗ và bộ sưu tập gốm
              thủ công mộc mạc. Mỗi góc nhỏ đều đón ánh nắng sớm và gió trời tự nhiên.
            </p>
            <p className="text-[#493428] leading-relaxed">
              Bên cạnh đó, hệ thống đặt bàn trực tuyến mới giúp thực khách chủ động chọn khung giờ,
              khu vực yêu thích và bày trước mâm món dự kiến để đội ngũ bếp và lễ tân chuẩn bị chu
              đáo nhất trước khi khách ghé quán.
            </p>
          </div>
        </div>

        {/* Interactive 5 Tươi */}
        <div className="bg-[#FFFDF7] border border-[#E2D6C3] p-6 sm:p-10">
          <p className="text-xs uppercase tracking-[0.2em] text-[#A4412A] font-semibold">
            Triết lý phục vụ của GÔM
          </p>
          <h2 className="font-serif text-3xl font-bold text-[#29231D] mt-2">
            2 Đậm · 5 Tươi
          </h2>

          <div className="mt-6 flex flex-wrap gap-2 border-b border-[#EAE0CE] pb-4">
            {FIVE_FRESH.map((item, idx) => (
              <button
                key={item.code}
                onClick={() => setActiveTab(idx)}
                className={`px-4 py-2 text-xs sm:text-sm font-semibold transition ${
                  activeTab === idx
                    ? 'bg-[#A4412A] text-white'
                    : 'bg-[#F8F3E8] text-[#493428] hover:bg-[#EAE0CE]'
                }`}
              >
                {item.code}. {item.title}
              </button>
            ))}
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-7 space-y-3">
              <span className="font-serif text-4xl font-bold text-[#C49A60]">
                {FIVE_FRESH[activeTab].code}
              </span>
              <h3 className="font-serif text-2xl font-bold text-[#29231D]">
                {FIVE_FRESH[activeTab].title}
              </h3>
              <p className="text-[#493428] leading-relaxed">{FIVE_FRESH[activeTab].desc}</p>
            </div>
            <div className="md:col-span-5">
              <img
                src={MEDIA_IMAGES.dishNoodles}
                alt={FIVE_FRESH[activeTab].title}
                className="w-full h-56 object-cover border border-[#D8CBB8]"
              />
            </div>
          </div>
        </div>

        <div className="text-center">
          <Link
            to="/dat-ban"
            className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#A4412A] hover:bg-[#86321E] text-white text-sm font-semibold uppercase tracking-wider transition"
          >
            <span>Đặt bàn trải nghiệm tại GÔM</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
