const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
    message: { message: "Too many requests, try again after 15 minutes" },
});
app.use("/api/auth", authLimiter);

const authRoutes = require("./routes/auth");
app.use("/api/auth", authRoutes);

const productRoutes = require("./routes/product");
app.use("/api/products", productRoutes);

const billRoutes = require("./routes/bill");
app.use("/api/bills", billRoutes);

app.get("/health", (req, res) => {
    res.json({status: "ok", message: "VyaparSync server is running"});
});

module.exports = app;