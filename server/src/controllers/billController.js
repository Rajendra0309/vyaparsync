const prisma = require("../config/prisma");
const Product = require("../models/Product");

const createBill = async (req, res) => {
    const { items } = req.body;
    if (!items || items.length === 0) {
        return res.status(400).json({ message: "Bill must have at least one item" });
    }

    let total = 0;
    const billItems = [];

    for (const item of items) {
        const product = await Product.findById(item.productId);
        if (!product || !product.isActive) {
            return res.status(404).json({ message: `Product not found: ${item.productId}` });
        }
        if (product.stock < item.quantity) {
            return res.status(400).json({ message: `Not enough stock for ${product.name}` });
        }
        const subtotal = product.price * item.quantity;
        total += subtotal;
        billItems.push({
            productId: product._id.toString(),
            productName: product.name,
            price: product.price,
            quantity: item.quantity,
            subtotal,
        });
    }

    const billNumber = `BILL-${Date.now()}`;

    const bill = await prisma.$transaction(async (tx) => {
        return await tx.bill.create({
            data: {
                billNumber,
                userId: req.user.id,
                totalAmount: total,
                items: { create: billItems },
            },
            include: { items: true },
        });
    });

    for (const item of billItems) {
        await Product.findByIdAndUpdate(item.productId, {
            $inc: { stock: -item.quantity, version: 1 },
        });
    }
    res.status(201).json(bill);
};

const getBills = async (req, res) => {
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;
    const bills = await prisma.bill.findMany({
        skip,
        take: Number(limit),
        orderBy: { createdAt: "desc" },
        include: { items: true },
    });
    const total = await prisma.bill.count();
    res.json({ total, page: Number(page), bills });
};

module.exports = { createBill, getBills };