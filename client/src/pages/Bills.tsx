import { useEffect, useState } from "react";
import api from "../api";

type Product = {
    _id: string;
    name: string;
    price: number;
    stock: number;
};

type CartItem = {
    product: Product;
    quantity: number;
}

export default function Bills() {
    const [products, setProducts] = useState<Product[]>([]);
    const [cart, setCart] = useState<CartItem[]>([]);
    const [bill, setBill] = useState<any>(null);

    useEffect(() => {
        const load = async () => {
            const res = await api.get("/products?limit=100");
            setProducts(res.data.products);
        };
        load();
    }, []);

    const addToCart = (product: Product) => {
        setCart((prev) => {
            const found = prev.find((i) => i.product._id === product._id);
            if (found) {
                return prev.map((i) => 
                    i.product._id === product._id ? { ...i, quantity: i.quantity + 1 } : i
                );
            }
            return [...prev, { product, quantity: 1 }];
        });
    };

    const total = cart.reduce((sum, i) => sum + i.product.price * i.quantity, 0);

    const createBill = async () => {
        const res = await api.post("/bills", {
            items: cart.map((i) => ({ productId: i.product._id, quantity: i.quantity })),
        });
        setBill(res.data);
        setCart([]);
    };

    const downloadPdf = async () => {
        const res = await api.get(`/bills/${bill.id}/pdf`, { responseType: "blob" });
        const url = window.URL.createObjectURL(new Blob([res.data]));
        const a = document.createElement("a");
        a.href = url;
        a.download = `${bill.billNumber}.pdf`;
        a.click();
    };

    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold mb-4">Create Bill</h1>
            <div className="grid grid-cols-2 gap-6">
                <div>
                    <h2 className="font-bold mb-2">Products</h2>
                    {products.map((p) => (
                        <div key={p._id} className="border p-3 mb-2 flex justify-between">
                            <span>{p.name} - Rs {p.price} (Stock: {p.stock})</span>
                            <button className="bg-black text-white px-3 rounded" onClick={() => addToCart(p)}>Add</button>
                        </div>
                    ))}
                </div>
                <div>
                    <h2 className="font-bold mb-2">Cart - Total: Rs {total}</h2>
                    {cart.map((i) => (
                        <div key={i.product._id} className="border p-2 mb-2">
                            {i.product.name} x {i.quantity} = Rs {i.product.price * i.quantity}
                        </div>
                    ))}
                    <button className="bg-black text-white p-2 w-full rounded mt-2" onClick={createBill} disabled={cart.length === 0}>
                        Create Bill
                    </button>
                    {bill && (
                        <div className="mt-4 border p-3">
                            <p>Bill created: {bill.billNumber} - Rs {bill.totalAmount}</p>
                            <button className="bg-black text-white px-3 py-1 rounded mt-2" onClick={downloadPdf}>Download PDF</button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}