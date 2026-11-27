const express = require("express");
const app = express();

app.use(express.json());

app.get("/health", (req, res) => {
    res.json({status: "ok", message: "VyaparSync server is running"});
});

module.exports = app;