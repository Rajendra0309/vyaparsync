const express = require("express");
const router = express.Router();
const { register, login } = require("../controllers/authController");
const protect = require("../middlewares/auth");
const authorize = require("../middlewares/authorize");

router.post("/register", register);
router.post("/login", login);

router.get("/me", protect, async (req, res) => {
    res.json({ user: req.user });
});

router.get("/admin-only", protect, authorize("OWNER", "ADMIN"), (req, res) => {
    res.json({ message: "Welcome Admin, you can see this" });
});

module.exports = router;