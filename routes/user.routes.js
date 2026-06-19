const express = require('express');
const router = express.Router();
const verifyToken = require('../middlewares/auth.middleware');
const { isPatient } = require('../middlewares/role.middleware');
const userController = require('../controllers/user.controller');

router.use(verifyToken, isPatient); // Toàn bộ route này chỉ dành cho Patient đã đăng nhập

router.post('/deposit', userController.depositMoney);
router.get('/balance', userController.getBalance);
router.get('/transactions', userController.getTransactionHistory);
router.get('/receipts/:appointmentId', userController.getReceipt);
router.post('/feedbacks', userController.submitFeedback);
router.get('/feedbacks', userController.getMyFeedbacks);

module.exports = router;
