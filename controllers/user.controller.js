const Transaction = require("../models/Transaction.model");
const Appointment = require("../models/Appointment.model");
const Feedback = require("../models/Feedback.model");
const paymentService = require("../services/payment.service");

// [POST] /api/users/deposit - Nạp tiền vào tài khoản - Body: { amount }
const depositMoney = async (req, res) => {
  try {
    const { amount } = req.body;
    if (!amount || amount <= 0) {
      return res.status(400).json({ message: "Số tiền nạp không hợp lệ" });
    }

    // Bản demo nạp tiền nội bộ. Khi tích hợp VNPAY thật, bước cộng tiền này
    // sẽ chuyển sang xử lý ở route callback/IPN sau khi VNPAY xác nhận thanh toán.
    const result = await paymentService.deposit(req.user._id, amount);

    return res.status(200).json({
      message: "Nạp tiền thành công",
      balance: result.balance,
      transaction: result.transaction,
    });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

// [GET] /api/users/balance - Xem số dư hiện tại
const getBalance = async (req, res) => {
  return res.status(200).json({ balance: req.user.balance });
};

// [GET] /api/users/transactions - Lịch sử nạp/trừ/hoàn tiền
const getTransactionHistory = async (req, res) => {
  try {
    const transactions = await Transaction.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .populate("relatedAppointment");

    return res.status(200).json({ transactions });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Lỗi server", error: error.message });
  }
};

// [GET] /api/users/receipts/:appointmentId - Xem hóa đơn của 1 lịch hẹn
const getReceipt = async (req, res) => {
  try {
    const appointment = await Appointment.findOne({
      _id: req.params.appointmentId,
      patient: req.user._id,
    })
      .populate("doctor", "fullName specialty consultationFee")
      .populate("clinic", "name address");

    if (!appointment) {
      return res.status(404).json({ message: "Không tìm thấy lịch hẹn" });
    }

    return res.status(200).json({
      receipt: {
        appointmentId: appointment._id,
        patientName: req.user.fullName,
        doctor: appointment.doctor,
        clinic: appointment.clinic,
        date: appointment.date,
        timeSlot: appointment.timeSlot,
        fee: appointment.fee,
        status: appointment.status,
        issuedAt: appointment.bookedAt,
      },
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Lỗi server", error: error.message });
  }
};

// [POST] /api/users/feedbacks - Gửi phản hồi sau khi khám - Body: { appointmentId, rating, content }
const submitFeedback = async (req, res) => {
  try {
    const { appointmentId, rating, content } = req.body;
    if (!appointmentId || !rating || !content) {
      return res
        .status(400)
        .json({ message: "Vui lòng điền đầy đủ thông tin phản hồi" });
    }

    const appointment = await Appointment.findOne({
      _id: appointmentId,
      patient: req.user._id,
    });
    if (!appointment) {
      return res
        .status(404)
        .json({ message: "Không tìm thấy lịch hẹn của bạn" });
    }
    if (appointment.status !== "completed") {
      return res
        .status(400)
        .json({ message: "Chỉ có thể gửi phản hồi sau khi đã khám xong" });
    }

    // --- BỔ SUNG LOGIC CHẶN SPAM Ở ĐÂY ---
    const existingFeedback = await Feedback.findOne({
      appointment: appointmentId,
    });
    if (existingFeedback) {
      return res
        .status(400)
        .json({ message: "Bạn đã gửi đánh giá cho lịch khám này rồi!" });
    }
    // ------------------------------------

    const feedback = await Feedback.create({
      patient: req.user._id,
      appointment: appointmentId,
      doctor: appointment.doctor,
      rating,
      content,
    });

    return res
      .status(201)
      .json({ message: "Gửi phản hồi thành công", feedback });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Lỗi server", error: error.message });
  }
};

// [GET] /api/users/feedbacks - Xem các phản hồi mình đã gửi (và phần Admin trả lời)
const getMyFeedbacks = async (req, res) => {
  try {
    const feedbacks = await Feedback.find({ patient: req.user._id }).sort({
      createdAt: -1,
    });
    return res.status(200).json({ feedbacks });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Lỗi server", error: error.message });
  }
};

module.exports = {
  depositMoney,
  getBalance,
  getTransactionHistory,
  getReceipt,
  submitFeedback,
  getMyFeedbacks,
};
