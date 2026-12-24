# Website Đặt Bàn & Gọi Món — Nhà Hàng GÔM (Phiên bản Tinh gọn)

Ứng dụng web tương tác dành cho **Nhà hàng GÔM** (25 Lê Hồng Phong, Hải Châu, Đà Nẵng), xây dựng bằng **React + Vite + Tailwind CSS** và lưu dữ liệu đồng bộ trên `localStorage`.

## Chức năng chính

### Dành cho Khách hàng
- **Đặt bàn (`/dat-ban`)**: nhập ngày, giờ, số khách, họ tên, số điện thoại và ghi chú; tự động kiểm tra bàn trống đủ chỗ và tạo mã đặt bàn.
- **Gọi món (`/goi-mon`)**: xem thực đơn, tìm kiếm/lọc theo danh mục, chọn món và số lượng, chọn bàn đang ngồi và gửi yêu cầu gọi món theo bàn; xem trực tiếp trạng thái món ăn.

### Dành cho Nhân viên (`/admin`)
- **Quản lý đặt bàn (`/admin`)**: xem danh sách, lọc/tìm kiếm, xếp bàn (tự động chặn bàn thiếu chỗ và bàn bị trùng lịch), xác nhận hoặc hủy lượt đặt.
- **Quản lý gọi món (`/admin/goi-mon`)**: xem đơn món theo từng bàn và cập nhật trạng thái món (`Chờ chuẩn bị` → `Đang chuẩn bị` → `Đã phục vụ`).
- **Quản lý bàn và thực đơn (`/admin/ban-thuc-don`)**: thêm, sửa thông tin bàn (mã bàn, khu vực, sức chứa, khóa bàn), món ăn và giá món.

## Quy tắc cốt lõi
1. Bàn được xếp phải **đủ chỗ** (`capacity >= partySize`) và **không bị trùng lịch** (`newStart < existingEnd AND newEnd > existingStart`).
2. Mỗi đơn gọi món **bắt buộc phải gắn với một bàn** hợp lệ.

## Chạy dự án

```bash
cd nhahang-gom
npm install
npm run dev
```
