require("dotenv").config();

jest.mock("../utils/billPdf", () => ({
    generateBillPdf: jest.fn(async () => Buffer.from("fake pdf")),
}));

const request = require("supertest");
const app = require("../app");
const mongoose = require("mongoose");
const redis = require("../config/redis");
const prisma = require("../config/prisma");

afterAll(async () => {
    await mongoose.disconnect();
    redis.disconnect();
    await prisma.$disconnect();
})

describe("VyaparSync API", () => {
    test("GET /health should return 200", async () => {
        const res = await request(app).get("/health");
        expect(res.statusCode).toBe(200);
    });

    test("GET /api/products without token should return 401", async () => {
        const res = await request(app).get("/api/products");
        expect(res.statusCode).toBe(401);
    });

    test("POST /api/auth/login with wrong password should return 401", async () => {
        const res = await request(app)
            .post("/api/auth/login")
            .send({ email: "raj@test.com", password: "wrongpassword"});
        expect(res.statusCode).toBe(401);
    });

    test("POST /api/bills without token should return 401", async () => {
        const res = await request(app)
            .post("/api/bills")
            .send({ items: [] });
        expect(res.statusCode).toBe(401);
    });
});