const express = require('express');
const router = express.Router();
const verifyToken = require('../middlewares/auth.middleware');
const { isPatient } = require('../middlewares/role.middleware');
const {
  getAvailableSlots,
  bookAppointment,
  cancelAppointment,
  getMyAppointments,
} = require('../controllers/appointment.controller');

// Xem lịch trống cần đăng nhập (để biết ai đang xem), nhưng không cần là Patient
router.get('/available', verifyToken, getAvailableSlots);

// Đặt lịch / hủy lịch / xem lịch của tôi: chỉ Patient
router.post('/book', verifyToken, isPatient, bookAppointment);
router.post('/cancel', verifyToken, isPatient, cancelAppointment);
router.get('/my', verifyToken, isPatient, getMyAppointments);

module.exports = router;
