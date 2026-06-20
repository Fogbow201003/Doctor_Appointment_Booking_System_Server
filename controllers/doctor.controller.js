const Doctor = require("../models/Doctor.model");
const Clinic = require("../models/Clinic.model");
const User = require("../models/User.model");
const bcrypt = require("bcryptjs");
const Appointment = require("../models/Appointment.model");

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
    const {
      fullName,
      email,
      password,
      phone,
      specialty,
      clinic,
      consultationFee,
    } = req.body;

    // 1. Kiểm tra email đã tồn tại chưa
    const existingUser = await User.findOne({ email });
    if (existingUser)
      return res.status(400).json({ message: "Email này đã được sử dụng!" });

    // 2. Tạo tài khoản User (Role: doctor)
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await User.create({
      fullName,
      email,
      password: hashedPassword,
      phone,
      role: "doctor", // Phân quyền là bác sĩ
    });

    // 3. Tạo hồ sơ Bác sĩ liên kết với tài khoản vừa tạo
    const doctor = await Doctor.create({
      accountId: newUser._id,
      fullName,
      specialty,
      clinic,
      consultationFee,
    });

    return res
      .status(201)
      .json({ message: "Thêm Bác sĩ và cấp tài khoản thành công", doctor });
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
    // 1. Kiểm tra xem bác sĩ có đang có lịch hẹn nào khách ĐÃ ĐẶT không
    const activeAppointment = await Appointment.findOne({
      doctor: req.params.id,
      status: "booked",
    });

    if (activeAppointment) {
      return res.status(400).json({
        message:
          "Không thể ẩn Bác sĩ này vì đang có bệnh nhân đã đặt lịch. Vui lòng xử lý/hủy các lịch khám trước!",
      });
    }

    // 2. Nếu không có lịch vướng mắc, tiến hành ẩn Bác sĩ (Soft delete)
    const doctor = await Doctor.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true },
    );
    if (!doctor)
      return res.status(404).json({ message: "Không tìm thấy bác sĩ" });

    // 3. Xóa toàn bộ các ô lịch "trống" (available) của bác sĩ này để bệnh nhân không thấy nữa
    await Appointment.deleteMany({
      doctor: req.params.id,
      status: "available",
    });

    return res
      .status(200)
      .json({ message: "Đã ẩn bác sĩ và dọn dẹp các lịch trống thành công!" });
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
