const express = require("express");
const router = express.Router();
const protect = require("../middlewares/auth");
const authorize = require("../middlewares/authorize");
const { createProduct, getProducts, getProductById, updateProduct, deleteProduct } = require("../controllers/productController");

/**
 * @swagger
 * /api/products:
 *   get:
 *     summary: Get products list
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200: { description: Products list }
 *       401: { description: No token, unauthorized }
 */

router.post("/", protect, authorize("OWNER", "ADMIN"), createProduct);
router.get("/", protect, getProducts);
router.get("/:id", protect, getProductById);
router.put("/:id", protect, authorize("OWNER", "ADMIN"), updateProduct);
router.delete("/:id", protect, authorize("OWNER", "ADMIN"), deleteProduct);
module.exports = router;
