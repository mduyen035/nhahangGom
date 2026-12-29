# Website Đặt Bàn Trực Tuyến & Quản Lý Nhà Hàng GÔM

Ứng dụng web tương tác cho **Nhà hàng GÔM** (25 Lê Hồng Phong, Hải Châu, Đà Nẵng), xây dựng bằng **React + Vite + Tailwind CSS**.

## Quy trình nghiệp vụ

### 1. Khách hàng (không cần đăng nhập)
- **Xem thông tin & Khám phá thực đơn (`/`, `/thuc-don`)**: xem câu chuyện GÔM, không gian và danh sách món ăn đặc sản miền Trung.
- **Đặt bàn trực tuyến (`/dat-ban`)**: nhập ngày, giờ, số khách, họ tên, số điện thoại và ghi chú; có tùy chọn **đặt món trước cùng lúc đặt bàn** để bếp chuẩn bị. *(Việc gọi món trực tiếp tại bàn do nhân viên order thực hiện.)*
- **Tra cứu bàn đã đặt**: bấm nút *Tra cứu bàn đã đặt* trên trang Đặt bàn và nhập tên + số điện thoại.

### 2. Nhân viên & Admin (bắt buộc đăng nhập tại `/login`)
- **Nhân viên (`nhanvien` / `123`)**:
  - **Quản lý đặt bàn (`/admin`)**: xem danh sách, lọc/tìm kiếm, xếp bàn (đủ chỗ & không trùng lịch), xác nhận đặt bàn (tự động chuyển món đặt trước sang Quản lý gọi món gắn với bàn vừa xếp) hoặc huỷ đặt bàn.
  - **Quản lý gọi món (`/admin/goi-mon`)**: tạo **order trực tiếp tại bàn** cho khách đang ngồi, theo dõi cả **order tại bàn** lẫn **món đặt trước**, và cập nhật trạng thái từng món (*Chờ chuẩn bị → Đang chuẩn bị → Đã phục vụ*).
- **Admin (`admin` / `123`)**: kế thừa toàn bộ quyền của Nhân viên và bổ sung **Quản lý bàn & Menu (`/admin/ban-thuc-don`)** để thêm/sửa thông tin bàn, món ăn và giá món.

## Chạy dự án

```bash
npm install
npm run dev
```
