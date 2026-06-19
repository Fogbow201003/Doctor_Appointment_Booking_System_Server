const User = require("../models/User.model");
const Transaction = require("../models/Transaction.model");

// Nạp tiền vào tài khoản
// Lưu ý: Khi tích hợp cổng thanh toán thật (VD: VNPAY), hàm này chỉ nên được gọi
// SAU KHI nhận callback (IPN) xác nhận thanh toán thành công từ cổng thanh toán.
const deposit = async (
  userId,
  amount,
  description = "Nạp tiền vào tài khoản",
) => {
  if (!amount || amount <= 0) throw new Error("Số tiền nạp phải lớn hơn 0");

  const user = await User.findById(userId);
  if (!user) throw new Error("Không tìm thấy người dùng");

  user.balance += amount;
  await user.save();

  const transaction = await Transaction.create({
    user: userId,
    type: "deposit",
    amount,
    status: "success",
    description,
  });

  return { balance: user.balance, transaction };
};

// Trừ tiền khi đặt lịch (thanh toán phí khám)
const charge = async (
  userId,
  amount,
  appointmentId,
  description = "Thanh toán phí khám",
) => {
  const user = await User.findById(userId);
  if (!user) throw new Error("Không tìm thấy người dùng");
  if (user.balance < amount)
    throw new Error("Số dư không đủ, vui lòng nạp thêm tiền");

  user.balance -= amount;
  await user.save();

  const transaction = await Transaction.create({
    user: userId,
    type: "payment",
    amount,
    relatedAppointment: appointmentId,
    status: "success",
    description,
  });

  return { balance: user.balance, transaction };
};

// Hoàn tiền khi hủy lịch hoặc khi có lỗi xảy ra sau khi đã trừ tiền
const refund = async (
  userId,
  amount,
  appointmentId,
  description = "Hoàn tiền do hủy lịch",
) => {
  const user = await User.findById(userId);
  if (!user) throw new Error("Không tìm thấy người dùng");

  user.balance += amount;
  await user.save();

  const transaction = await Transaction.create({
    user: userId,
    type: "refund",
    amount,
    relatedAppointment: appointmentId,
    status: "success",
    description,
  });

  return { balance: user.balance, transaction };
};

module.exports = { deposit, charge, refund };
