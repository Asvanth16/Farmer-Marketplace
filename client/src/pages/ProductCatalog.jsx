import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    ArrowDownWideNarrow, ArrowRight, CalendarDays, Leaf, MapPin,
    PackageCheck, Search, ShoppingBasket, SlidersHorizontal, X,
} from "lucide-react";
import api from "../api/axios";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const categories = ["All", "Vegetables", "Fruits", "Grains", "Dairy"];

const ProductCatalog = () => {
    const navigate = useNavigate();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("All");
    const [cart, setCart] = useState([]);
    const [showMobileFilters, setShowMobileFilters] = useState(false);
    const [sortBy, setSortBy] = useState("default");
    const [showAuthModal, setShowAuthModal] = useState(false);
    const token = localStorage.getItem("token");

    const fetchProducts = useCallback(async () => {
        try {
            const isDemoFarmer = localStorage.getItem("isDemo") === "true" && localStorage.getItem("role") === "farmer";
            const res = await api.get(`/api/products?demoFarmer=${isDemoFarmer}`);
            setProducts(res.data);
        } catch (err) {
            console.error("Error fetching marketplace products:", err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        // Sync the product list with the API; state updates happen when the request resolves.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        fetchProducts();
        const interval = setInterval(fetchProducts, 10000);
        return () => clearInterval(interval);
    }, [fetchProducts]);

    useEffect(() => {
        const fetchActiveCartOrder = async () => {
            if (!token) return;
            try {
                const res = await api.get("/api/orders/myorders");
                const activeOrder = res.data.find((order) => order.status === "Pending");
                if (activeOrder?.items) {
                    setCart(activeOrder.items.map((item) => ({
                        _id: item.product?._id || item.product,
                        name: item.product?.name || "Marketplace Item",
                        pricePerUnit: item.priceAtPurchase,
                        cartQuantity: item.quantity,
                    })));
                }
            } catch (err) {
                console.error("Error setting initial order metrics from database:", err);
            }
        };
        if (!loading) fetchActiveCartOrder();
    }, [loading, token]);

    const totalCartCount = cart.reduce((total, item) => total + item.cartQuantity, 0);
    const filteredProducts = products
        .filter((product) => {
            const productName = product.name || "";
            const productCategory = product.category || "All";
            return productName.toLowerCase().includes(searchQuery.toLowerCase()) &&
                (selectedCategory === "All" || productCategory === selectedCategory);
        })
        .sort((a, b) => {
            switch (sortBy) {
                case "priceLow": return a.pricePerUnit - b.pricePerUnit;
                case "priceHigh": return b.pricePerUnit - a.pricePerUnit;
                case "newest": return new Date(b.createdAt) - new Date(a.createdAt);
                case "oldest": return new Date(a.createdAt) - new Date(b.createdAt);
                default: return 0;
            }
        });

    const sortOptions = [
        ["default", "Recommended"], ["priceLow", "Price: low to high"],
        ["priceHigh", "Price: high to low"], ["newest", "Newest first"], ["oldest", "Oldest first"],
    ];

    const filterControls = (compact = false) => <div className={`grid gap-4 ${compact ? "grid-cols-1" : "grid-cols-2"}`}>
        <div>
            <label className="block text-sm font-medium text-[#30382f]" htmlFor={compact ? "mobile-category" : "desktop-category"}>Category</label>
            <select id={compact ? "mobile-category" : "desktop-category"} value={selectedCategory} onChange={(event) => setSelectedCategory(event.target.value)} className="mt-2 min-h-11 w-full rounded-md border border-[#20251f]/15 bg-[#f7f7f3] px-3 text-sm text-[#30382f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356b3e]">
                {categories.map((category) => <option key={category} value={category}>{category === "All" ? "All categories" : category}</option>)}
            </select>
        </div>
        <div>
            <label className="block text-sm font-medium text-[#30382f]" htmlFor={compact ? "mobile-sort" : "desktop-sort"}>Sort by</label>
            <select id={compact ? "mobile-sort" : "desktop-sort"} value={sortBy} onChange={(event) => setSortBy(event.target.value)} className="mt-2 min-h-11 w-full rounded-md border border-[#20251f]/15 bg-[#f7f7f3] px-3 text-sm text-[#30382f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356b3e]">
                {sortOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
        </div>
    </div>;

    if (loading) {
        return <div className="flex min-h-screen items-center justify-center gap-3 bg-[#f7f7f3] text-sm text-[#687166]" role="status"><ShoppingBasket className="h-5 w-5 text-[#356b3e]" strokeWidth={1.7} aria-hidden="true" />Loading produce</div>;
    }

    return (
        <div className="min-h-screen bg-[#f7f7f3] text-[#20251f]">
            <Navbar cartCount={totalCartCount} />
            <main className="mx-auto max-w-[1440px] px-5 py-8 sm:px-8 sm:py-12 lg:px-12">
                <header className="mb-8 flex flex-col gap-5 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="mb-2 text-sm font-medium text-[#356b3e]">From nearby farms</p>
                        <h1 className="text-3xl font-medium tracking-[-0.035em] sm:text-4xl">Browse the harvest</h1>
                        <p className="mt-3 max-w-xl text-sm leading-6 text-[#687166]">Explore produce listed by farmers and compare prices before you order.</p>
                    </div>
                    <Link to="/customer/cart" className="hidden min-h-11 items-center gap-2 self-start rounded-md border border-[#20251f]/15 px-4 text-sm font-medium text-[#30382f] transition-colors hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356b3e] sm:inline-flex sm:self-auto">
                        <ShoppingBasket size={17} strokeWidth={1.7} /> Cart{totalCartCount > 0 ? ` · ${totalCartCount}` : ""}
                    </Link>
                </header>

                <section aria-label="Search and filter produce" className="mb-8 rounded-xl border border-[#20251f]/10 bg-white p-4 sm:mb-10 sm:p-5">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
                        <div className="min-w-0 flex-1">
                            <label htmlFor="product-search" className="mb-2 block text-sm font-medium text-[#30382f]">Search produce</label>
                            <div className="relative">
                                <Search aria-hidden="true" size={17} strokeWidth={1.7} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#687166]" />
                                <input id="product-search" type="search" placeholder="Search by product name" value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} className="min-h-11 w-full rounded-md border border-[#20251f]/15 bg-[#f7f7f3] pl-10 pr-4 text-sm text-[#20251f] placeholder:text-[#858c82] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356b3e]" />
                            </div>
                        </div>
                    <div className="hidden w-full md:block lg:w-[min(46%,520px)]">{filterControls()}</div>
                        <button type="button" onClick={() => setShowMobileFilters(true)} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-[#20251f]/15 px-4 text-sm font-medium text-[#30382f] transition-colors hover:bg-[#f7f7f3] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356b3e] md:hidden">
                            <SlidersHorizontal size={16} strokeWidth={1.7} /> Filters and sort
                        </button>
                    </div>
                    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#20251f]/10 pt-4" aria-label="Filter by category">
                        {categories.map((category) => <button key={category} type="button" onClick={() => setSelectedCategory(category)} aria-pressed={selectedCategory === category} className={`min-h-9 rounded-md px-3 text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356b3e] ${selectedCategory === category ? "bg-[#294f31] text-white" : "text-[#525b51] hover:bg-[#efefe9]"}`}>{category === "All" ? "All produce" : category}</button>)}
                        <span className="ml-auto hidden items-center gap-1.5 text-xs text-[#687166] md:inline-flex"><ArrowDownWideNarrow size={14} /> Sorted by {sortOptions.find(([value]) => value === sortBy)?.[1].toLowerCase()}</span>
                    </div>
                </section>

                <div className="mb-4 flex items-center justify-between gap-4">
                    <p className="text-sm text-[#687166]">{filteredProducts.length} {filteredProducts.length === 1 ? "product" : "products"}</p>
                    {selectedCategory !== "All" || searchQuery ? <button type="button" onClick={() => { setSelectedCategory("All"); setSearchQuery(""); }} className="text-sm font-medium text-[#356b3e] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356b3e]">Clear filters</button> : null}
                </div>

                {filteredProducts.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-[#20251f]/20 bg-white px-5 py-16 text-center">
                        <Search aria-hidden="true" className="mx-auto h-6 w-6 text-[#858c82]" strokeWidth={1.6} />
                        <h2 className="mt-4 text-lg font-medium">No produce found</h2>
                        <p className="mt-2 text-sm text-[#687166]">Try another search or clear the selected category.</p>
                    </div>
                ) : <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                    {filteredProducts.map((product) => {
                        const displayPrice = product.pricePerUnit ?? 0;
                        const displayStock = product.availabilityQuantity ?? 0;
                        const displayUnit = product.unit || "kg";
                        const displayFarmName = product.farmer?.farmName || product.farmer?.name || "Local Farm";
                        const stockClass = displayStock <= 0 ? "text-[#9b4140]" : displayStock <= 10 ? "text-[#8b642a]" : "text-[#525b51]";
                        return <article key={product._id} className="group flex min-w-0 flex-col overflow-hidden rounded-xl border border-[#20251f]/10 bg-white transition-colors hover:border-[#356b3e]/35">
                            <Link to={`/customer/product/${product._id}`} aria-label={`View ${product.name} details`} className="relative block h-56 overflow-hidden bg-[#efefe9] focus-visible:z-10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#356b3e] sm:h-60">
                                {product.imageUrl ? <img src={product.imageUrl} alt={product.name} className="h-full w-full object-cover" loading="lazy" /> : <div className="flex h-full flex-col items-center justify-center gap-3 text-[#858c82]"><Leaf size={24} strokeWidth={1.5} /><span className="text-sm">{product.category || "Farm produce"}</span></div>}
                                {product.isOrganic && <span className="absolute left-3 top-3 rounded-sm bg-[#f7f7f3] px-2.5 py-1 text-xs font-medium text-[#356b3e]">Organic</span>}
                            </Link>
                            <div className="flex flex-1 flex-col p-4 sm:p-5">
                                <div className="flex items-start justify-between gap-3">
                                    <h2 className="min-w-0 text-lg font-medium leading-6 tracking-[-0.02em] text-[#20251f]"><Link to={`/customer/product/${product._id}`} className="rounded-sm hover:text-[#356b3e] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356b3e]">{product.name}</Link></h2>
                                    <p className="shrink-0 text-right"><span className="block tabular-nums text-lg font-medium text-[#294f31]">₹{Number(displayPrice).toLocaleString()}</span><span className="mt-0.5 block text-xs text-[#687166]">per {displayUnit}</span></p>
                                </div>
                                <div className="mt-4 flex min-w-0 items-center gap-2 text-sm text-[#687166]"><MapPin aria-hidden="true" size={15} strokeWidth={1.7} className="shrink-0" /><span className="truncate">{displayFarmName}</span></div>
                                {product.harvestDate && <div className="mt-2.5 flex items-center gap-2 text-sm text-[#687166]"><CalendarDays aria-hidden="true" size={15} strokeWidth={1.7} /><span>Harvested {new Date(product.harvestDate).toLocaleDateString()}</span></div>}
                                <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#20251f]/10 pt-4 mt-5">
                                    <span className={`inline-flex items-center gap-2 text-sm ${stockClass}`}><PackageCheck aria-hidden="true" size={15} strokeWidth={1.7} />{displayStock > 0 ? `${displayStock} ${displayUnit} available` : "Out of stock"}</span>
                                    <Link to={`/customer/product/${product._id}`} className="inline-flex min-h-10 shrink-0 items-center gap-1 rounded-md bg-[#294f31] px-3 text-sm font-medium text-white transition-colors hover:bg-[#203f27] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356b3e]">Details <ArrowRight size={14} /></Link>
                                </div>
                            </div>
                        </article>;
                    })}
                </div>}
            </main>

            {showAuthModal && <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" role="presentation">
                <button aria-label="Close login prompt" className="absolute inset-0 bg-[#20251f]/55" onClick={() => setShowAuthModal(false)} />
                <section role="dialog" aria-modal="true" aria-labelledby="auth-title" className="relative z-10 w-full max-w-md rounded-xl border border-[#20251f]/10 bg-[#f7f7f3] p-6 sm:p-8">
                    <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#efefe9] text-[#356b3e]"><ShoppingBasket size={20} strokeWidth={1.7} /></div>
                    <h2 id="auth-title" className="mt-5 text-xl font-medium">Log in to place an order</h2>
                    <p className="mt-2 text-sm leading-6 text-[#687166]">Sign in to add produce to your order.</p>
                    <div className="mt-6 flex gap-3">
                        <button onClick={() => setShowAuthModal(false)} className="min-h-11 flex-1 rounded-md border border-[#20251f]/15 px-4 text-sm font-medium text-[#30382f] hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356b3e]">Cancel</button>
                        <button onClick={() => { setShowAuthModal(false); navigate("/login"); }} className="min-h-11 flex-1 rounded-md bg-[#294f31] px-4 text-sm font-medium text-white hover:bg-[#203f27] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356b3e]">Log in</button>
                    </div>
                </section>
            </div>}

            {showMobileFilters && <div className="fixed inset-0 z-[90] md:hidden" role="presentation">
                <button className="absolute inset-0 bg-[#20251f]/50" aria-label="Close filters" onClick={() => setShowMobileFilters(false)} />
                <section role="dialog" aria-modal="true" aria-labelledby="filters-title" className="absolute inset-x-0 bottom-0 rounded-t-xl border border-[#20251f]/10 bg-[#f7f7f3] p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
                    <div className="mb-6 flex items-center justify-between"><h2 id="filters-title" className="text-lg font-medium">Filters and sort</h2><button aria-label="Close filters" onClick={() => setShowMobileFilters(false)} className="flex h-10 w-10 items-center justify-center rounded-md text-[#687166] hover:bg-[#efefe9] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#356b3e]"><X size={18} /></button></div>
                    {filterControls(true)}
                    <div className="mt-7 flex gap-3">
                        <button onClick={() => { setSelectedCategory("All"); setSortBy("default"); }} className="min-h-11 flex-1 rounded-md border border-[#20251f]/15 px-4 text-sm font-medium text-[#30382f] hover:bg-white">Reset</button>
                        <button onClick={() => setShowMobileFilters(false)} className="min-h-11 flex-1 rounded-md bg-[#294f31] px-4 text-sm font-medium text-white hover:bg-[#203f27]">Apply filters</button>
                    </div>
                </section>
            </div>}
            <Footer />
        </div>
    );
};

export default ProductCatalog;
