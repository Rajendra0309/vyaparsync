const express = require("express");
const router = express.Router();
const protect = require("../middlewares/auth");
const { createBill, getBills, getBillReceipt } = require("../controllers/billController");

router.post("/", protect, createBill);
router.get("/", protect, getBills);
router.get("/:id/pdf", protect, getBillReceipt);

module.exports = router;