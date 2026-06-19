const express = require("express");
const router = express.Router();

router.use("/auth", require("./auth.routes"));
router.use("/doctors", require("./doctor.routes"));
router.use("/appointments", require("./appointment.routes"));
router.use("/users", require("./user.routes"));
router.use("/admin", require("./admin.routes"));
router.use("/specialties", require("./specialty.routes"));

module.exports = router;
