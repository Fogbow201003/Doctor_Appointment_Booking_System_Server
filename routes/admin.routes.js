const express = require('express');
const router = express.Router();
const verifyToken = require('../middlewares/auth.middleware');
const { isAdmin } = require('../middlewares/role.middleware');
const adminController = require('../controllers/admin.controller');
const doctorController = require('../controllers/doctor.controller');

router.use(verifyToken, isAdmin); // Toàn bộ route admin yêu cầu quyền Admin

// Quản lý 3 khu vực phòng khám
router.post('/clinics', adminController.createClinic);
router.put('/clinics/:id', adminController.updateClinic);

// Quản lý danh sách bác sĩ
router.post('/doctors', doctorController.createDoctor);
router.put('/doctors/:id', doctorController.updateDoctor);
router.delete('/doctors/:id', doctorController.deleteDoctor);

// Theo dõi / điều chỉnh lịch hẹn toàn hệ thống
router.get('/appointments', adminController.getAllAppointments);
router.put('/appointments/:id/status', adminController.updateAppointmentStatus);

// Quản lý dữ liệu người dùng
router.get('/users', adminController.getAllUsers);
router.put('/users/:id/status', adminController.toggleUserStatus);

// Quản lý / trả lời feedback
router.get('/feedbacks', adminController.getAllFeedbacks);
router.put('/feedbacks/:id/reply', adminController.replyFeedback);

module.exports = router;
