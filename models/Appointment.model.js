const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    }, // null = ô còn trống
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      required: true,
    },
    clinic: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Clinic",
      required: true,
    },
    date: { type: String, required: true }, // Định dạng YYYY-MM-DD
    timeSlot: { type: String, required: true }, // VD: "08:00 - 08:30"
    status: {
      type: String,
      enum: ["available", "booked", "cancelled", "completed"],
      default: "available",
    },
    fee: { type: Number, default: 0 },
    bookedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

// Đảm bảo 1 bác sĩ - 1 ngày - 1 giờ chỉ có duy nhất 1 bản ghi (chống trùng lịch)
appointmentSchema.index({ doctor: 1, date: 1, timeSlot: 1 }, { unique: true });

module.exports = mongoose.model("Appointment", appointmentSchema);
