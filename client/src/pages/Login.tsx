import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

export default function Login() {
    const [email, setEmail] = useState<string>("");
    const [password, setPassword] = useState<string>("");
    const navigate = useNavigate();

    useEffect(() => {
        if (localStorage.getItem("token")) {
            navigate("/products", { replace: true });
        }
    }, [navigate]);

    const handleLogin = async (e: React.SubmitEvent) => {
        e.preventDefault();
        const res = await api.post("/auth/login", { email, password });
        localStorage.setItem("token", res.data.token);
        navigate("/products");
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
            <form onSubmit={handleLogin} className="bg-white p-6 rounded shadow w-80">
                <h1 className="text-xl font-bold mb-4">VyaparSync Login</h1>
                <input className="border p-2 w-full mb-2" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" />
                <input className="border p-2 w-full mb-4" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" />
                <button className="bg-black text-white p-2 w-full rounded">Login</button>
            </form>
        </div>
    );
}