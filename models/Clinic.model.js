const mongoose = require('mongoose');

// Đại diện cho 3 khu vực phòng khám của hệ thống
const clinicSchema = new mongoose.Schema(
  {
    name: { type: String, required: true }, // VD: "Phòng khám Quận 1"
    address: { type: String, required: true },
    phone: { type: String },
    workingHours: { type: String, default: '07:00 - 17:00' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Clinic', clinicSchema);
