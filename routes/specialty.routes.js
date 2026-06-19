const express = require("express");
const router = express.Router();
const verifyToken = require("../middlewares/auth.middleware");
const { isAdmin } = require("../middlewares/role.middleware");
const {
  getAllSpecialties,
  createSpecialty,
  updateSpecialty,
  deleteSpecialty,
} = require("../controllers/specialty.controller");

// Ai cũng xem được danh sách chuyên khoa
router.get("/", getAllSpecialties);

// Chỉ Admin mới được Thêm/Sửa/Xóa
router.post("/", verifyToken, isAdmin, createSpecialty);
router.put("/:id", verifyToken, isAdmin, updateSpecialty);
router.delete("/:id", verifyToken, isAdmin, deleteSpecialty);

module.exports = router;
