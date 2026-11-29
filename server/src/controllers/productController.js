const Product = require("../models/Product");

const createProduct = async (req, res) => {
    const product = await Product.create(req.body);
    res.status(201).json(product);
};

const getProducts = async (req, res) => {
    const { q, category, page = 1, limit = 10, sort = "-createdAt" } = req.query;
    const filter = { isActive: true };
    if (q) filter.name = { $regex: q, $options: "i" };
    if (category) filter.category = category;

    const skip = (page - 1) * limit;
    const products = await Product.find(filter).sort(sort).skip(skip).limit(Number(limit));
    const total = await Product.countDocuments(filter);

    res.json({ total, page: Number(page), totalPages: Math.ceil(total / limit), products });
};

const getProductById = async (req, res) => {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
};

const updateProduct = async (req, res) => {
    const product = await Product.findByIdAndUpdate(
        req.params.id,
        { ...req.body, $inc: { version: 1 } },
        { new: true, runValidators: true }
    );
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
};

const deleteProduct = async (req, res) => {
    const product = await Product.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json({ message: "Product deactivated" });
};

module.exports = { createProduct, getProducts, getProductById, updateProduct, deleteProduct };