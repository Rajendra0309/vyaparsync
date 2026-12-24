import { describe, it, expect } from "vitest";
import { calculateTotal, canPay, canDownloadPdf } from "./billMath";

describe("calculateTotal", () => {
    it("returns 0 for empty cart", () => {
        expect(calculateTotal([])).toBe(0);
    });

    it("adds price x quantity for each line", () => {
        expect(calculateTotal([
            { price: 150, quantity: 1 },
            { price: 120, quantity: 2 },
        ])).toBe(390);
    });
});

describe("bill status rules", () => {
    it("only PENDING bill can pay", () => {
        expect(canPay("PENDING")).toBe(true);
        expect(canPay("PAID")).toBe(false);
        expect(canPay("CANCELLED")).toBe(false);
    });

    it("cancelled bill cannot download PDF", () => {
        expect(canDownloadPdf("PENDING")).toBe(true);
        expect(canDownloadPdf("PAID")).toBe(true);
        expect(canDownloadPdf("CANCELLED")).toBe(false);
    });
});