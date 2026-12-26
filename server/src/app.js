const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const app = express();
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./config/swagger");
const aiRoutes = require("./routes/ai");
const path = require("path");

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: ["http://localhost:5173", "http://localhost:5000"] }));
app.use(express.json());
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use("/api/ai", aiRoutes);
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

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

const paymentRoutes = require("./routes/payment");
app.use("/api/payments", paymentRoutes);

app.get("/health", (req, res) => {
    res.json({status: "ok", message: "VyaparSync server is running"});
});

module.exports = app;