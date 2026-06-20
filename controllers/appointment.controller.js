const Appointment = require("../models/Appointment.model");
const Doctor = require("../models/Doctor.model");
const paymentService = require("../services/payment.service");
const mailService = require("../services/mail.service");

// Khung giờ khám mặc định trong 1 ngày (nghỉ trưa 11h-13h30)
const DEFAULT_TIME_SLOTS = [
  "08:00 - 08:30",
  "08:30 - 09:00",
  "09:00 - 09:30",
  "09:30 - 10:00",
  "10:00 - 10:30",
  "10:30 - 11:00",
  "13:30 - 14:00",
  "14:00 - 14:30",
  "14:30 - 15:00",
  "15:00 - 15:30",
  "15:30 - 16:00",
  "16:00 - 16:30",
];

// Tự sinh các ô lịch trống cho 1 bác sĩ trong 1 ngày nếu chưa tồn tại
const ensureSlotsExist = async (doctorId, clinicId, date, fee) => {
  const existing = await Appointment.findOne({ doctor: doctorId, date });
  if (existing) return;

  const slotsToCreate = DEFAULT_TIME_SLOTS.map((timeSlot) => ({
    doctor: doctorId,
    clinic: clinicId,
    date,
    timeSlot,
    status: "available",
    fee,
  }));

  try {
    await Appointment.insertMany(slotsToCreate, { ordered: false });
  } catch (error) {
    // Bỏ qua lỗi trùng key (do nhiều request cùng lúc cố tạo slot) - không ảnh hưởng kết quả
  }
};

// [GET] /api/appointments/available?doctorId=&date=YYYY-MM-DD - Kiểm tra ô trống/đã đặt
const getAvailableSlots = async (req, res) => {
  try {
    const { doctorId, date } = req.query;
    if (!doctorId || !date) {
      return res
        .status(400)
        .json({ message: "Vui lòng chọn bác sĩ và ngày khám" });
    }

    const doctor = await Doctor.findById(doctorId);
    if (!doctor)
      return res.status(404).json({ message: "Không tìm thấy bác sĩ" });

    await ensureSlotsExist(
      doctorId,
      doctor.clinic,
      date,
      doctor.consultationFee,
    );

    const slots = await Appointment.find({ doctor: doctorId, date }).sort({
      timeSlot: 1,
    });

    return res.status(200).json({ slots });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Lỗi server", error: error.message });
  }
};

const getDoctorSchedule = async (req, res) => {
  try {
    // Tìm hồ sơ bác sĩ dựa vào account đăng nhập
    const doctorProfile = await Doctor.findOne({ accountId: req.user._id });
    if (!doctorProfile)
      return res.status(404).json({ message: "Hồ sơ bác sĩ không tồn tại" });

    // Lấy các lịch hẹn (trừ các ô trống)
    const appointments = await Appointment.find({
      doctor: doctorProfile._id,
      status: { $ne: "available" }, // Chỉ lấy ô đã đặt, đã khám, đã hủy
    })
      .populate("patient", "fullName phone email")
      .populate("clinic", "name address")
      .sort({ date: -1, timeSlot: 1 });

    return res.status(200).json({ appointments });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Lỗi server", error: error.message });
  }
};

// [POST] /api/appointments/book - Body: { appointmentId }
const bookAppointment = async (req, res) => {
  try {
    const { appointmentId } = req.body;

    const appointment = await Appointment.findById(appointmentId)
      .populate("doctor")
      .populate("clinic");

    if (!appointment) {
      return res.status(404).json({ message: "Không tìm thấy lịch khám" });
    }
    if (appointment.status !== "available") {
      return res
        .status(409)
        .json({ message: "Lịch khám này đã được đặt hoặc không còn trống" });
    }

    // Trừ tiền trước khi xác nhận đặt lịch
    let paymentResult;
    try {
      paymentResult = await paymentService.charge(
        req.user._id,
        appointment.fee,
        appointment._id,
        `Thanh toán khám bác sĩ ${appointment.doctor.fullName}`,
      );
    } catch (err) {
      return res.status(400).json({ message: err.message }); // VD: số dư không đủ
    }

    // Cập nhật ATOMIC: chỉ thành công nếu status vẫn còn "available"
    // -> Đây là cơ chế chống đặt trùng lịch khi nhiều người bấm cùng lúc
    const updated = await Appointment.findOneAndUpdate(
      { _id: appointmentId, status: "available" },
      { status: "booked", patient: req.user._id, bookedAt: new Date() },
      { new: true },
    );

    if (!updated) {
      // Có người khác vừa đặt trước trong lúc xử lý -> hoàn tiền lại ngay
      await paymentService.refund(
        req.user._id,
        appointment.fee,
        appointment._id,
        "Hoàn tiền do slot vừa bị người khác đặt trước",
      );
      return res.status(409).json({
        message: "Lịch khám vừa được người khác đặt, vui lòng chọn slot khác",
      });
    }

    // Gửi email xác nhận (không chặn response nếu gửi mail lỗi)
    mailService.sendBookingConfirmation(
      req.user,
      updated,
      appointment.doctor,
      appointment.clinic,
    );

    return res.status(200).json({
      message: "Đặt lịch thành công",
      appointment: updated,
      balance: paymentResult.balance,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Lỗi server", error: error.message });
  }
};

// [POST] /api/appointments/cancel - Body: { appointmentId }
const cancelAppointment = async (req, res) => {
  try {
    const { appointmentId } = req.body;

    const appointment = await Appointment.findOne({
      _id: appointmentId,
      patient: req.user._id,
    }).populate("doctor");

    if (!appointment) {
      return res
        .status(404)
        .json({ message: "Không tìm thấy lịch hẹn của bạn" });
    }
    if (appointment.status !== "booked") {
      return res.status(400).json({ message: "Lịch hẹn này không thể hủy" });
    }

    appointment.status = "cancelled";
    appointment.patient = null;
    appointment.bookedAt = null;
    await appointment.save();

    // Hoàn tiền cho người dùng
    const result = await paymentService.refund(
      req.user._id,
      appointment.fee,
      appointment._id,
      "Hoàn tiền do hủy lịch khám",
    );

    mailService.sendCancellationEmail(
      req.user,
      appointment,
      appointment.doctor,
    );

    return res.status(200).json({
      message: "Hủy lịch thành công, tiền đã được hoàn lại",
      balance: result.balance,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Lỗi server", error: error.message });
  }
};

// [GET] /api/appointments/my - Danh sách lịch hẹn của tôi
const getMyAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({ patient: req.user._id })
      .populate("doctor", "fullName specialty")
      .populate("clinic", "name address")
      .sort({ date: -1 });

    return res.status(200).json({ appointments });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Lỗi server", error: error.message });
  }
};
const updateStatusByDoctor = async (req, res) => {
  try {
    const { status } = req.body;

    // Bác sĩ chỉ được phép bấm nút "Hoàn thành"
    if (status !== "completed") {
      return res
        .status(400)
        .json({ message: "Bác sĩ chỉ được quyền đánh dấu hoàn thành" });
    }

    // 1. Tìm profile bác sĩ dựa trên tài khoản đang đăng nhập
    const doctorProfile = await Doctor.findOne({ accountId: req.user._id });
    if (!doctorProfile) {
      return res.status(404).json({ message: "Hồ sơ bác sĩ không tồn tại" });
    }

    // 2. Tìm lịch hẹn và đảm bảo lịch này thuộc về đúng bác sĩ đó
    const appointment = await Appointment.findOne({
      _id: req.params.id,
      doctor: doctorProfile._id,
    });

    if (!appointment) {
      return res
        .status(404)
        .json({ message: "Không tìm thấy lịch hẹn hoặc bạn không có quyền" });
    }

    // 3. Cập nhật trạng thái
    appointment.status = status;
    await appointment.save();

    return res
      .status(200)
      .json({ message: "Đã cập nhật trạng thái thành công", appointment });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Lỗi server", error: error.message });
  }
};

module.exports = {
  getAvailableSlots,
  getMyAppointments,
  getDoctorSchedule,
  bookAppointment,
  cancelAppointment,
  updateStatusByDoctor,
};
