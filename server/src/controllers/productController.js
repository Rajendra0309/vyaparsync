const Product = require("../models/Product");
const redis = require("../config/redis");

const createProduct = async (req, res) => {
    try {
        const existing = await Product.findOne({ sku: req.body.sku?.toUpperCase() });
        if (existing && existing.isActive) {
            return res.status(409).json({ message: "SKU already exists, use different SKU" });
        }
        if (existing && !existing.isActive) {
            const restored = await Product.findByIdAndUpdate(
                existing._id,
                { ...req.body, sku: existing.sku, isActive: true, $inc: { version: 1 } },
                { new: true, runValidators: true }
            );
            const keys = await redis.keys("products:*");
            if (keys.length) await redis.del(...keys);
            return res.status(201).json(restored);
        }
        const product = await Product.create(req.body);
        const keys = await redis.keys("products:*");
        if (keys.length) await redis.del(...keys);
        res.status(201).json(product);
    } catch (err) {
        if (err.code === 11000) {
            return res.status(409).json({ message: "SKU already exists, use different SKU" });
        }
        res.status(400).json({ message: err.message });
    }
};

const getProducts = async (req, res) => {
    const { q, category, page = 1, limit = 10, sort = "-createdAt" } = req.query;
    const cachekey = `products:page=${page}:limit=${limit}:q=${q || ""}:category=${category || ""}:sort=${sort}`;
    const cached = await redis.get(cachekey);
    if (cached) {
        return res.json(JSON.parse(cached));
    }
    const filter = { isActive: true };
    if (q) filter.name = { $regex: q, $options: "i" };
    if (category) filter.category = category;

    const skip = (page - 1) * limit;
    const products = await Product.find(filter).sort(sort).skip(skip).limit(Number(limit));
    const total = await Product.countDocuments(filter);

    await redis.setex(cachekey, 60, JSON.stringify({ total, page: Number(page), totalPages: Math.ceil(total / limit), products }));

    res.json({ total, page: Number(page), totalPages: Math.ceil(total / limit), products });
};

const getProductById = async (req, res) => {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
};

const updateProduct = async (req, res) => {
    try {
        const product = await Product.findByIdAndUpdate(
            req.params.id,
            { ...req.body, $inc: { version: 1 } },
            { new: true, runValidators: true }
        );
        if (!product) return res.status(404).json({ message: "Product not found" });
        const keys = await redis.keys("products:*");
        if (keys.length) await redis.del(...keys);
        res.json(product);
    } catch (err) {
        if (err.code === 11000) {
            return res.status(409).json({ message: "SKU already exists, use different SKU" });
        }
        res.status(400).json({ message: err.message });
    }
};

const deleteProduct = async (req, res) => {
    const product = await Product.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!product) return res.status(404).json({ message: "Product not found" });

    const keys = await redis.keys("products:*");
    if (keys.length) await redis.del(...keys);
    
    res.json({ message: "Product deactivated" });
};

const uploadProductImage = async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ message: "Image file is required" });
        const imageUrl = `/uploads/${req.file.filename}`;
        const product = await Product.findByIdAndUpdate(
            req.params.id,
            { imageUrl, $inc: { version: 1 } },
            { returnDocument: "after", runValidators: true }
        );
        if (!product) return res.status(400).json({ message: "Product not found" });
        const keys = await redis.keys("products:*");
        if (keys.length) await redis.del(...keys);
        res.json(product);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};

module.exports = { createProduct, getProducts, getProductById, updateProduct, deleteProduct, uploadProductImage };