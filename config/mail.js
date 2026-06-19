const nodemailer = require("nodemailer");

// Transporter dùng chung cho toàn hệ thống (mail xác nhận đặt lịch, hủy lịch, phản hồi feedback...)
const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST || "smtp.gmail.com",
  port: Number(process.env.MAIL_PORT) || 587,
  secure: false, // true nếu dùng port 465
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS, // Với Gmail cần dùng "App Password", không dùng mật khẩu thường
  },
});

// Kiểm tra cấu hình mail ngay khi server khởi động để phát hiện lỗi sớm
transporter.verify((error) => {
  if (error) {
    console.error("Lỗi cấu hình mail server:", error.message);
  } else {
    console.log("Mail server đã sẵn sàng gửi email");
  }
});

module.exports = transporter;
