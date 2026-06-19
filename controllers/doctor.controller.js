const Doctor = require("../models/Doctor.model");
const Clinic = require("../models/Clinic.model");

// [GET] /api/doctors?clinicId=&specialty=&search= - Tìm kiếm/xem bác sĩ tại 3 khu vực phòng khám
const getDoctors = async (req, res) => {
  try {
    const { clinicId, specialty, search } = req.query;
    const filter = { isActive: true };

    if (clinicId) filter.clinic = clinicId;
    if (specialty) filter.specialty = specialty;
    if (search) filter.fullName = { $regex: search, $options: "i" };

    const doctors = await Doctor.find(filter)
      .populate("clinic", "name address")
      .populate("specialty", "name");
    return res.status(200).json({ doctors });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Lỗi server", error: error.message });
  }
};

// [GET] /api/doctors/:id - Xem chi tiết 1 bác sĩ
const getDoctorById = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id)
      .populate("clinic", "name address")
      .populate("specialty", "name");
    if (!doctor)
      return res.status(404).json({ message: "Không tìm thấy bác sĩ" });
    return res.status(200).json({ doctor });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Lỗi server", error: error.message });
  }
};

// [GET] /api/doctors/clinics - Danh sách 3 khu vực phòng khám
const getClinics = async (req, res) => {
  try {
    const clinics = await Clinic.find();
    return res.status(200).json({ clinics });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Lỗi server", error: error.message });
  }
};

// ----- Các hàm dưới đây chỉ Admin được gọi (route đã chặn qua middleware) -----

// [POST] /api/admin/doctors
const createDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.create(req.body);
    return res.status(201).json({ message: "Tạo bác sĩ thành công", doctor });
  } catch (error) {
    return res
      .status(400)
      .json({ message: "Lỗi tạo bác sĩ", error: error.message });
  }
};

// [PUT] /api/admin/doctors/:id
const updateDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    if (!doctor)
      return res.status(404).json({ message: "Không tìm thấy bác sĩ" });
    return res.status(200).json({ message: "Cập nhật thành công", doctor });
  } catch (error) {
    return res
      .status(400)
      .json({ message: "Lỗi cập nhật", error: error.message });
  }
};

// [DELETE] /api/admin/doctors/:id - Xóa mềm (chỉ ẩn khỏi hệ thống, không xóa dữ liệu)
const deleteDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true },
    );
    if (!doctor)
      return res.status(404).json({ message: "Không tìm thấy bác sĩ" });
    return res.status(200).json({ message: "Đã ẩn bác sĩ khỏi hệ thống" });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Lỗi server", error: error.message });
  }
};

module.exports = {
  getDoctors,
  getDoctorById,
  getClinics,
  createDoctor,
  updateDoctor,
  deleteDoctor,
};
