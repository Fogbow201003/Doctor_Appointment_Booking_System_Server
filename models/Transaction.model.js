const mongoose = require('mongoose');

// Lưu lịch sử nạp tiền / trừ tiền / hoàn tiền của người dùng
const transactionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, enum: ['deposit', 'payment', 'refund'], required: true },
    amount: { type: Number, required: true },
    relatedAppointment: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment', default: null },
    status: { type: String, enum: ['success', 'failed', 'pending'], default: 'success' },
    description: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Transaction', transactionSchema);
