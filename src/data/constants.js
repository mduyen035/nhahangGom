export const RESTAURANT_INFO = {
  brandName: 'GÔM',
  fullName: 'Nhà hàng GÔM — Ẩm thực đặc sản miền Trung',
  slogan: 'Quây tròn ăn uống. Xôm vui chuyện trò.',
  address: '25 Lê Hồng Phong, Hải Châu, Đà Nẵng',
  hotline: '0905 689 025',
  openTime: '06:30',
  closeTime: '22:00',
  website: 'https://nhahanggom.vn/',
};

export const DEFAULT_BOOKING_POLICY = {
  openTime: '06:30',
  closeTime: '22:00',
  defaultDurationMinutes: 90,
  slotIntervalMinutes: 30,
};

export const RESERVATION_STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  CANCELLED: 'cancelled',
};

export const RESERVATION_STATUS_META = {
  [RESERVATION_STATUS.PENDING]: {
    label: 'Chờ xác nhận',
    color: 'bg-amber-100 text-amber-900 border-amber-300',
    dot: 'bg-amber-500',
  },
  [RESERVATION_STATUS.CONFIRMED]: {
    label: 'Đã xác nhận',
    color: 'bg-[#354D37]/15 text-[#354D37] border-[#354D37]/40',
    dot: 'bg-[#354D37]',
  },
  [RESERVATION_STATUS.CANCELLED]: {
    label: 'Đã hủy',
    color: 'bg-stone-200 text-stone-700 border-stone-300',
    dot: 'bg-stone-500',
  },
};

export const ORDER_ITEM_STATUS = {
  PENDING: 'pending',
  PREPARING: 'preparing',
  SERVED: 'served',
};

export const ORDER_ITEM_STATUS_META = {
  [ORDER_ITEM_STATUS.PENDING]: {
    label: 'Chờ chuẩn bị',
    color: 'bg-amber-100 text-amber-900 border-amber-300',
  },
  [ORDER_ITEM_STATUS.PREPARING]: {
    label: 'Đang chuẩn bị',
    color: 'bg-sky-100 text-sky-900 border-sky-300',
  },
  [ORDER_ITEM_STATUS.SERVED]: {
    label: 'Đã phục vụ',
    color: 'bg-[#354D37]/15 text-[#354D37] border-[#354D37]/40',
  },
};

export const USER_ROLES = {
  CUSTOMER: 'customer',
  STAFF: 'staff',
  ADMIN: 'admin',
};

export const MEDIA_IMAGES = {
  heroFeast: '/images/dish-noodles.jpg',
  heroTable: '/images/space-indoor.jpg',
  heroFood: '/images/dish-banhxeo.jpg',
  areaIndoor: '/images/space-indoor.jpg',
  areaGarden: 'https://images.unsplash.com/photo-1600891964599-f61ba0e24092?auto=format&fit=crop&w=1200&q=85',
  areaWindow: '/images/space-window.jpg',
  areaPrivate: '/images/space-private.jpg',
  dishBanhXeo: '/images/dish-banhxeo.jpg',
  dishNoodles: '/images/dish-noodles.jpg',
  dishSalad: '/images/dish-seafood.jpg',
  dishSeafood: '/images/dish-seafood.jpg',
  dishMeat: '/images/dish-rice-meat.jpg',
  dishSoup: '/images/dish-seafood.jpg',
  dishRice: '/images/dish-rice-meat.jpg',
  dishDessert: '/images/dish-dessert.jpg',
};
