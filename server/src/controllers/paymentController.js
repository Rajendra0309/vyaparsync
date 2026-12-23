const crypto = require("crypto");
const razorpay = require("../config/razorpay");
const primary = require("../config/prisma");
const prisma = require("../config/prisma");

const createOrder = async (req, res) => {
    const { billId } = req.body;
    const bill = await prisma.bill.findUnique({ where: { id: billId } });
    if (!bill) return res.status(404).json({ message: "Bill not found" });
    if (bill.status !== "PENDING") {
        return res.status(400).json({ message: `Bill is ${bill.status}, payment not allowed` });
    }

    const order = await razorpay.orders.create({
        amount: Math.round(Number(bill.totalAmount) * 100),
        currency: "INR",
        receipt: bill.billNumber,
    });

    res.json({ orderId: order.id, amount: order.amount, keyId: process.env.RAZORPAY_KEY_ID });
};

const verifyPayment = async (req, res) => {
    const { billId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    const expected = crypto
        .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest("hex");

    if (expected !== razorpay_signature) {
        return res.status(400).json({ message: "Invalid payment signature" });
    }

    const bill = await prisma.bill.update({
        where: { id: billId },
        data: { status: "PAID" },
    });

    res.json({ message: "Payment verified", bill });
};

module.exports = { createOrder, verifyPayment };