const mongoose = require("mongoose");

// Lưu chung cả Admin và Patient, phân biệt qua trường "role"
const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true }, // Đã mã hóa bằng Bcrypt
    phone: { type: String, trim: true },
    role: {
      type: String,
      enum: ["patient", "admin", "doctor"],
      default: "patient",
    },
    balance: { type: Number, default: 0, min: 0 }, // Số dư tài khoản (VNĐ)
    isActive: { type: Boolean, default: true }, // Dùng để khóa/mở khóa tài khoản
  },
  { timestamps: true },
);

module.exports = mongoose.model("User", userSchema);
