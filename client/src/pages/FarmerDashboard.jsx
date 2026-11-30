import { useCallback, useContext, useEffect, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import {
    Area, AreaChart, Bar, BarChart, CartesianGrid,
    ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import {
    BarChart3, ClipboardList, ImagePlus, LogOut,
    MapPin, Package, Plus, Sprout, Star, Trash2, X,
} from "lucide-react";
import Footer from "../components/Footer";
import api from "../api/axios";

const tabs = [
    { id: "inventory", label: "Inventory", icon: Package },
    { id: "orders", label: "Orders", icon: ClipboardList },
    { id: "reviews", label: "Reviews", icon: Star },
    { id: "analytics", label: "Analytics", icon: BarChart3 },
];

const statusClass = {
    Pending: "bg-[#f5efe2] text-[#805c26]",
    Accepted: "bg-[#edf2e8] text-[#356b3e]",
    Dispatched: "bg-[#edf2e8] text-[#356b3e]",
    Delivered: "bg-[#edf2e8] text-[#356b3e]",
    Rejected: "bg-[#f8eeeb] text-[#8b4e49]",
    Cancelled: "bg-[#efefe9] text-[#687166]",
};

const currency = (amount) => `₹${Number(amount || 0).toLocaleString()}`;

function FarmerDashboard() {
    const { user, logout, token } = useContext(AuthContext);
    const navigate = useNavigate();
    const isDemoFarmer = localStorage.getItem("isDemo") === "true" && localStorage.getItem("role") === "farmer";

    const [activeTab, setActiveTab] = useState("inventory");
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [deleteModal, setDeleteModal] = useState({ isOpen: false, productId: null });
    const [listings, setListings] = useState([]);
    const [orders, setOrders] = useState([]);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [showOrderModal, setShowOrderModal] = useState(false);
    const [isPageLoading, setIsPageLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formError, setFormError] = useState("");
    const [editingProduct, setEditingProduct] = useState(null);
    const [removeCurrentImage, setRemoveCurrentImage] = useState(false);
    const [productReviews, setProductReviews] = useState([]);
    const [farmerReviews, setFarmerReviews] = useState([]);
    const [demoModal, setDemoModal] = useState(false);
    const [demoMessage, setDemoMessage] = useState("");
    const [selectedImage, setSelectedImage] = useState(null);
    const [previewImage, setPreviewImage] = useState("");
    const [revenueData, setRevenueData] = useState([]);
    const [topCropsData, setTopCropsData] = useState([]);
    const [stats, setStats] = useState({ totalOrders: 0, pendingOrders: 0, dispatchedOrders: 0, weeklyRevenue: 0 });
    const [reviewTab, setReviewTab] = useState("products");
    const [reviewStats, setReviewStats] = useState({ productAverage: 0, farmerAverage: 0, totalReviews: 0 });

    const [name, setName] = useState("");
    const [category, setCategory] = useState("Vegetables");
    const [pricePerUnit, setPricePerUnit] = useState("");
    const [unit, setUnit] = useState("kg");
    const [availabilityQuantity, setAvailabilityQuantity] = useState("");
    const [harvestDate, setHarvestDate] = useState("");
    const [isOrganic, setIsOrganic] = useState(false);

    const uploadConfig = { headers: { Authorization: `Bearer ${token}`, "Content-Type": "multipart/form-data" } };

    const fetchDashboardData = useCallback(async () => {
        try {
            const [inventoryRes, statsRes, productReviewRes, farmerReviewRes] = await Promise.all([
                api.get("/api/products/my-inventory"),
                api.get("/api/orders/farmer-stats"),
                api.get("/api/reviews/my-products"),
                api.get("/api/farmer-reviews/my-profile"),
            ]);
            setListings(Array.isArray(inventoryRes.data) ? inventoryRes.data : []);
            setProductReviews(productReviewRes.data.reviews || []);
            setFarmerReviews(farmerReviewRes.data.reviews || []);

            const receivedOrders = Array.isArray(statsRes.data) ? statsRes.data : (statsRes.data?.orders || statsRes.data?.allOrders || []);
            const sortedOrders = [...receivedOrders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            const oneWeekAgo = new Date();
            oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
            const weeklyRevenue = sortedOrders.filter((order) => order.status === "Delivered" && new Date(order.createdAt) >= oneWeekAgo)
                .reduce((sum, order) => sum + Number(order.totalPrice || order.totalAmount || order.amount || 0), 0);
            setOrders(sortedOrders);
            setStats({
                totalOrders: sortedOrders.length,
                pendingOrders: sortedOrders.filter((order) => ["Pending", "pending"].includes(order.status)).length,
                dispatchedOrders: sortedOrders.filter((order) => ["Dispatched", "dispatched"].includes(order.status)).length,
                weeklyRevenue,
            });
            setReviewStats({
                productAverage: productReviewRes.data.averageRating || 0,
                farmerAverage: farmerReviewRes.data.averageRating || 0,
                totalReviews: (productReviewRes.data.reviewCount || 0) + (farmerReviewRes.data.reviewCount || 0),
            });

            const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
            const dailyRevenue = {};
            for (let offset = 6; offset >= 0; offset -= 1) {
                const day = new Date();
                day.setDate(day.getDate() - offset);
                dailyRevenue[dayNames[day.getDay()]] = 0;
            }
            sortedOrders.forEach((order) => {
                const orderStatus = order.status?.toLowerCase() || "";
                if (["delivered", "accepted", "dispatched"].includes(orderStatus)) {
                    const orderDate = new Date(order.createdAt || order.date);
                    const dayName = dayNames[orderDate.getDay()];
                    if (!Number.isNaN(orderDate.getTime()) && dailyRevenue[dayName] !== undefined) {
                        dailyRevenue[dayName] += Number(order.totalPrice || order.totalAmount || order.amount || 0);
                    }
                }
            });
            setRevenueData(Object.entries(dailyRevenue).map(([day, revenue]) => ({ day, revenue })));

            const cropSales = {};
            sortedOrders.forEach((order) => {
                if (["rejected", "cancelled"].includes(order.status?.toLowerCase())) return;
                const items = order.items || order.products || [];
                if (Array.isArray(items)) items.forEach((item) => {
                    const cropName = item.product?.name || item.name || item.productName || "Product";
                    cropSales[cropName] = (cropSales[cropName] || 0) + Number(item.quantity || item.qty || 0);
                });
                else if (order.productName) cropSales[order.productName] = (cropSales[order.productName] || 0) + Number(order.quantity || order.qty || 1);
            });
            setTopCropsData(Object.keys(cropSales).map((cropName) => ({ name: cropName, value: cropSales[cropName] }))
                .sort((a, b) => b.value - a.value).slice(0, 5));
        } catch (err) {
            console.error("Error fetching dashboard data:", err);
        } finally {
            setIsPageLoading(false);
        }
    }, []);

    useEffect(() => {
        // Fetch inventory, order, and review data and keep the dashboard current.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        fetchDashboardData();
        const interval = setInterval(fetchDashboardData, 10000);
        return () => clearInterval(interval);
    }, [fetchDashboardData]);

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        if (logout) logout();
        navigate("/login");
    };

    const showDemoModal = (message) => {
        setDemoMessage(message);
        setDemoModal(true);
    };

    const handleUpdateOrderStatus = async (orderId, newStatus) => {
        if (isDemoFarmer) {
            showDemoModal("Order management actions are disabled in the public demo.");
            return;
        }
        try {
            await api.put(`/api/orders/${orderId}`, { status: newStatus });
            await fetchDashboardData();
        } catch (err) {
            console.error("Failed to update order status:", err);
        }
    };

    const resetProductForm = () => {
        setEditingProduct(null);
        setName("");
        setCategory("Vegetables");
        setPricePerUnit("");
        setUnit("kg");
        setAvailabilityQuantity("");
        setHarvestDate("");
        setIsOrganic(false);
        setSelectedImage(null);
        setPreviewImage("");
        setRemoveCurrentImage(false);
        setFormError("");
    };

    const openNewProduct = () => {
        resetProductForm();
        setIsModalOpen(true);
    };

    const handleAddProduct = async (event) => {
        event.preventDefault();
        if (isDemoFarmer) {
            showDemoModal("Adding and editing products are disabled in the public demo.");
            return;
        }
        setIsSubmitting(true);
        setFormError("");
        const formData = new FormData();
        formData.append("name", name);
        formData.append("category", category);
        formData.append("pricePerUnit", Number(pricePerUnit));
        formData.append("unit", unit);
        formData.append("availabilityQuantity", Number(availabilityQuantity));
        formData.append("harvestDate", harvestDate || new Date());
        formData.append("isOrganic", isOrganic);
        if (selectedImage) formData.append("image", selectedImage);
        if (removeCurrentImage) formData.append("removeImage", "true");
        try {
            if (editingProduct) await api.put(`/api/products/${editingProduct._id}`, formData, uploadConfig);
            else await api.post("/api/products", formData, uploadConfig);
            await fetchDashboardData();
            setIsModalOpen(false);
            resetProductForm();
        } catch (err) {
            setFormError(err.response?.data?.message || "Failed to save product.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleEditClick = (product) => {
        setEditingProduct(product);
        setName(product.name);
        setCategory(product.category);
        setPricePerUnit(product.pricePerUnit);
        setUnit(product.unit);
        setAvailabilityQuantity(product.availabilityQuantity);
        setHarvestDate(product.harvestDate ? product.harvestDate.split("T")[0] : "");
        setIsOrganic(product.isOrganic);
        setPreviewImage(product.imageUrl || "");
        setRemoveCurrentImage(false);
        setSelectedImage(null);
        setFormError("");
        setIsModalOpen(true);
    };

    const handleDeleteProduct = async (productId) => {
        if (isDemoFarmer) {
            showDemoModal("Deleting products is disabled in the public demo.");
            return;
        }
        try {
            await api.delete(`/api/products/${productId}`);
            await fetchDashboardData();
        } catch (err) {
            console.error("Failed to delete product:", err);
        }
    };

    const renderStars = (value) => <div className="flex items-center gap-0.5" aria-label={`${value} out of 5 stars`}>
        {[1, 2, 3, 4, 5].map((star) => <Star key={star} size={14} className={star <= value ? "fill-[#b27a2a] text-[#b27a2a]" : "text-[#d6d8d1]"} />)}
    </div>;

    const closeProductModal = () => { setIsModalOpen(false); resetProductForm(); };
    const reviewList = reviewTab === "products" ? productReviews : farmerReviews;

    if (isPageLoading) return <div className="flex min-h-screen items-center justify-center gap-3 bg-[#f7f7f3] text-sm text-[#687166]" role="status"><Sprout className="h-5 w-5 text-[#356b3e]" aria-hidden="true" />Loading farm operations</div>;

    return (
        <div className="min-h-screen bg-[#f7f7f3] text-[#20251f]">
            <header className="sticky top-0 z-40 border-b border-[#20251f]/10 bg-[#f7f7f3]/95 backdrop-blur-sm">
                <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
                    <div className="flex min-w-0 items-center gap-3"><div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#edf2e8] text-[#356b3e]"><Sprout size={19} /></div><div className="min-w-0"><p className="truncate text-base font-semibold tracking-[-0.02em]">AgriMarket</p><p className="text-xs text-[#687166]">Farmer workspace</p></div></div>
                    <div className="flex items-center gap-3 sm:gap-5">
                        <div className="hidden items-center gap-2 text-sm sm:flex"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#edf2e8] text-sm font-medium text-[#356b3e]">{user?.name?.[0] || "F"}</span><div className="hidden md:block"><p className="max-w-36 truncate font-medium">{user?.name || "Farmer"}</p>{user?.farmDetails?.location && <p className="flex items-center gap-1 text-xs text-[#687166]"><MapPin size={12} />{user.farmDetails.location}</p>}</div></div>
                        <button type="button" onClick={handleLogout} className="inline-flex min-h-9 items-center gap-2 rounded-md px-2 text-sm text-[#687166] transition-colors hover:bg-[#efefe9] hover:text-[#20251f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356b3e]"><LogOut size={16} /><span className="hidden sm:inline">Log out</span></button>
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-[1440px] px-5 py-8 sm:px-8 sm:py-12 lg:px-12">
                <div className="mb-8 flex flex-wrap items-end justify-between gap-5"><div><p className="mb-2 text-sm font-medium text-[#356b3e]">Farm account</p><h1 className="text-3xl font-medium tracking-[-0.035em] sm:text-4xl">Farm operations</h1><p className="mt-3 max-w-xl text-sm leading-6 text-[#687166]">Manage product listings, incoming orders, and customer feedback.</p></div><div className="flex gap-2"><span className="rounded-md border border-[#20251f]/10 bg-white px-3 py-2 text-sm tabular-nums text-[#525b51]">{listings.length} listings</span><span className="rounded-md border border-[#20251f]/10 bg-white px-3 py-2 text-sm tabular-nums text-[#525b51]">{stats.totalOrders} orders</span></div></div>

                <section aria-label="Farm summary" className="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
                    {[
                        { label: "Total orders", value: stats.totalOrders },
                        { label: "Awaiting response", value: stats.pendingOrders },
                        { label: "Dispatched", value: stats.dispatchedOrders },
                        { label: "Revenue this week", value: currency(stats.weeklyRevenue) },
                    ].map((metric) => <div key={metric.label} className="rounded-lg border border-[#20251f]/10 bg-white p-4 sm:p-5"><p className="text-sm text-[#687166]">{metric.label}</p><p className="mt-2 text-2xl font-medium tabular-nums tracking-[-0.03em] text-[#294f31]">{metric.value}</p></div>)}
                </section>

                <nav aria-label="Farmer workspace sections" className="mb-5 flex gap-1 overflow-x-auto border-b border-[#20251f]/10">
                    {tabs.map(({ id: tabId, label, icon: Icon }) => <button key={tabId} type="button" onClick={() => setActiveTab(tabId)} aria-current={activeTab === tabId ? "page" : undefined} className={`inline-flex min-h-11 shrink-0 items-center gap-2 border-b-2 px-4 text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#356b3e] ${activeTab === tabId ? "border-[#356b3e] font-medium text-[#294f31]" : "border-transparent text-[#687166] hover:text-[#30382f]"}`}><Icon size={16} strokeWidth={1.7} />{label}{tabId === "orders" && stats.pendingOrders > 0 && <span className="rounded-sm bg-[#f5efe2] px-1.5 py-0.5 text-xs tabular-nums text-[#805c26]">{stats.pendingOrders}</span>}</button>)}
                </nav>

                {activeTab === "inventory" && <section className="overflow-hidden rounded-xl border border-[#20251f]/10 bg-white">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#20251f]/10 px-4 py-4 sm:px-6"><div><h2 className="text-lg font-medium">Product listings</h2><p className="mt-1 text-sm text-[#687166]">Update price, stock, and harvest details.</p></div><button type="button" onClick={openNewProduct} className="inline-flex min-h-10 items-center gap-2 rounded-md bg-[#294f31] px-4 text-sm font-medium text-white transition-colors hover:bg-[#203f27] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356b3e]"><Plus size={16} /> Add product</button></div>
                    {listings.length === 0 ? <div className="px-5 py-14 text-center"><Package className="mx-auto h-6 w-6 text-[#858c82]" /><h3 className="mt-4 text-base font-medium">No products listed yet</h3><p className="mt-2 text-sm text-[#687166]">Add a product to make it available in the marketplace.</p></div> : <div className="overflow-x-auto"><table className="w-full min-w-[640px] border-collapse text-left text-sm"><thead><tr className="bg-[#f7f7f3] text-xs font-medium text-[#687166]"><th scope="col" className="px-5 py-3">Product</th><th scope="col" className="px-5 py-3">Stock</th><th scope="col" className="px-5 py-3">Price</th><th scope="col" className="px-5 py-3">Harvest date</th><th scope="col" className="px-5 py-3 text-right">Actions</th></tr></thead><tbody className="divide-y divide-[#20251f]/10">{listings.map((item) => <tr key={item._id} className="transition-colors hover:bg-[#fafaf7]"><td className="px-5 py-4"><div className="flex items-center gap-3"><div className="h-11 w-11 shrink-0 overflow-hidden rounded-md bg-[#efefe9]">{item.imageUrl && <img src={item.imageUrl} alt="" className="h-full w-full object-cover" />}</div><div className="min-w-0"><p className="truncate font-medium">{item.name}</p><p className="mt-0.5 text-xs text-[#687166]">{item.category}{item.isOrganic ? " · Organic" : ""}</p></div></div></td><td className="px-5 py-4 tabular-nums text-[#525b51]">{item.availabilityQuantity} {item.unit}</td><td className="px-5 py-4 font-medium tabular-nums text-[#294f31]">{currency(item.pricePerUnit)} / {item.unit}</td><td className="px-5 py-4 text-[#525b51]">{item.harvestDate ? new Date(item.harvestDate).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—"}</td><td className="px-5 py-4"><div className="flex justify-end gap-2"><button type="button" onClick={() => handleEditClick(item)} className="min-h-9 rounded-md border border-[#20251f]/15 px-3 text-sm text-[#30382f] hover:bg-[#f7f7f3] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#356b3e]">Edit</button><button type="button" aria-label={`Delete ${item.name}`} onClick={() => setDeleteModal({ isOpen: true, productId: item._id })} className="flex h-9 w-9 items-center justify-center rounded-md text-[#687166] hover:bg-[#f8eeeb] hover:text-[#8b4e49] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#356b3e]"><Trash2 size={16} /></button></div></td></tr>)}</tbody></table></div>}
                </section>}

                {activeTab === "orders" && <section className="space-y-4">
                    <div><h2 className="text-lg font-medium">Customer orders</h2><p className="mt-1 text-sm text-[#687166]">Review orders and update their fulfillment status.</p></div>
                    {orders.length === 0 ? <div className="rounded-xl border border-dashed border-[#20251f]/20 bg-white px-5 py-14 text-center"><ClipboardList className="mx-auto h-6 w-6 text-[#858c82]" /><p className="mt-4 text-sm text-[#687166]">No customer orders yet.</p></div> : orders.map((order) => <article key={order._id} className="rounded-xl border border-[#20251f]/10 bg-white p-4 sm:p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><p className="text-xs text-[#687166]">Order #{String(order._id).slice(-6)} · {order.createdAt ? new Date(order.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : ""}</p><h3 className="mt-1 truncate text-base font-medium">{order.items?.map((item) => item.product?.name || item.name).filter(Boolean).join(", ") || "Order items"}</h3><p className="mt-1 text-sm text-[#687166]">{order.buyerName || order.buyer?.name || "Customer"}</p></div><span className={`inline-flex min-h-8 items-center rounded-md px-3 text-sm font-medium ${statusClass[order.status] || "bg-[#efefe9] text-[#687166]"}`}>{order.status}</span></div><div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[#20251f]/10 pt-4"><div className="flex items-center gap-5 text-sm"><span><span className="text-[#687166]">Total </span><span className="font-medium tabular-nums text-[#294f31]">{currency(order.totalAmount || order.totalPrice)}</span></span><span className="hidden text-[#687166] sm:inline">{order.items?.length || 0} line items</span></div><div className="flex flex-wrap items-center gap-2"><button type="button" onClick={() => { setSelectedOrder(order); setShowOrderModal(true); }} className="min-h-9 rounded-md border border-[#20251f]/15 px-3 text-sm text-[#30382f] hover:bg-[#f7f7f3]">Details</button>{order.status === "Pending" && <><button type="button" onClick={() => handleUpdateOrderStatus(order._id, "Accepted")} className="min-h-9 rounded-md bg-[#294f31] px-3 text-sm font-medium text-white hover:bg-[#203f27]">Accept</button><button type="button" onClick={() => handleUpdateOrderStatus(order._id, "Rejected")} className="min-h-9 rounded-md px-3 text-sm text-[#8b4e49] hover:bg-[#f8eeeb]">Decline</button></>}{order.status === "Accepted" && <button type="button" onClick={() => handleUpdateOrderStatus(order._id, "Dispatched")} className="min-h-9 rounded-md bg-[#294f31] px-3 text-sm font-medium text-white hover:bg-[#203f27]">Mark dispatched</button>}{order.status === "Dispatched" && <button type="button" onClick={() => handleUpdateOrderStatus(order._id, "Delivered")} className="min-h-9 rounded-md bg-[#294f31] px-3 text-sm font-medium text-white hover:bg-[#203f27]">Mark delivered</button>}</div></div></article>)}
                </section>}

                {activeTab === "reviews" && <section className="space-y-5">
                    <div><h2 className="text-lg font-medium">Customer reviews</h2><p className="mt-1 text-sm text-[#687166]">See feedback on your products and farmer profile.</p></div>
                    <div className="grid gap-3 sm:grid-cols-3">{[
                        { label: "Product rating", value: Number(reviewStats.productAverage || 0).toFixed(1), count: `${productReviews.length} reviews` },
                        { label: "Farmer rating", value: Number(reviewStats.farmerAverage || 0).toFixed(1), count: `${farmerReviews.length} reviews` },
                        { label: "All reviews", value: reviewStats.totalReviews, count: "Products and farm profile" },
                    ].map((metric) => <div key={metric.label} className="rounded-lg border border-[#20251f]/10 bg-white p-4"><p className="text-sm text-[#687166]">{metric.label}</p><p className="mt-2 flex items-center gap-2 text-2xl font-medium tabular-nums text-[#294f31]">{metric.value}{metric.label !== "All reviews" && <Star size={16} className="fill-[#b27a2a] text-[#b27a2a]" />}</p><p className="mt-1 text-xs text-[#858c82]">{metric.count}</p></div>)}</div>
                    <div className="overflow-hidden rounded-xl border border-[#20251f]/10 bg-white"><div className="flex gap-1 border-b border-[#20251f]/10 px-4 sm:px-5">{[["products", `Product reviews (${productReviews.length})`], ["farmers", `Farmer reviews (${farmerReviews.length})`]].map(([key, label]) => <button key={key} type="button" onClick={() => setReviewTab(key)} className={`min-h-12 border-b-2 px-3 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#356b3e] ${reviewTab === key ? "border-[#356b3e] font-medium text-[#294f31]" : "border-transparent text-[#687166] hover:text-[#30382f]"}`}>{label}</button>)}</div>
                        {reviewList.length === 0 ? <div className="px-5 py-14 text-center text-sm text-[#687166]">No {reviewTab === "products" ? "product" : "farmer"} reviews yet.</div> : <div className="space-y-3 p-4 sm:p-5">{reviewList.map((review) => <article key={review._id} className="rounded-lg border border-[#20251f]/10 bg-[#fafaf7] p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="text-sm font-medium">{review.product?.name || review.customer?.name || "Customer review"}</h3><p className="mt-1 text-xs text-[#687166]">{review.product?.name ? `Reviewed by ${review.customer?.name || "Customer"}` : "Farmer profile review"}</p></div><div className="text-right">{renderStars(review.rating)}<p className="mt-1 text-xs tabular-nums text-[#687166]">{review.rating} / 5</p></div></div>{review.comment && <p className="mt-4 text-sm leading-6 text-[#525b51]">{review.comment}</p>}<p className="mt-3 text-xs text-[#858c82]">{new Date(review.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</p></article>)}</div>}</div>
                </section>}

                {activeTab === "analytics" && <section className="space-y-5">
                    <div><h2 className="text-lg font-medium">Farm analytics</h2><p className="mt-1 text-sm text-[#687166]">Order activity and popular products from your farm.</p></div>
                    <div className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
                        <section className="rounded-xl border border-[#20251f]/10 bg-white p-4 sm:p-6"><div className="mb-5 flex flex-wrap items-end justify-between gap-3"><div><h3 className="text-base font-medium">Order value by day</h3><p className="mt-1 text-sm text-[#687166]">Last seven days</p></div><p className="text-sm text-[#687166]">Peak <span className="font-medium tabular-nums text-[#294f31]">{currency(Math.max(0, ...revenueData.map((item) => Number(item.revenue || 0))))}</span></p></div><div className="h-[280px] w-full text-xs">{revenueData.length === 0 ? <div className="flex h-full items-center justify-center text-sm text-[#687166]">No order data yet.</div> : <ResponsiveContainer width="100%" height="100%"><AreaChart data={revenueData} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}><CartesianGrid stroke="#e8e9e3" vertical={false} /><XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill: "#687166", fontSize: 12 }} /><YAxis tickLine={false} axisLine={false} tick={{ fill: "#687166", fontSize: 11 }} tickFormatter={(value) => `₹${value}`} /><Tooltip formatter={(value) => currency(value)} contentStyle={{ backgroundColor: "#fff", border: "1px solid #dfe1da", borderRadius: "8px", color: "#20251f", fontSize: "12px" }} /><Area type="monotone" dataKey="revenue" name="Order value" stroke="#356b3e" strokeWidth={2} fill="#668348" fillOpacity={0.10} /></AreaChart></ResponsiveContainer>}</div></section>
                        <section className="rounded-xl border border-[#20251f]/10 bg-white p-4 sm:p-6"><div className="mb-5"><h3 className="text-base font-medium">Popular products</h3><p className="mt-1 text-sm text-[#687166]">By units in current orders</p></div>{topCropsData.length === 0 ? <div className="flex min-h-[220px] items-center justify-center text-sm text-[#687166]">No product data yet.</div> : <div className="h-[280px] w-full text-xs"><ResponsiveContainer width="100%" height="100%"><BarChart data={topCropsData} layout="vertical" margin={{ top: 4, right: 24, left: 12, bottom: 4 }}><CartesianGrid stroke="#e8e9e3" horizontal={false} /><XAxis type="number" tickLine={false} axisLine={false} tick={{ fill: "#687166", fontSize: 11 }} /><YAxis dataKey="name" type="category" width={90} tickLine={false} axisLine={false} tick={{ fill: "#525b51", fontSize: 11 }} /><Tooltip contentStyle={{ backgroundColor: "#fff", border: "1px solid #dfe1da", borderRadius: "8px", color: "#20251f", fontSize: "12px" }} /><Bar dataKey="value" name="Units" fill="#668348" radius={[0, 4, 4, 0]} /></BarChart></ResponsiveContainer></div>}</section>
                    </div>
                </section>}
            </main>

            {isModalOpen && <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#20251f]/50 p-4"><button type="button" aria-label="Close product form" onClick={closeProductModal} className="absolute inset-0" /><section role="dialog" aria-modal="true" aria-labelledby="product-form-title" className="relative z-10 flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-xl border border-[#20251f]/10 bg-[#f7f7f3]"><header className="flex items-center justify-between border-b border-[#20251f]/10 px-5 py-4"><div><h2 id="product-form-title" className="text-lg font-medium">{editingProduct ? "Edit product" : "Add a product"}</h2><p className="mt-1 text-sm text-[#687166]">Enter the listing details for your produce.</p></div><button type="button" aria-label="Close product form" onClick={closeProductModal} className="flex h-9 w-9 items-center justify-center rounded-md text-[#687166] hover:bg-[#efefe9]"><X size={18} /></button></header>
                <form onSubmit={handleAddProduct} className="space-y-4 overflow-y-auto p-5 text-sm">
                    {formError && <p role="alert" className="rounded-md bg-[#f8eeeb] px-3 py-2 text-sm text-[#8b4e49]">{formError}</p>}
                    <label className="block font-medium text-[#30382f]" htmlFor="product-name">Product name<input id="product-name" type="text" required value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Ooty carrots" className="mt-1.5 min-h-11 w-full rounded-md border border-[#20251f]/15 bg-white px-3 text-sm font-normal text-[#20251f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356b3e]" /></label>
                    <div className="grid gap-4 sm:grid-cols-2"><label className="block font-medium text-[#30382f]" htmlFor="product-category">Category<select id="product-category" value={category} onChange={(event) => setCategory(event.target.value)} className="mt-1.5 min-h-11 w-full rounded-md border border-[#20251f]/15 bg-white px-3 text-sm font-normal"><option>Vegetables</option><option>Fruits</option><option>Grains</option><option>Dairy</option></select></label><label className="block font-medium text-[#30382f]" htmlFor="product-unit">Unit<select id="product-unit" value={unit} onChange={(event) => setUnit(event.target.value)} className="mt-1.5 min-h-11 w-full rounded-md border border-[#20251f]/15 bg-white px-3 text-sm font-normal"><option value="kg">kg</option><option value="liter">Liter</option><option value="bunch">Bunch</option><option value="unit">Piece</option></select></label></div>
                    <div className="grid gap-4 sm:grid-cols-2"><label className="block font-medium text-[#30382f]" htmlFor="product-stock">Available quantity<input id="product-stock" type="number" required min="0" value={availabilityQuantity} onChange={(event) => setAvailabilityQuantity(event.target.value)} className="mt-1.5 min-h-11 w-full rounded-md border border-[#20251f]/15 bg-white px-3 text-sm font-normal" /></label><label className="block font-medium text-[#30382f]" htmlFor="product-price">Price per unit (₹)<input id="product-price" type="number" required min="0" value={pricePerUnit} onChange={(event) => setPricePerUnit(event.target.value)} className="mt-1.5 min-h-11 w-full rounded-md border border-[#20251f]/15 bg-white px-3 text-sm font-normal" /></label></div>
                    <label className="block font-medium text-[#30382f]" htmlFor="product-harvest">Harvest date<input id="product-harvest" type="date" value={harvestDate} onChange={(event) => setHarvestDate(event.target.value)} className="mt-1.5 min-h-11 w-full rounded-md border border-[#20251f]/15 bg-white px-3 text-sm font-normal" /></label>
                    <div><label className="block font-medium text-[#30382f]" htmlFor="product-image">Product image</label><label className="mt-1.5 flex min-h-11 cursor-pointer items-center gap-2 rounded-md border border-[#20251f]/15 bg-white px-3 text-sm text-[#525b51] hover:bg-[#fafaf7]"><ImagePlus size={16} />{selectedImage?.name || "Choose an image"}<input id="product-image" type="file" accept="image/*" className="sr-only" onChange={(event) => { const file = event.target.files?.[0]; if (!file) return; setSelectedImage(file); setPreviewImage(URL.createObjectURL(file)); setRemoveCurrentImage(false); }} /></label>{previewImage && <div className="relative mt-3 h-36 overflow-hidden rounded-lg bg-[#efefe9]"><img src={previewImage} alt="Product preview" className="h-full w-full object-cover" /><button type="button" onClick={() => { setPreviewImage(""); setSelectedImage(null); setRemoveCurrentImage(true); }} className="absolute right-2 top-2 rounded-md bg-white px-3 py-1.5 text-xs font-medium text-[#8b4e49] shadow-sm">Remove image</button></div>}</div>
                    <label className="flex min-h-11 items-center gap-2 rounded-md border border-[#20251f]/10 bg-white px-3 text-sm text-[#30382f]"><input type="checkbox" checked={isOrganic} onChange={(event) => setIsOrganic(event.target.checked)} className="h-4 w-4 accent-[#356b3e]" />Organic</label>
                    <div className="flex justify-end gap-3 border-t border-[#20251f]/10 pt-4"><button type="button" onClick={closeProductModal} className="min-h-10 rounded-md px-4 text-sm text-[#687166] hover:bg-[#efefe9]">Cancel</button><button type="submit" disabled={isSubmitting} className="min-h-10 rounded-md bg-[#294f31] px-4 text-sm font-medium text-white hover:bg-[#203f27] disabled:cursor-wait disabled:opacity-60">{isSubmitting ? "Saving" : editingProduct ? "Save changes" : "Publish listing"}</button></div>
                </form>
            </section></div>}

            {deleteModal.isOpen && <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#20251f]/50 p-4"><button aria-label="Close delete prompt" className="absolute inset-0" onClick={() => setDeleteModal({ isOpen: false, productId: null })} /><section role="dialog" aria-modal="true" aria-labelledby="delete-title" className="relative z-10 w-full max-w-sm rounded-xl border border-[#20251f]/10 bg-[#f7f7f3] p-6"><h2 id="delete-title" className="text-lg font-medium">Delete this listing?</h2><p className="mt-2 text-sm leading-6 text-[#687166]">This product will be removed from the marketplace.</p><div className="mt-6 flex gap-3"><button onClick={() => setDeleteModal({ isOpen: false, productId: null })} className="min-h-11 flex-1 rounded-md border border-[#20251f]/15 text-sm">Keep listing</button><button onClick={async () => { const productId = deleteModal.productId; setDeleteModal({ isOpen: false, productId: null }); await handleDeleteProduct(productId); }} className="min-h-11 flex-1 rounded-md bg-[#8b4e49] text-sm font-medium text-white">Delete listing</button></div></section></div>}

            {showOrderModal && selectedOrder && <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#20251f]/50 p-4"><button aria-label="Close order details" className="absolute inset-0" onClick={() => setShowOrderModal(false)} /><section role="dialog" aria-modal="true" aria-labelledby="order-details-title" className="relative z-10 max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl border border-[#20251f]/10 bg-[#f7f7f3]"><header className="flex items-center justify-between border-b border-[#20251f]/10 px-5 py-4"><div><p className="text-xs text-[#687166]">Order #{String(selectedOrder._id).slice(-6)}</p><h2 id="order-details-title" className="mt-1 text-lg font-medium">Order details</h2></div><button aria-label="Close order details" onClick={() => setShowOrderModal(false)} className="flex h-9 w-9 items-center justify-center rounded-md text-[#687166] hover:bg-[#efefe9]"><X size={18} /></button></header><div className="space-y-5 p-5 text-sm"><dl className="grid gap-3 rounded-lg bg-white p-4 sm:grid-cols-2"><div><dt className="text-xs text-[#687166]">Customer</dt><dd className="mt-1 font-medium">{selectedOrder.buyerName || selectedOrder.buyer?.name || "Customer"}</dd></div><div><dt className="text-xs text-[#687166]">Status</dt><dd className="mt-1"><span className={`rounded-md px-2 py-1 text-xs font-medium ${statusClass[selectedOrder.status] || "bg-[#efefe9] text-[#687166]"}`}>{selectedOrder.status}</span></dd></div><div><dt className="text-xs text-[#687166]">Delivery address</dt><dd className="mt-1 leading-5">{selectedOrder.shippingAddress?.addressLine1 || "Not provided"}{selectedOrder.shippingAddress?.city ? `, ${selectedOrder.shippingAddress.city}` : ""}</dd></div><div><dt className="text-xs text-[#687166]">Delivery time</dt><dd className="mt-1">{selectedOrder.deliverySlot || "Not selected"}</dd></div><div><dt className="text-xs text-[#687166]">Order date</dt><dd className="mt-1">{selectedOrder.createdAt ? new Date(selectedOrder.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—"}</dd></div><div><dt className="text-xs text-[#687166]">Total</dt><dd className="mt-1 font-medium tabular-nums text-[#294f31]">{currency(selectedOrder.totalAmount || selectedOrder.totalPrice)}</dd></div></dl><div><h3 className="mb-2 font-medium">Items</h3><ul className="divide-y divide-[#20251f]/10 rounded-lg border border-[#20251f]/10 bg-white px-4">{selectedOrder.items?.map((item, index) => <li key={item._id || index} className="flex justify-between gap-3 py-3"><span>{item.product?.name || "Product"}</span><span className="shrink-0 tabular-nums text-[#525b51]">{item.quantity} {item.product?.unit || "kg"}</span></li>)}</ul></div><div className="flex flex-wrap gap-2">{selectedOrder.status === "Pending" && <><button onClick={() => { handleUpdateOrderStatus(selectedOrder._id, "Accepted"); setShowOrderModal(false); }} className="min-h-10 flex-1 rounded-md bg-[#294f31] px-3 text-sm font-medium text-white">Accept order</button><button onClick={() => { handleUpdateOrderStatus(selectedOrder._id, "Rejected"); setShowOrderModal(false); }} className="min-h-10 flex-1 rounded-md bg-[#8b4e49] px-3 text-sm font-medium text-white">Decline order</button></>}{selectedOrder.status === "Accepted" && <button onClick={() => { handleUpdateOrderStatus(selectedOrder._id, "Dispatched"); setShowOrderModal(false); }} className="min-h-10 w-full rounded-md bg-[#294f31] px-3 text-sm font-medium text-white">Mark dispatched</button>}{selectedOrder.status === "Dispatched" && <button onClick={() => { handleUpdateOrderStatus(selectedOrder._id, "Delivered"); setShowOrderModal(false); }} className="min-h-10 w-full rounded-md bg-[#294f31] px-3 text-sm font-medium text-white">Mark delivered</button>}</div></div></section></div>}

            {demoModal && <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#20251f]/50 p-4"><button aria-label="Close demo notice" className="absolute inset-0" onClick={() => setDemoModal(false)} /><section role="dialog" aria-modal="true" aria-labelledby="demo-title" className="relative z-10 w-full max-w-sm rounded-xl border border-[#20251f]/10 bg-[#f7f7f3] p-6"><div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#edf2e8] text-[#356b3e]"><Sprout size={19} /></div><h2 id="demo-title" className="mt-4 text-lg font-medium">Demo farmer account</h2><p className="mt-2 text-sm leading-6 text-[#687166]">{demoMessage}</p><p className="mt-2 text-xs leading-5 text-[#858c82]">This account can browse the workspace, but product and order changes are disabled.</p><button onClick={() => setDemoModal(false)} className="mt-5 min-h-11 w-full rounded-md bg-[#294f31] text-sm font-medium text-white hover:bg-[#203f27]">Got it</button></section></div>}
            <Footer />
        </div>
    );
}

export default FarmerDashboard;
