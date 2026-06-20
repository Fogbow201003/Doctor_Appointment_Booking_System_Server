# ⚙️ Doctor_Appointment_Booking_System - Backend (Server)

Đây là phần xử lý logic và cơ sở dữ liệu (Backend) của dự án, được xây dựng bằng **Node.js**.

## 🛠 Công nghệ sử dụng

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB

## ⚙️ Yêu cầu môi trường

- Node.js (khuyến nghị phiên bản LTS từ 18.x trở lên)
- Database Server đang chạy

## 🔑 Biến môi trường (Environment Variables)

Bạn cần tạo một file tên là `.env` ở thư mục gốc của `server` và cấu hình các biến sau dựa trên file `.env.example` (nếu có):

```env
PORT=3000
DATABASE_URL=your_database_connection_string
JWT_SECRET=your_jwt_secret_key

## Mail (SMTP - ví dụ dùng Gmail)
MAIL_HOST=Máy chủ gửi mail. Mặc định đoạn code của bạn dùng smtp.gmail.com (dành cho Gmail). Nếu dùng dịch vụ khác (như Outlook, Yahoo, SendGrid), bạn cần đổi lại tương ứng.
MAIL_PORT=587
MAIL_USER=Địa chỉ email dùng để gửi thư (ví dụ: nguyenvana@gmail.com).
MAIL_PASS=Mật khẩu ứng dụng (App Password) của email.
## Lưu ý quan trọng cho Gmail: Hiện tại Google không cho phép dùng mật khẩu đăng nhập thông thường. Bạn phải bật Xác minh 2 bước (2-Step Verification) cho tài khoản Google, sau đó tạo Mật khẩu ứng dụng (App Password) gồm 16 chữ cái và dán vào đây (không cần dấu cách).
```

## 🚀 Hướng dẫn cài đặt và chạy dự án

1. Cài đặt các gói thư viện
   Mở terminal tại thư mục server và chạy lệnh sau:

```
npm install
```

2. Chạy môi trường phát triển (Development)
   Chạy lệnh dưới đây để khởi động server với tính năng tự động tải lại (thường dùng chung với nodemon):

```
npm run dev
```

3. Chạy môi trường thực tế (Production)
   Khi deploy lên server thực tế, sử dụng lệnh:

```
npm start
```
