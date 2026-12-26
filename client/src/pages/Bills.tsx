import { useEffect, useState } from "react";
import api from "../api";
import { db } from "../db/localDb";
import { getLocalProducts, saveProductsLocally, queueBill, syncOutbox } from "../db/sync";
import { socket } from "../socket";
import { calculateTotal } from "../utils/billMath";

type Product = {
    _id: string;
    name: string;
    price: number;
    stock: number;
    version: number;
    imageUrl?: string;
};

type CartItem = {
    product: Product;
    quantity: number;
}

export default function Bills() {
    const [products, setProducts] = useState<Product[]>([]);
    const [cart, setCart] = useState<CartItem[]>([]);
    const [bill, setBill] = useState<any>(null);
    const [isOnline, setIsOnline] = useState(navigator.onLine);

    useEffect(() => {
        const load = async () => {
            try {
                const res = await api.get("/products?limit=100");
                setProducts(res.data.products);
                await saveProductsLocally(res.data.products);
                setIsOnline(true);

                await syncOutbox();

                const fresh = await api.get("/products?limit=100");
                setProducts(fresh.data.products);
                await saveProductsLocally(fresh.data.products);

                const lastBillId = localStorage.getItem("lastBillId");
                if (lastBillId) {
                    try {
                        const billRes = await api.get(`/bills/${lastBillId}`);
                        setBill(billRes.data);
                    } catch {
                        localStorage.removeItem("lastBillId");
                    }
                }
            } catch (err) {
                setIsOnline(false);
                const local = await getLocalProducts();
                setProducts(local);
            }
        };
        load();

        const handleOnline = () => {
            setIsOnline(true);
            syncOutbox();
        };
        const handleOffline = () => setIsOnline(false);
        window.addEventListener("online", handleOnline);
        window.addEventListener("offline", handleOffline);

        socket.on("stock-updated", ({ productId, stock, version }) => {
            setProducts((prev) =>
            prev.map((p) => (p._id === productId ? { ...p, stock, version } : p))
            );
        });
        return () => {
            window.removeEventListener("online", handleOnline);
            window.removeEventListener("offline", handleOffline);
            socket.off("stock-updated");
        };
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

    const total = calculateTotal(cart.map((i) => ({ price: i.product.price, quantity: i.quantity})))

    const createBill = async () => {
        const items = cart.map((i) => ({ productId: i.product._id, quantity: i.quantity, version: i.product.version }));
        if (isOnline) {
            try {
                const res = await api.post("/bills", { items });
                setBill(res.data);
                localStorage.setItem("lastBillId", res.data.id);
            } catch (err: any) {
                if (err.response?.status === 409) {
                    alert(err.response.data.message);
                    const fresh = await api.get("/products?limit=100");
                    setProducts(fresh.data.products);
                    await saveProductsLocally(fresh.data.products);
                } else {
                    throw err;
                }
            }
        } else {
            await queueBill(items);
            setBill({ billNumber: "OFFLINE-SAVED", totalAmount: total });
            for (const i of cart) {
                await db.products.update(i.product._id, { stock: i.product.stock - i.quantity });
            }
        }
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

    const payBill = async () => {
        let res;
        try {
            res = await api.post("/payments/create-order", { billId: bill.id });
        } catch (err: any) {
            alert(err.response?.data?.message || "Payment not allowed");
            return;
        }

        const { orderId, amount, keyId } = res.data;
        
        const options = {
            key: keyId,
            amount,
            currency: "INR",
            name: "VyaparSync",
            description: `Payment for ${bill.billNumber}`,
            order_id: orderId,
            handler: async (response: any) => {
                const verifyRes = await api.post("/payments/verify", {
                    billId: bill.id,
                    razorpay_order_id: response.razorpay_order_id,
                    razorpay_payment_id: response.razorpay_payment_id,
                    razorpay_signature: response.razorpay_signature,
                });
                alert(verifyRes.data.message);
                setBill(verifyRes.data.bill);
            },
        };

        const rzp = new (window as any).Razorpay(options);
        rzp.open();
    };

    const cancelBill = async () => {
        const res = await api.patch(`/bills/${bill.id}/cancel`);
        alert(res.data.message);
        setBill(res.data.bill);
        const fresh = await api.get("/products?limit=100");
        setProducts(fresh.data.products);
        await saveProductsLocally(fresh.data.products);
    };

    const markPaid = async () => {
        const res = await api.patch(`/bills/${bill.id}/mark-paid`);
        alert(res.data.message);
        setBill(res.data.bill);
    }

    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold mb-4">Create Bill</h1>
            <p>{isOnline ? "🟢 Online" : "🔴 Offline — bills will sync when online"}</p>
            <div className="grid grid-cols-2 gap-6">
                <div>
                    <h2 className="font-bold mb-2">Products</h2>
                    {[...products].sort((a, b) => a.name.localeCompare(b.name)).map((p) => (
                        <div key={p._id} className="border p-3 mb-2 flex justify-between">
                            <div className="flex items-center gap-3">
                                {p.imageUrl && <img src={p.imageUrl} alt={p.name} className="w-12 h-12 object-cover rounded" />}
                                <span>{p.name} - Rs {p.price} (Stock: {p.stock})</span>
                            </div>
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
                            {bill.billNumber !== "OFFLINE-SAVED" ? (
                                <>
                                    {bill.status === "PENDING" && (
                                        <>
                                            <button className="bg-green-600 text-white px-3 py-1 rounded mt-2" onClick={payBill}>Pay Online</button>
                                            <button className="bg-blue-600 text-white px-3 py-1 rounded mt-2 ml-2" onClick={markPaid}>Mark Paid (Cash)</button>
                                            <button className="bg-red-600 text-white px-3 py-1 rounded mt-2 ml-2" onClick={cancelBill}>Cancel Bill</button>
                                        </>
                                    )}
                                    {bill.status !== "CANCELLED" && (
                                        <button className="bg-black text-white px-3 py-1 rounded mt-2 ml-2" onClick={downloadPdf}>Download PDF</button>
                                    )}
                                    {bill.status === "PAID" && <p className="mt-2 text-green-700">Paid</p>}
                                    {bill.status === "CANCELLED" && <p className="mt-2 text-red-700">Cancelled - Stock restored</p>}
                                </>
                            ) : (
                                <p className="mt-2">PDF will be available after sync when online</p>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}