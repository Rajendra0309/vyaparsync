import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";

export default function Navbar() {
    const location = useLocation();
    const navigate = useNavigate();

    if (location.pathname === "/login") return null;

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("lastBillId");
        navigate("/login");
    };

    const linkClass = ({ isActive }: { isActive: boolean }) => 
        isActive
            ? "bg-white text-black px-3 py-1 rounded font-medium"
            : "text-white px-3 py-1 rounded hover:bg-gray-800";

    return (
        <nav className="bg-black text-white px-4 py-3 flex items-center justify-between flex-wrap gap-2">
            <Link to="/products" className="font-bold text-lg">VyaparSync</Link>
            <div className="flex items-center gap-2 flex-wrap">
                <NavLink to="/products" className={linkClass}>Products</NavLink>
                <NavLink to="/bills" className={linkClass}>Bills</NavLink>
                <button onClick={handleLogout} className="bg-red-600 px-3 py-1 rounded hover:bg-red-700">
                    Logout
                </button>
            </div>
        </nav>
    );
}