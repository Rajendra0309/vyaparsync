import { db } from "./localDb";
import api from "../api";

export const saveProductsLocally = async (products: any[]) => {
    await db.products.bulkPut(products);
};

export const getLocalProducts = async () => {
    return await db.products.toArray();
};

export const queueBill = async (items: { productId: string; quantity: number }[]) => {
    await db.outbox.add({ type: "CREATE_BILL", payload: { items }, createdAt: Date.now() });
};

export const getPendingCount = async () => {
    return await db.outbox.count();
};

let syncing = false;

export const syncOutbox = async () => {
    if (syncing) return;
    syncing = true;
    
    try {
        const pending = await db.outbox.toArray();
        for (const item of pending) {
            try {
                await api.post("/bills", item.payload);
                await db.outbox.delete(item.id!);
            } catch (err: any) {
                if (err.response?.status === 409) {
                    console.log("Conflict - bill discarded, please create it again", err.response.data);
                    await db.outbox.delete(item.id!);
                    continue;
                }
                console.log("Sync failed for one bill, will retry later", err);
                break;
            }
        }
    } finally {
        syncing = false;
    }
};