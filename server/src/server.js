require("dotenv").config();
const http = require("http");
const app = require("./app");
const connectMongo = require("./config/mongo");
const { connectPostgres } = require("./config/postgres");
const { init } = require("./socket");

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectMongo();
    await connectPostgres();

    const server = http.createServer(app);
    init(server);

    server.listen(PORT, () => {
        console.log(`VyaparSync running on http://localhost:${PORT}`);
    });
};

startServer();