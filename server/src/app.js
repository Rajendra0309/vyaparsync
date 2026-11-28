const express = require("express");
const app = express();

app.use(express.json());

const authRoutes = require("./routes/auth");
app.use("/api/auth", authRoutes);

app.get("/health", (req, res) => {
    res.json({status: "ok", message: "VyaparSync server is running"});
});

module.exports = app;