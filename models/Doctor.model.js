const mongoose = require("mongoose");

const doctorSchema = new mongoose.Schema(
  {
    accountId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    fullName: { type: String, required: true },
    specialty: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Specialty",
      required: true,
    }, // Chuyên khoa
    clinic: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Clinic",
      required: true,
    },
    avatar: { type: String, default: "" },
    description: { type: String, default: "" },
    consultationFee: { type: Number, required: true, default: 100000 }, // Phí khám (VNĐ)
    isActive: { type: Boolean, default: true }, // Dùng để ẩn bác sĩ khỏi hệ thống (xóa mềm)
  },
  { timestamps: true },
);

module.exports = mongoose.model("Doctor", doctorSchema);
