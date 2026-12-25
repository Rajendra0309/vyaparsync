const express = require("express");
const router = express.Router();
const protect = require("../middlewares/auth");
const authorize = require("../middlewares/authorize");
const { generateDescription } = require("../controllers/aiController");

router.post("/product-description", protect, authorize("OWNER", "ADMIN"), generateDescription);

module.exports = router;