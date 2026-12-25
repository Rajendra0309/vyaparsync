const express = require("express");
const router = express.Router();
const { register, login } = require("../controllers/authController");
const protect = require("../middlewares/auth");
const authorize = require("../middlewares/authorize");

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Login and get JWT token
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email: { type: string, example: raj@test.com }
 *               password: { type: string, example: raj12345 }
 *     responses:
 *       200: { description: Login successful, returns token }
 *       401: { description: Invalid email or password }
 */

router.post("/register", protect, authorize("OWNER"), register);
router.post("/login", login);

router.get("/me", protect, async (req, res) => {
    res.json({ user: req.user });
});

router.get("/admin-only", protect, authorize("OWNER", "ADMIN"), (req, res) => {
    res.json({ message: "Welcome Admin, you can see this" });
});

module.exports = router;