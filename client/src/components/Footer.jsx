import { Link, useLocation } from "react-router-dom";
import { Mail, Sprout } from "lucide-react";

const Footer = () => {
    const location = useLocation();
    const userRole = localStorage.getItem("role")?.toLowerCase();
    const isLoggedIn = !!localStorage.getItem("token");
    const linkStyle = "rounded-sm text-sm text-[#687166] transition-colors hover:text-[#294f31] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356b3e]";
    const activeStyle = "font-medium text-[#294f31]";

    return (
        <footer className="border-t border-[#20251f]/10 bg-[#efefe9]">
            <div className="mx-auto max-w-[1440px] px-5 py-12 sm:px-8 sm:py-14 lg:px-12">
                <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_1fr_1fr] lg:gap-12">
                    <div className="max-w-sm">
                        <Link to="/" className="inline-flex items-center gap-2.5 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#356b3e]">
                            <Sprout className="h-5 w-5 text-[#356b3e]" strokeWidth={1.8} />
                            <span className="text-lg font-semibold tracking-[-0.03em] text-[#20251f]">AgriMarket</span>
                        </Link>
                        <p className="mt-4 text-sm leading-6 text-[#687166]">A marketplace for farmers to list fresh produce and customers to order it directly.</p>
                    </div>

                    <nav aria-label="Footer navigation" className="flex flex-col items-start gap-3">
                        <h2 className="mb-1 text-sm font-medium text-[#30382f]">Explore</h2>
                        <Link to="/home" className={`${linkStyle} ${location.pathname === "/home" ? activeStyle : ""}`}>Home</Link>
                        <Link to="/customer/marketplace" className={`${linkStyle} ${location.pathname.startsWith("/customer") ? activeStyle : ""}`}>Marketplace</Link>
                        {isLoggedIn && userRole === "farmer" && <Link to="/farmer/dashboard" className={`${linkStyle} ${location.pathname.startsWith("/farmer") ? activeStyle : ""}`}>Farmer dashboard</Link>}
                        {isLoggedIn && userRole === "admin" && <Link to="/admin/dashboard" className={`${linkStyle} ${location.pathname.startsWith("/admin") ? activeStyle : ""}`}>Admin dashboard</Link>}
                        <Link to="/login" className={linkStyle}>Log in</Link>
                        <Link to="/register" className={linkStyle}>Create an account</Link>
                    </nav>

                    <div className="flex flex-col items-start gap-3">
                        <h2 className="mb-1 text-sm font-medium text-[#30382f]">Contact</h2>
                        <a href="mailto:asvanthsibirv@gmail.com" className={`${linkStyle} inline-flex items-center gap-2`}><Mail size={15} />asvanthsibirv@gmail.com</a>
                        <a href="https://www.linkedin.com/in/asvanth-sibbi-r-v-1605iz09/" target="_blank" rel="noreferrer" className={linkStyle}>LinkedIn</a>
                    </div>

                    <div>
                        <h2 className="mb-3 text-sm font-medium text-[#30382f]">Built by</h2>
                        <p className="text-sm font-medium text-[#30382f]">Asvanth Sibbi R. V.</p>
                        <p className="mt-1 text-sm leading-6 text-[#687166]">Computer Science Engineering<br />Full Stack Developer</p>
                        <a href="https://github.com/Asvanth16" target="_blank" rel="noreferrer" className={`${linkStyle} mt-4 inline-flex items-center gap-2`}><span aria-hidden="true" className="font-mono text-xs">&lt;/&gt;</span>Source code</a>
                    </div>
                </div>
                <div className="mt-10 flex flex-col gap-2 border-t border-[#20251f]/10 pt-5 text-xs leading-5 text-[#687166] sm:flex-row sm:items-center sm:justify-between">
                    <p>© {new Date().getFullYear()} AgriMarket. Built for educational and portfolio purposes.</p>
                    <p>Found an issue? Get in touch.</p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
