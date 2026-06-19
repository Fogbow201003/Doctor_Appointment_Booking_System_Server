const Specialty = require("../models/Specialty.model");
const Doctor = require("../models/Doctor.model");

// [GET] /api/specialties (Public)
const getAllSpecialties = async (req, res) => {
  try {
    const specialties = await Specialty.find();
    return res.status(200).json({ specialties });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Lỗi server", error: error.message });
  }
};

// [POST] /api/specialties (Admin)
const createSpecialty = async (req, res) => {
  try {
    const specialty = await Specialty.create(req.body);
    return res
      .status(201)
      .json({ message: "Tạo chuyên khoa thành công", specialty });
  } catch (error) {
    return res.status(400).json({ message: "Lỗi tạo", error: error.message });
  }
};

// [PUT] /api/specialties/:id (Admin)
const updateSpecialty = async (req, res) => {
  try {
    const specialty = await Specialty.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true },
    );
    if (!specialty) return res.status(404).json({ message: "Không tìm thấy" });
    return res.status(200).json({ message: "Cập nhật thành công", specialty });
  } catch (error) {
    return res
      .status(400)
      .json({ message: "Lỗi cập nhật", error: error.message });
  }
};

// [DELETE] /api/specialties/:id (Admin)
const deleteSpecialty = async (req, res) => {
  try {
    // Kiểm tra xem có bác sĩ nào đang dùng chuyên khoa này không
    const doctorUsing = await Doctor.findOne({ specialty: req.params.id });
    if (doctorUsing) {
      return res
        .status(400)
        .json({
          message: "Không thể xóa vì đang có bác sĩ thuộc chuyên khoa này",
        });
    }

    await Specialty.findByIdAndDelete(req.params.id);
    return res.status(200).json({ message: "Xóa chuyên khoa thành công" });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Lỗi server", error: error.message });
  }
};

module.exports = {
  getAllSpecialties,
  createSpecialty,
  updateSpecialty,
  deleteSpecialty,
};
