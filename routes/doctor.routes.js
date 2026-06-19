const express = require('express');
const router = express.Router();
const { getDoctors, getDoctorById, getClinics } = require('../controllers/doctor.controller');

// Cho phép xem mà không cần đăng nhập (tìm bác sĩ, xem phòng khám)
router.get('/clinics', getClinics);
router.get('/', getDoctors);
router.get('/:id', getDoctorById);

module.exports = router;
