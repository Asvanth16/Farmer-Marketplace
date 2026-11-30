import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    ArrowRight, BarChart3, Boxes, ChartNoAxesCombined, Cloud, Code2, Database,
    LockKeyhole, Menu, PanelsTopLeft, ShieldCheck, ShoppingBasket,
    Sprout, X,
} from "lucide-react";
import api from "../api/axios";
import Footer from "../components/Footer";
import heroImage from "../assets/hero-farmer.jpeg";

const demoAccounts = {
    customer: { email: "customer@demo.com", password: "customer123" },
    farmer: { email: "farmer@demo.com", password: "farmer123" },
    admin: { email: "admin@demo.com", password: "admin123" },
};

const roles = [
    {
        key: "customer", icon: ShoppingBasket, title: "Shop the harvest",
        description: "Find seasonal produce, compare prices, place an order and follow it through delivery.",
        items: ["Browse local produce", "Search and compare", "Track your orders"],
        action: "Continue as a customer",
    },
    {
        key: "farmer", icon: Sprout, title: "Sell your produce",
        description: "List crops, keep stock up to date, manage incoming orders and follow sales.",
        items: ["Manage your inventory", "Review incoming orders", "Follow sales"],
        action: "Continue as a farmer",
    },
    {
        key: "admin", icon: ShieldCheck, title: "Run the marketplace",
        description: "Review farmers, manage accounts and keep an eye on marketplace activity.",
        items: ["Review farmer accounts", "Manage users and listings", "View marketplace activity"],
        action: "Continue as an administrator",
    },
];

const technologies = [
    { name: "React", icon: PanelsTopLeft }, { name: "Express", icon: Code2 },
    { name: "Node.js", icon: Code2 }, { name: "MongoDB", icon: Database },
    { name: "Tailwind CSS", icon: PanelsTopLeft }, { name: "Cloudinary", icon: Cloud },
    { name: "Recharts", icon: ChartNoAxesCombined }, { name: "JWT", icon: LockKeyhole },
];

const highlights = [
    { icon: LockKeyhole, title: "Account security", desc: "Sign in with role-based access for customers, farmers and administrators." },
    { icon: Sprout, title: "Farmer workspace", desc: "Manage produce, stock, orders, sales and crop performance." },
    { icon: ShoppingBasket, title: "Produce marketplace", desc: "Find products, compare prices, fill a cart and follow orders." },
    { icon: ShieldCheck, title: "Marketplace oversight", desc: "Review farmers, manage users and monitor product listings." },
    { icon: Boxes, title: "Stock management", desc: "Maintain product listings, images and available quantities." },
    { icon: BarChart3, title: "Sales reporting", desc: "Review revenue, popular crops and marketplace activity." },
];

const Home = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState({ totalFarmers: 0, totalCustomers: 0, totalProducts: 0, totalOrders: 0 });
    const [menuOpen, setMenuOpen] = useState(false);

    useEffect(() => {
        const loadStats = async () => {
            try {
                const { data } = await api.get("/api/public/home-stats");
                setStats(data);
            } catch (err) {
                console.error("Failed to load homepage statistics:", err);
            }
        };
        loadStats();
    }, []);

    return (
        <main className="min-h-screen overflow-x-hidden bg-[#f7f7f3] text-[#20251f]">
            <nav className="sticky top-0 z-50 border-b border-[#20251f]/10 bg-[#f7f7f3]/95 backdrop-blur-sm">
                <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
                    <Link to="/" className="flex items-center gap-2.5 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#356b3e]">
                        <Sprout aria-hidden="true" className="h-5 w-5 text-[#356b3e]" strokeWidth={1.8} />
                        <span className="text-lg font-semibold tracking-[-0.03em]">AgriMarket</span>
                    </Link>
                    <div className="hidden items-center gap-6 sm:flex">
                        <Link to="/login" className="rounded-md px-3 py-2 text-sm text-[#525b51] transition-colors hover:text-[#20251f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356b3e]">Log in</Link>
                        <Link to="/register" className="rounded-md bg-[#294f31] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#203f27] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356b3e]">Create an account</Link>
                    </div>
                    <button onClick={() => setMenuOpen((open) => !open)} className="flex h-10 w-10 items-center justify-center rounded-md border border-[#20251f]/15 text-[#525b51] transition-colors hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356b3e] sm:hidden" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen}>
                        {menuOpen ? <X size={19} /> : <Menu size={19} />}
                    </button>
                </div>
                {menuOpen && <div className="flex flex-col gap-2 border-t border-[#20251f]/10 px-5 py-4 sm:hidden">
                    <Link to="/login" onClick={() => setMenuOpen(false)} className="rounded-md px-3 py-2.5 text-sm text-[#525b51]">Log in</Link>
                    <Link to="/register" onClick={() => setMenuOpen(false)} className="rounded-md bg-[#294f31] px-3 py-2.5 text-center text-sm font-medium text-white">Create an account</Link>
                </div>}
            </nav>

            <section className="mx-auto grid min-h-[calc(100svh-4rem)] max-w-[1440px] items-center gap-10 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-[0.88fr_1.12fr] lg:gap-14 lg:px-12 lg:py-20">
                <div className="max-w-[600px]">
                    <p className="mb-5 text-sm font-medium text-[#356b3e]">A closer route from farm to table</p>
                    <h1 className="text-[clamp(2.5rem,5vw,4.5rem)] font-medium leading-[1.04] tracking-[-0.045em]">Fresh from the farm, <span className="text-[#356b3e]">sold directly to you</span></h1>
                    <p className="mt-6 max-w-[520px] text-base leading-7 text-[#525b51] sm:text-lg sm:leading-8">Find produce from farmers, place an order, and keep track of it in one marketplace. Farmers can list their harvest and manage each sale.</p>
                    <div className="mt-8 flex flex-wrap gap-3">
                        <Link to="/customer/marketplace" className="inline-flex min-h-12 items-center gap-2 rounded-md bg-[#294f31] px-5 text-sm font-medium text-white transition-colors hover:bg-[#203f27] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356b3e]">Browse produce <ArrowRight size={16} /></Link>
                        <Link to="/register" className="inline-flex min-h-12 items-center rounded-md border border-[#20251f]/20 bg-transparent px-5 text-sm font-medium text-[#30382f] transition-colors hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356b3e]">Sell as a farmer</Link>
                    </div>
                </div>
                <figure className="relative min-w-0">
                    <div className="overflow-hidden rounded-[20px] bg-[#e6e8df]">
                        <img src={heroImage} alt="Freshly harvested vegetables arranged at a produce market" className="h-[300px] w-full object-cover sm:h-[440px] lg:h-[520px]" />
                    </div>
                    <figcaption className="mt-3 flex items-center gap-2 text-xs text-[#687166]"><span className="h-1.5 w-1.5 rounded-full bg-[#668348]" /> Fresh produce, listed by farmers</figcaption>
                </figure>
            </section>

            <section aria-label="Marketplace figures" className="border-y border-[#20251f]/10 bg-[#efefe9]">
                <div className="mx-auto grid max-w-[1440px] grid-cols-2 px-5 sm:px-8 lg:grid-cols-4 lg:px-12">
                    {[
                        { number: stats.totalFarmers, label: "Farmers" }, { number: stats.totalCustomers, label: "Customers" },
                        { number: stats.totalProducts, label: "Products listed" }, { number: stats.totalOrders, label: "Orders" },
                    ].map((item, index) => <div key={item.label} className={`px-4 py-6 sm:px-8 sm:py-8 ${index % 2 === 0 ? "border-r" : ""} ${index < 2 ? "border-b lg:border-b-0" : ""} ${index < 3 ? "lg:border-r" : ""} border-[#20251f]/10 lg:px-10`}>
                        <p className="tabular-nums text-3xl font-medium tracking-[-0.04em] text-[#294f31] sm:text-4xl">{Number(item.number || 0).toLocaleString()}<span className="text-xl">+</span></p>
                        <p className="mt-2 text-sm text-[#687166]">{item.label}</p>
                    </div>)}
                </div>
            </section>

            <section className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 sm:py-24 lg:px-12">
                <div className="mb-10 grid gap-8 lg:grid-cols-[1fr_0.8fr] lg:items-end lg:gap-16">
                    <div>
                        <p className="mb-3 text-sm font-medium text-[#356b3e]">One marketplace, three roles</p>
                        <h2 className="max-w-2xl text-3xl font-medium leading-tight tracking-[-0.035em] sm:text-4xl">From listing a harvest to bringing it home</h2>
                        <p className="mt-4 max-w-xl text-base leading-7 text-[#687166]">Choose how you take part: shop for produce, manage a farm account, or oversee the marketplace.</p>
                    </div>
                    <aside className="rounded-xl border border-[#20251f]/10 bg-white p-5 sm:p-6">
                        <p className="text-sm font-medium text-[#30382f]">Public demo</p>
                        <p className="mt-2 text-sm leading-6 text-[#687166]">Customer, farmer and administrator demo accounts are available. Some actions that change or delete data may be disabled.</p>
                    </aside>
                </div>
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {roles.map(({ key, icon: Icon, title, description, items, action }) => <article key={key} className="flex flex-col rounded-xl border border-[#20251f]/10 bg-white p-6 sm:p-7">
                        <Icon aria-hidden="true" className="mb-6 h-5 w-5 text-[#356b3e]" strokeWidth={1.7} />
                        <h3 className="text-xl font-medium tracking-[-0.02em]">{title}</h3>
                        <p className="mt-3 min-h-[72px] text-sm leading-6 text-[#687166]">{description}</p>
                        <ul className="mt-4 space-y-3 border-t border-[#20251f]/10 pt-4 text-sm text-[#525b51]">
                            {items.map((item) => <li key={item} className="flex items-center gap-2.5"><span className="h-1 w-1 rounded-full bg-[#668348]" />{item}</li>)}
                        </ul>
                        <button onClick={() => navigate("/login", { state: demoAccounts[key] })} className="mt-7 inline-flex min-h-11 items-center justify-between border-t border-[#20251f]/10 pt-4 text-left text-sm font-medium text-[#294f31] transition-colors hover:text-[#203f27] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356b3e]">{action}<ArrowRight size={16} /></button>
                    </article>)}
                </div>
            </section>

            <section className="border-y border-[#20251f]/10 bg-[#efefe9]">
                <div className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 sm:py-20 lg:px-12">
                    <div className="max-w-2xl">
                        <p className="mb-3 text-sm font-medium text-[#356b3e]">Under the hood</p>
                        <h2 className="text-3xl font-medium tracking-[-0.035em] sm:text-4xl">Tools behind the marketplace</h2>
                        <p className="mt-4 text-base leading-7 text-[#687166]">AgriMarket uses a JavaScript stack for its marketplace, account services, product images and reporting.</p>
                    </div>
                    <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-8">
                        {technologies.map(({ name, icon: Icon }) => <div key={name} className="flex min-h-[88px] items-center gap-3 rounded-lg border border-[#20251f]/10 bg-[#f7f7f3] px-4 py-4">
                            <Icon aria-hidden="true" size={17} strokeWidth={1.7} className="shrink-0 text-[#687166]" />
                            <span className="text-sm font-medium text-[#30382f]">{name}</span>
                        </div>)}
                    </div>
                </div>
            </section>

            <section className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 sm:py-24 lg:px-12">
                <div className="max-w-2xl">
                    <p className="mb-3 text-sm font-medium text-[#356b3e]">Marketplace tools</p>
                    <h2 className="text-3xl font-medium tracking-[-0.035em] sm:text-4xl">The work behind each order</h2>
                    <p className="mt-4 text-base leading-7 text-[#687166]">A shared set of tools helps customers, farmers and administrators keep produce moving through the marketplace.</p>
                </div>
                <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {highlights.map(({ icon: Icon, title, desc }) => <article key={title} className="rounded-xl border border-[#20251f]/10 bg-white p-6 sm:p-7">
                        <Icon aria-hidden="true" className="mb-5 h-5 w-5 text-[#356b3e]" strokeWidth={1.7} />
                        <h3 className="text-lg font-medium">{title}</h3>
                        <p className="mt-2 text-sm leading-6 text-[#687166]">{desc}</p>
                    </article>)}
                </div>
            </section>

            <Footer />
        </main>
    );
};

export default Home;
