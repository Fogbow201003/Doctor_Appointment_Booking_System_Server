const express = require("express");
const router = express.Router();
const verifyToken = require("../middlewares/auth.middleware");
const { isPatient } = require("../middlewares/role.middleware");
const {
  getAvailableSlots,
  bookAppointment,
  cancelAppointment,
  getMyAppointments,
  updateStatusByDoctor,
} = require("../controllers/appointment.controller");
const { isDoctor } = require("../middlewares/role.middleware");

// Xem lịch trống cần đăng nhập (để biết ai đang xem), nhưng không cần là Patient
router.get("/available", verifyToken, getAvailableSlots);

// Đặt lịch / hủy lịch / xem lịch của tôi: chỉ Patient
router.post("/book", verifyToken, isPatient, bookAppointment);
router.post("/cancel", verifyToken, isPatient, cancelAppointment);
router.get("/my", verifyToken, isPatient, getMyAppointments);
router.get(
  "/doctor-schedule",
  verifyToken,
  isDoctor,
  require("../controllers/appointment.controller").getDoctorSchedule,
);
router.put(
  "/doctor-schedule/:id/status",
  verifyToken,
  isDoctor,
  updateStatusByDoctor,
);

module.exports = router;
