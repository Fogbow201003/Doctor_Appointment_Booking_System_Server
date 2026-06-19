require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
require("./config/mail"); // Khởi tạo & kiểm tra mail transporter ngay khi start server
const routes = require("./routes/index");

const app = express();
const dns = require("dns/promises"); // or use require('dns/promises')
dns.setServers(["8.8.8.8", "1.1.1.1"]);

// Kết nối Database
connectDB();

// Middlewares cơ bản
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Log thời gian phản hồi của từng API - phục vụ yêu cầu phi chức năng (API < 2s)
app.use((req, res, next) => {
  const start = Date.now();
  res.on("finish", () => {
    const duration = Date.now() - start;
    console.log(
      `${req.method} ${req.originalUrl} - ${res.statusCode} - ${duration}ms`,
    );
  });
  next();
});

// Routes chính của hệ thống
app.use("/api", routes);

// Route kiểm tra server còn sống
app.get("/", (req, res) => {
  res.json({ message: "Doctor Appointment Booking System API đang hoạt động" });
});

// Middleware xử lý 404 - không khớp route nào
app.use((req, res) => {
  res.status(404).json({ message: "Không tìm thấy endpoint" });
});

// Middleware xử lý lỗi chung (đặt cuối cùng)
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: "Lỗi server nội bộ", error: err.message });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server đang chạy tại http://localhost:${PORT}`);
});
