import { useEffect, useState } from "react";
import api from "../api";
import { getLocalProducts, saveProductsLocally } from "../db/sync";

type Product = {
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
};

type ProductForm = {
    name: string;
    sku: string;
    category: string;
    description: string;
    price: string;
    costPrice: string;
    stock: string;
    unit: string;
};

const emptyForm: ProductForm = {
    name: "", sku: "", category: "", description: "",
    price: "", costPrice: "", stock: "", unit: "pcs",
};

export default function Products() {
    const [products, setProducts] = useState<Product[]>([]);
    const [q, setQ] = useState<string>("");
    const [form, setForm] = useState<ProductForm>(emptyForm);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [role, setRole] = useState<string>("");
    const [aiLoading, setAiLoading] = useState<boolean>(false);
    const [message, setMessage] = useState<string>("");
    const [imageFile, setImageFile] = useState<File | null>(null);

    const canEdit = role === "OWNER" || role === "ADMIN";

    const loadProducts = async () => {
        try {
            const res = await api.get("/products?limit=100");
            setProducts(res.data.products);
            await saveProductsLocally(res.data.products);
        } catch {
            const local = await getLocalProducts();
            setProducts(local as Product[]);
        }
    };

    useEffect(() => { 
        loadProducts();
        api.get("/auth/me")
            .then((res) => setRole(res.data.user.role))
            .catch(() => setRole(""));
    }, []);

    const handleSearch = async () => {
        try {
            const res = await api.get(`/products?q=${q}&limit=100`);
            setProducts(res.data.products);
        } catch {
            const local = await getLocalProducts();
            const filtered = local.filter((p) =>
                p.name.toLowerCase().includes(q.toLowerCase())
            );
            setProducts(filtered as Product[]);
        }
    };

    const handleGenerateDescription = async () => {
        if (!form.name.trim()) {
            setMessage("Enter product name first, then generate description");
            return;
        }
        setAiLoading(true);
        setMessage("");
        try {
            const res = await api.post("/ai/product-description", {
                name: form.name,
                category: form.category || "grocery",
            });
            setForm({ ...form, description: res.data.description });
        } catch {
            setMessage("AI description failed, write manually or try again");
        } finally {
            setAiLoading(false);
        }
    };

    const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        const payload = {
            name: form.name.trim(),
            sku: form.sku.trim().toUpperCase(),
            category: form.category.trim(),
            description: form.description.trim(),
            price: Number(form.price),
            costPrice: Number(form.costPrice),
            stock: Number(form.stock),
            unit: form.unit.trim() || "pcs",
        };
        try {
            let saved;
            if (editingId) {
                const res = await api.put(`/products/${editingId}`, payload);
                saved = res.data;
                setMessage("Product updated");
            } else {
                const res = await api.post("/products", payload);
                saved = res.data;
                setMessage("Product added");
            }
            if (imageFile && saved?._id) {
                try {
                    const formData = new FormData();
                    formData.append("image", imageFile);
                    await api.post(`/products/${saved._id}/image`, formData, {
                        headers: { "Content-Type": "multipart/form-data" },
                    });
                    setImageFile(null);
                } catch (imgErr: any) {
                    setMessage(imgErr.response?.data?.message || "Product saved, but image upload failed");
                }
            }
            setForm(emptyForm);
            setEditingId(null);
            await loadProducts();
        } catch (err: any) {
            setMessage(err.response?.data?.message || "Save failed, check values and SKU duplicate");
        }
    };

    const handleEdit = (p: Product) => {
        setEditingId(p._id);
        setForm({
            name: p.name, sku: p.sku, category: p.category,
            description: p.description || "",
            price: String(p.price), costPrice: String(p.costPrice),
            stock: String(p.stock), unit: p.unit || "pcs",
        });
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleDelete = async (p: Product) => {
        if (!window.confirm(`Delete ${p.name}? It will be removed from product list.`)) return;
        try {
            await api.delete(`/products/${p._id}`);
            setMessage("Product deleted");
            await loadProducts();
        } catch {
            setMessage("Delete failed");
        }
    };

    const inputClass = "border p-2 rounded w-full";

    return (
        <div className="p-4 sm:p-6 max-w-5xl mx-auto">
            <h1 className="text-2xl font-bold mb-4">Products</h1>
            {message && <p className="bg-gray-100 border p-2 rounded mb-4">{message}</p>}

            {canEdit && (
                <form onSubmit={handleSubmit} className="border rounded p-4 mb-6 bg-white">
                    <h2 className="font-bold mb-3">{editingId ? "Edit Product" : "Add Product"}</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input className={inputClass} placeholder="Product name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                        <input className={inputClass} placeholder="SKU * e.g. RICE-1KG" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} required />
                        <input className={inputClass} placeholder="Category * e.g. grocery" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required />
                        <input className={inputClass} placeholder="Unit e.g. pcs, kg, litre" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} />
                        <input className={inputClass} type="number" min="0" step="0.01" placeholder="Selling price Rs *" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
                        <input className={inputClass} type="number" min="0" step="0.01" placeholder="Cost price Rs *" value={form.costPrice} onChange={(e) => setForm({ ...form, costPrice: e.target.value })} required />
                        <input className={inputClass} type="number" min="0" step="1" placeholder="Stock *" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} required />
                    </div>
                    <textarea className={`${inputClass} mt-3`} rows={3} placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                    <input className={`${inputClass} mt-3`} type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => {
                        const file = e.target.files?.[0] || null;
                        if (file && file.size > 2 * 1024 * 1024) {
                            setMessage("Image too large, maximum 2MB allowed");
                            setImageFile(null);
                            e.target.value = "";
                            return;
                        }
                        setMessage("");
                        setImageFile(file);
                    }} />
                    <div className="flex flex-wrap gap-2 mt-3">
                        <button type="button" onClick={handleGenerateDescription} disabled={aiLoading} className="bg-purple-700 text-white px-4 py-2 rounded disabled:opacity-50">
                            {aiLoading ? "Generating..." : "Generate Description with AI"}
                        </button>
                        <button type="submit" className="bg-black text-white px-4 py-2 rounded">
                            {editingId ? "Update Product" : "Add Product"}
                        </button>
                        {editingId &&(
                            <button type="button" onClick={() => { setEditingId(null); setForm(emptyForm); }} className="border px-4 py-2 rounded">
                                Cancel Edit
                            </button>
                        )}
                    </div>
                </form>
            )}

            <div className="flex gap-2 mb-4">
                <input className="border p-2 rounded flex-1" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search Products..." />
                <button className="bg-black text-white px-4 py-2 rounded" onClick={handleSearch}>Search</button>
            </div>
            
            <ul>
                {[...products].sort((a, b) => a.name.localeCompare(b.name)).map((p) => (
                    <li key={p._id} className="border rounded p-3 mb-2 bg-white flex flex-wrap justify-between gap-2">
                        <div className="flex items-center gap-3">
                            {p.imageUrl ? (
                                <img src={p.imageUrl} alt={p.name} className="w-16 h-16 object-cover rounded" />
                            ) : (
                                <div className="w-16 h-16 bg-gray-200 rounded flex items-center justify-center font-bold">V</div>
                            )}
                            <div>
                                <p className="font-medium">{p.name} - Rs {p.price} - Stock: {p.stock} {p.unit}</p>
                                <p className="text-sm text-gray-600">{p.sku} | {p.category}</p>
                                {p.description && <p className="text-sm text-gray-700 mt-1">{p.description}</p>}
                            </div>
                        </div>
                        
                        {canEdit && (
                            <div className="flex gap-2 items-start">
                                <button onClick={() => handleEdit(p)} className="bg-blue-600 text-white px-3 py-1 rounded">Edit</button>
                                <button onClick={() => handleDelete(p)} className="bg-red-600 text-white px-3 py-1 rounded">Delete</button>
                            </div>
                        )}
                    </li>
                ))}
            </ul>
            {products.length === 0 && <p className="text-gray-600">No products found.</p>}
        </div>
    );
}