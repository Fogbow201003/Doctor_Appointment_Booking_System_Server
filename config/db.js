const mongoose = require("mongoose");

// Hàm kết nối tới MongoDB, được gọi 1 lần khi server khởi động (server.js)
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Lỗi kết nối MongoDB: ${error.message}`);
    process.exit(1); // Dừng server nếu không kết nối được DB
  }
};

module.exports = connectDB;
