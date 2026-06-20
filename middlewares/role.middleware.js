// Các middleware này luôn dùng SAU verifyToken (req.user phải đã tồn tại)

const isAdmin = (req, res, next) => {
  if (req.user?.role !== "admin") {
    return res
      .status(403)
      .json({ message: "Yêu cầu quyền Admin để thực hiện hành động này" });
  }
  next();
};

const isPatient = (req, res, next) => {
  if (req.user?.role !== "patient") {
    return res
      .status(403)
      .json({ message: "Yêu cầu quyền Patient để thực hiện hành động này" });
  }
  next();
};

const isDoctor = (req, res, next) => {
  if (req.user?.role !== "doctor") {
    return res
      .status(403)
      .json({ message: "Yêu cầu quyền Bác sĩ để thực hiện hành động này" });
  }
  next();
};

module.exports = { isAdmin, isPatient, isDoctor };
