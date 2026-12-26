const express = require("express");
const router = express.Router();
const protect = require("../middlewares/auth");
const authorize = require("../middlewares/authorize");
const { createProduct, getProducts, getProductById, updateProduct, deleteProduct, uploadProductImage } = require("../controllers/productController");
const upload = require("../middlewares/upload");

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
router.post("/:id/image", protect, authorize("OWNER", "ADMIN"), (req, res, next) => {
    upload.single("image")(req, res, (err) => {
        if (err) {
            const message = err.code === "LIMIT_FILE_SIZE"
                ? "Image too large, maximum 2MB allowed"
                : err.message;
            return res.status(400).json({ message });
        }
        next();
    });
}, uploadProductImage);

module.exports = router;
