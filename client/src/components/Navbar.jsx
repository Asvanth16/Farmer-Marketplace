import { useContext, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, ShoppingBasket, Sprout, X } from "lucide-react";
import { AuthContext } from "../context/AuthContext";

const Navbar = ({ cartCount = 0 }) => {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();
    const token = localStorage.getItem("token");
    const userName = localStorage.getItem("userName");
    const userRole = localStorage.getItem("role")?.toLowerCase();
    const isLoggedIn = !!token;
    const { logout } = useContext(AuthContext);

    const handleLogout = () => {
        logout();
        navigate("/");
    };
    const isActive = (path) => location.pathname === path;
    const navLink = (path) => `rounded-sm text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#356b3e] ${isActive(path) ? "font-medium text-[#294f31]" : "text-[#525b51] hover:text-[#20251f]"}`;

    return (
        <nav className="sticky top-0 z-50 border-b border-[#20251f]/10 bg-[#f7f7f3]/95 backdrop-blur-sm">
            <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
                <div className="flex items-center gap-8">
                    <Link to="/customer/marketplace" className="flex items-center gap-2.5 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#356b3e]">
                        <Sprout className="h-5 w-5 text-[#356b3e]" strokeWidth={1.8} aria-hidden="true" />
                        <span className="text-lg font-semibold tracking-[-0.03em] text-[#20251f]">AgriMarket</span>
                    </Link>
                    <div className="hidden items-center gap-6 md:flex">
                        <Link to="/customer/marketplace" className={navLink("/customer/marketplace")}>Browse produce</Link>
                        {isLoggedIn && userRole !== "admin" && <Link to="/customer/orders" className={navLink("/customer/orders")}>My orders</Link>}
                    </div>
                </div>

                <div className="flex items-center gap-3 sm:gap-5">
                    {isLoggedIn && userName && <span className="hidden max-w-36 truncate text-sm text-[#687166] lg:inline">{userName}</span>}
                    {userRole !== "admin" && <Link to="/customer/cart" aria-label={`Cart${cartCount > 0 ? `, ${cartCount} items` : ""}`} className="relative flex h-10 w-10 items-center justify-center rounded-md text-[#525b51] transition-colors hover:bg-[#efefe9] hover:text-[#294f31] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356b3e]">
                        <ShoppingBasket size={19} strokeWidth={1.7} aria-hidden="true" />
                        {cartCount > 0 && <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#294f31] px-1 text-[11px] tabular-nums text-white">{cartCount}</span>}
                    </Link>}
                    <div className="hidden h-6 w-px bg-[#20251f]/15 md:block" />
                    <div className="hidden md:block">
                        {isLoggedIn ? <button onClick={handleLogout} className="rounded-sm text-sm text-[#525b51] transition-colors hover:text-[#20251f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#356b3e]">Log out</button> : <Link to="/login" className="rounded-sm text-sm text-[#525b51] transition-colors hover:text-[#20251f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#356b3e]">Log in</Link>}
                    </div>
                    <button type="button" aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"} aria-expanded={mobileMenuOpen} onClick={() => setMobileMenuOpen((open) => !open)} className="flex h-10 w-10 items-center justify-center rounded-md text-[#525b51] transition-colors hover:bg-[#efefe9] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356b3e] md:hidden">
                        {mobileMenuOpen ? <X size={19} /> : <Menu size={19} />}
                    </button>
                </div>
            </div>
            {mobileMenuOpen && <div className="flex flex-col gap-1 border-t border-[#20251f]/10 px-5 py-3 sm:px-8 md:hidden">
                <Link to="/customer/marketplace" onClick={() => setMobileMenuOpen(false)} className="rounded-md px-3 py-2.5 text-sm text-[#525b51]">Browse produce</Link>
                {isLoggedIn && userRole !== "admin" && <Link to="/customer/orders" onClick={() => setMobileMenuOpen(false)} className="rounded-md px-3 py-2.5 text-sm text-[#525b51]">My orders</Link>}
                {isLoggedIn && userName && <p className="border-t border-[#20251f]/10 px-3 py-3 text-sm text-[#687166]">{userName}</p>}
                {isLoggedIn ? <button onClick={() => { setMobileMenuOpen(false); handleLogout(); }} className="rounded-md px-3 py-2.5 text-left text-sm text-[#525b51]">Log out</button> : <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="rounded-md px-3 py-2.5 text-sm text-[#525b51]">Log in</Link>}
            </div>}
        </nav>
    );
};

export default Navbar;
