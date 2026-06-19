const transporter = require("../config/mail");

// Hàm gửi mail dùng chung
const sendMail = async ({ to, subject, html }) => {
  try {
    await transporter.sendMail({
      from: `"Hệ thống đặt lịch khám bệnh" <${process.env.MAIL_USER}>`,
      to,
      subject,
      html,
    });
  } catch (error) {
    // Không throw lỗi ra ngoài để tránh chặn luồng chính (đặt lịch/hủy lịch vẫn phải thành công)
    console.error("Gửi email thất bại:", error.message);
  }
};

// Email xác nhận đặt lịch thành công
const sendBookingConfirmation = async (user, appointment, doctor, clinic) => {
  const html = `
    <h3>Xác nhận đặt lịch khám thành công</h3>
    <p>Chào ${user.fullName},</p>
    <p>Bạn đã đặt lịch khám thành công với thông tin sau:</p>
    <ul>
      <li>Bác sĩ: ${doctor.fullName} (${doctor.specialty})</li>
      <li>Phòng khám: ${clinic.name}</li>
      <li>Ngày khám: ${appointment.date}</li>
      <li>Giờ khám: ${appointment.timeSlot}</li>
      <li>Phí khám: ${appointment.fee.toLocaleString("vi-VN")} VNĐ</li>
    </ul>
    <p>Vui lòng đến đúng giờ. Cảm ơn bạn đã sử dụng dịch vụ!</p>
  `;
  await sendMail({
    to: user.email,
    subject: "Xác nhận đặt lịch khám bệnh",
    html,
  });
};

// Email thông báo hủy lịch
const sendCancellationEmail = async (user, appointment, doctor) => {
  const html = `
    <h3>Thông báo hủy lịch khám</h3>
    <p>Chào ${user.fullName},</p>
    <p>Lịch khám với bác sĩ ${doctor.fullName} vào ngày ${appointment.date} - ${appointment.timeSlot} đã được hủy.</p>
    <p>Số tiền tương ứng đã được hoàn lại vào tài khoản của bạn.</p>
  `;
  await sendMail({ to: user.email, subject: "Thông báo hủy lịch khám", html });
};

// Email khi Admin trả lời feedback
const sendFeedbackReplyEmail = async (user, feedback) => {
  const html = `
    <h3>Phản hồi từ hệ thống</h3>
    <p>Chào ${user.fullName},</p>
    <p>Phản hồi của bạn: "${feedback.content}"</p>
    <p>Trả lời từ quản trị viên: "${feedback.adminReply}"</p>
  `;
  await sendMail({
    to: user.email,
    subject: "Phản hồi cho góp ý của bạn",
    html,
  });
};

module.exports = {
  sendMail,
  sendBookingConfirmation,
  sendCancellationEmail,
  sendFeedbackReplyEmail,
};
