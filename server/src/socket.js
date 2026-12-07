let io;

const init = (httpServer) => {
    io = require("socket.io")(httpServer, {
        cors: { origin: "http://localhost:5173" },
    });
    io.on("connection", (socket) => {
        console.log("Client connected:", socket.io);
    });
    return io;
};

const getIO = () => {
    if (!io) throw new Error("Socket not initialized");
    return io;
};

module.exports = { init, getIO };