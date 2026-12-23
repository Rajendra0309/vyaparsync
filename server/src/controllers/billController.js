const prisma = require("../config/prisma");
const Product = require("../models/Product");
const { generateBillPdf } = require("../utils/billPdf");
const { getTransporter } = require("../utils/mailer");
const nodemailer = require("nodemailer");
const { getIO } = require("../socket");
const redis = require("../config/redis");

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
        if (item.version !== undefined && item.version !== product.version) {
            return res.status(409).json({
                message: `Conflict for ${product.name}: stock changed, please reload`,
                productId: product._id.toString(),
                serverVersion: product.version,
                serverStock: product.stock,
            });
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
        const updated = await Product.findByIdAndUpdate(item.productId, {
            $inc: { stock: -item.quantity, version: 1 },
        }, { returnDocument: "after" });
        getIO().emit("stock-updated", { productId: item.productId, stock: updated.stock, version: updated.version });
    }

    const keys = await redis.keys("products:*");
    if (keys.length) await redis.del(...keys);
    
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

const getBillReceipt = async (req, res) => {
    const bill = await prisma.bill.findUnique({
        where: { id: req.params.id },
        include: { items: true },
    });
    if (!bill) return res.status(404).json({ message: "Bill not found" });

    const pdfBuffer = await generateBillPdf(bill);

    const transporter = await getTransporter();
    const info = await transporter.sendMail({
        from: '"VyaparSync" <shop@vyaparsync.local>',
        to: "customer@test.com",
        subject: `Your bill ${bill.billNumber}`,
        text: `Total: Rs ${bill.totalAmount}`,
        attachments: [{ filename: `${bill.billNumber}.pdf`, content: pdfBuffer }],
    });

    console.log("Email preview:", nodemailer.getTestMessageUrl(info));

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename=${bill.billNumber}.pdf`);
    res.send(pdfBuffer);
};

const cancelBill = async (req, res) => {
    const bill = await prisma.bill.findUnique({
        where: { id: req.params.id },
        include: { items: true },
    });
    if (!bill) return res.status(404).json({ message: "Bill not found" });
    if (bill.status === "PAID") {
        return res.status(400).json({ message: "Paid bill cannot be cancelled" });
    }
    if (bill.status === "CANCELLED") {
        return res.status(400).json({ message: "Bill already cancelled" });
    }

    const cancelled = await prisma.bill.update({
        where: { id: bill.id },
        data: { status: "CANCELLED" },
        include: { items: true }, 
    });

    for (const item of bill.items) {
        const updated = await Product.findByIdAndUpdate(item.productId, {
            $inc: { stock: item.quantity, version: 1 },
        }, { returnDocument: "after" });
        if (updated) {
            getIO().emit("stock-updated", { productId: item.productId, stock: updated.stock, version: updated.version });
        }
    }

    const keys = await redis.keys("products:*");
    if (keys.length) await redis.del(...keys);

    res.json({ message: "Bill cancelled, stock restored", bill: cancelled });
}

const markBillPaid = async (req, res) => {
    const bill = await prisma.bill.findUnique({
        where: { id: req.params.id },
    });
    if (!bill) return res.status(404).json({ message: "Bill not found" });
    if (bill.status === "PAID") {
        return res.status(400).json({ message: "Bill already paid" });
    }
    if (bill.status === "CANCELLED") {
        return res.status(400).json({ message: "Cancelled bill cannot be marked paid" });
    }

    const paid = await prisma.bill.update({
        where: { id:bill.id },
        data: { status: "PAID" },
        include: { items: true },
    });

    res.json({ message: "Bill marked paid (cash)", bill: paid });
};

const getBillById = async (req, res) => {
    const bill = await prisma.bill.findUnique({
        where: { id: req.params.id },
        include: { items: true },
    });
    if (!bill) return res.status(404).json({ message: "Bill not found" });
    res.json(bill);
};

module.exports = { createBill, getBills, getBillReceipt, cancelBill, markBillPaid, getBillById };