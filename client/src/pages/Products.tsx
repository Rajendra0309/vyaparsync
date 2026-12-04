import { useEffect, useState } from "react";
import api from "../api";

type Product = {
    _id: string;
    name: string;
    price: number;
    stock: number;
};

export default function Products() {
    const [products, setProducts] = useState<Product[]>([]);
    const [q, setQ] = useState<string>("");

    useEffect(() => { 
        const loadInitial = async () => {
            const res = await api.get("/products");
            setProducts(res.data.products);
        };
        loadInitial(); 
    }, []);

    const handleSearch = async () => {
        const res = await api.get(`/products?q=${q}`);
        setProducts(res.data.products);
    }

    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold mb-4">Products</h1>
            <input className="border p-2 mb-4" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search..." />
            <button className="bg-black text-white px-4 py-2 ml-2 rounded" onClick={handleSearch}>Search</button>
            <ul>
                {products.map((p) => (
                    <li key={p._id} className="border p-3 mb-2">
                        {p.name} - Rs {p.price} - Stock: {p.stock}
                    </li>
                ))}
            </ul>
        </div>
    );
}