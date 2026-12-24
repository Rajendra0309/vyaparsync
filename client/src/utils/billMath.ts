export type CartLine = {
    price: number;
    quantity: number;
};

export function calculateTotal(lines: CartLine[]): number {
    return lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
}

export function canPay(status: string): boolean {
    return status === "PENDING";
}

export function canDownloadPdf(status: string): boolean {
    return status !== "CANCELLED";
}