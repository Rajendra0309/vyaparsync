const express = require("express");
const router = express.Router();
const protect = require("../middlewares/auth");
const { createBill, getBills, getBillReceipt, cancelBill, markBillPaid, getBillById } = require("../controllers/billController");

/**
 * @swagger
 * /api/bills:
 *   post:
 *     summary: Create a bill
 *     tags: [Bills]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               items:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     productId: { type: string }
 *                     quantity: { type: number, example: 1 }
 *                     version: { type: number, example: 1 }
 *     responses:
 *       201: { description: Bill created }
 *       401: { description: No token, unauthorized }
 *       409: { description: Conflict, stock changed please reload }
 */

router.post("/", protect, createBill);
router.get("/", protect, getBills);
router.get("/:id/pdf", protect, getBillReceipt);
router.get("/:id", protect, getBillById);
router.patch("/:id/cancel", protect, cancelBill);
router.patch("/:id/mark-paid", protect, markBillPaid);

module.exports = router;