const mongoose = require("mongoose");

const specialtySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true }, // VD: "Nội khoa"
    description: { type: String, default: "" },
    image: { type: String, default: "" }, // Tùy chọn: icon hoặc ảnh đại diện chuyên khoa
  },
  { timestamps: true },
);

module.exports = mongoose.model("Specialty", specialtySchema);
