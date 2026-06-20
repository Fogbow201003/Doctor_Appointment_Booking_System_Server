const Clinic = require("../models/Clinic.model");
const Appointment = require("../models/Appointment.model");
const User = require("../models/User.model");
const Feedback = require("../models/Feedback.model");
const mailService = require("../services/mail.service");
const paymentService = require("../services/payment.service");

// ----- Quản lý 3 khu vực phòng khám -----

// [POST] /api/admin/clinics
const createClinic = async (req, res) => {
  try {
    const clinic = await Clinic.create(req.body);
    return res
      .status(201)
      .json({ message: "Tạo phòng khám thành công", clinic });
  } catch (error) {
    return res
      .status(400)
      .json({ message: "Lỗi tạo phòng khám", error: error.message });
  }
};

// [PUT] /api/admin/clinics/:id
const updateClinic = async (req, res) => {
  try {
    const clinic = await Clinic.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    if (!clinic)
      return res.status(404).json({ message: "Không tìm thấy phòng khám" });
    return res.status(200).json({ message: "Cập nhật thành công", clinic });
  } catch (error) {
    return res
      .status(400)
      .json({ message: "Lỗi cập nhật", error: error.message });
  }
};

// ----- Theo dõi / điều chỉnh lịch hẹn toàn hệ thống -----

// [GET] /api/admin/appointments?clinicId=&date=&status=&doctorId=
const getAllAppointments = async (req, res) => {
  try {
    const { clinicId, date, status, doctorId } = req.query;
    const filter = {};
    if (clinicId) filter.clinic = clinicId;
    if (date) filter.date = date;
    if (status) filter.status = status;
    if (doctorId) filter.doctor = doctorId;

    const appointments = await Appointment.find(filter)
      .populate("doctor", "fullName specialty")
      .populate("clinic", "name")
      .populate("patient", "fullName email phone")
      .sort({ date: -1, timeSlot: 1 });

    return res.status(200).json({ appointments });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Lỗi server", error: error.message });
  }
};

// [PUT] /api/admin/appointments/:id/status - Admin điều chỉnh trạng thái lịch hẹn
const updateAppointmentStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ["available", "booked", "cancelled", "completed"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Trạng thái không hợp lệ" });
    }

    // Populate thêm patient và doctor để xử lý hoàn tiền và gửi mail
    const appointment = await Appointment.findById(req.params.id)
      .populate("patient")
      .populate("doctor");

    if (!appointment)
      return res.status(404).json({ message: "Không tìm thấy lịch hẹn" });

    // LOGIC HỦY VÀ HOÀN TIỀN DÀNH CHO ADMIN
    if (status === "cancelled" && appointment.status === "booked") {
      if (appointment.patient) {
        // 1. Hoàn tiền cho bệnh nhân
        await paymentService.refund(
          appointment.patient._id,
          appointment.fee,
          appointment._id,
          "Hệ thống/Admin hủy lịch và hoàn tiền",
        );
        // 2. Gửi email thông báo (Nếu bác sĩ chưa bị xóa cứng)
        if (appointment.doctor) {
          mailService.sendCancellationEmail(
            appointment.patient,
            appointment,
            appointment.doctor,
          );
        }
      }

      // Xóa thông tin người đặt để trả lại ô lịch về trạng thái trống hoặc hủy hẳn
      appointment.patient = null;
      appointment.bookedAt = null;
    }

    // Lưu trạng thái mới
    appointment.status = status;
    await appointment.save();

    return res
      .status(200)
      .json({ message: "Cập nhật trạng thái thành công", appointment });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Lỗi server", error: error.message });
  }
};

// ----- Quản lý người dùng -----

// [GET] /api/admin/users
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({ role: "patient" })
      .select("-password")
      .sort({ createdAt: -1 });
    return res.status(200).json({ users });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Lỗi server", error: error.message });
  }
};

// [PUT] /api/admin/users/:id/status - Khóa/mở khóa tài khoản
const toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user)
      return res.status(404).json({ message: "Không tìm thấy người dùng" });

    user.isActive = !user.isActive;
    await user.save();

    return res.status(200).json({
      message: user.isActive ? "Đã mở khóa tài khoản" : "Đã khóa tài khoản",
      user,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Lỗi server", error: error.message });
  }
};

// ----- Quản lý / trả lời Feedback -----

// [GET] /api/admin/feedbacks
const getAllFeedbacks = async (req, res) => {
  try {
    const feedbacks = await Feedback.find()
      .populate("patient", "fullName email")
      .populate("doctor", "fullName specialty")
      .sort({ createdAt: -1 });

    return res.status(200).json({ feedbacks });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Lỗi server", error: error.message });
  }
};

// [PUT] /api/admin/feedbacks/:id/reply - Body: { adminReply }
const replyFeedback = async (req, res) => {
  try {
    const { adminReply } = req.body;
    if (!adminReply)
      return res
        .status(400)
        .json({ message: "Vui lòng nhập nội dung trả lời" });

    const feedback = await Feedback.findById(req.params.id).populate("patient");
    if (!feedback)
      return res.status(404).json({ message: "Không tìm thấy phản hồi" });

    feedback.adminReply = adminReply;
    feedback.repliedAt = new Date();
    await feedback.save();

    mailService.sendFeedbackReplyEmail(feedback.patient, feedback);

    return res.status(200).json({ message: "Đã trả lời phản hồi", feedback });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Lỗi server", error: error.message });
  }
};

module.exports = {
  createClinic,
  updateClinic,
  getAllAppointments,
  updateAppointmentStatus,
  getAllUsers,
  toggleUserStatus,
  getAllFeedbacks,
  replyFeedback,
};
