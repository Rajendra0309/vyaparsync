import Dexie, { type Table } from "dexie";

export type LocalProduct = {
    _id: string;
    name: string;
    sku: string;
    category: string;
    description?: string;
    price: number;
    costPrice: number;
    stock: number;
    unit: string;
    imageUrl?: string;
    version: number;
};
export type OutboxItem = {
    id?: number;
    type: "CREATE_BILL";
    payload: any;
    createdAt: number;
};

export class VyaparDb extends Dexie {
    products!: Table<LocalProduct, string>;
    outbox!: Table<OutboxItem, number>;
    constructor() {
        super("vyaparsync");
        this.version(1).stores({
            products: "_id, name, category",
            outbox: "++id, createdAt",
        });
    }
}
export const db = new VyaparDb();