require("dotenv").config();
const app = require("./app");
const connectMongo = require("./config/mongo");
const { connectPostgres } = require("./config/postgres");

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectMongo();
    await connectPostgres();

    app.listen(PORT, () => {
        console.log(`VyaparSync running on http://localhost:${PORT}`);
    });
};

startServer();