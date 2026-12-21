const Redis = require("ioredis");

const redis = new Redis({
    host: process.env.REDIS_HOST || "localhost",
    port: 6379,
    maxRetriesPerRequest: 3,
});

redis.on("error", (err) => console.log("Redis error:", err.message));
redis.on("connect", () => console.log("Redis connected"));

module.exports = redis;