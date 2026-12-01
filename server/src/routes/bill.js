const express = require("express");
const router = express.Router();
const protect = require("../middlewares/auth");
const { createBill, getBills } = require("../controllers/billController");

router.post("/", protect, createBill);
router.get("/", protect, getBills);

module.exports = router;