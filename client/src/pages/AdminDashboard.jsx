import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Activity, ArrowRight, BarChart3, Check, CheckCircle2,
    Eye, Layers, LayoutDashboard, LogOut, MapPin, ShieldCheck,
    ShoppingBag, Sprout, UserCheck, Users, Users2, X,
} from "lucide-react";
import {
    Area, AreaChart, Bar, BarChart, CartesianGrid, Cell,
    Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import api from "../api/axios";
import Footer from "../components/Footer";

const navigation = [
    { id: "dashboard", label: "Overview", icon: LayoutDashboard },
    { id: "approvals", label: "Farmer approvals", icon: UserCheck },
    { id: "management", label: "Farmers", icon: Users },
    { id: "orders", label: "Orders", icon: ShoppingBag },
    { id: "products", label: "Products", icon: Layers },
    { id: "users", label: "Users", icon: Users2 },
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

const formatCurrency = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;

const AdminDashboard = () => {
    const navigate = useNavigate();
    const isDemo = localStorage.getItem("isDemo") === "true";
    const [activeTab, setActiveTab] = useState("dashboard");
    const [actionLoadingId, setActionLoadingId] = useState(null);
    const [message, setMessage] = useState({ type: "", text: "" });
    const [metrics, setMetrics] = useState({ totalFarmers: 0, totalCustomers: 0, totalProducts: 0, totalOrders: 0, pendingFarmers: 0 });
    const [pendingFarmers, setPendingFarmers] = useState([]);
    const [allFarmers, setAllFarmers] = useState([]);
    const [orders, setOrders] = useState([]);
    const [orderFilter, setOrderFilter] = useState("All");
    const [products, setProducts] = useState([]);
    const [productLoadingId, setProductLoadingId] = useState(null);
    const [users, setUsers] = useState([]);
    const [userLoadingId, setUserLoadingId] = useState(null);
    const [analytics, setAnalytics] = useState(null);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [authChecking, setAuthChecking] = useState(true);
    const [demoModal, setDemoModal] = useState(false);
    const [demoMessage, setDemoMessage] = useState("");
    const [deleteModal, setDeleteModal] = useState(false);
    const [productToDelete, setProductToDelete] = useState(null);

    useEffect(() => {
        const token = localStorage.getItem("token");
        const userRole = localStorage.getItem("role");
        if (!token || userRole !== "admin") {
            // Reflect the local auth guard while redirecting unauthorized sessions.
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setMessage({ type: "error", text: "Your session does not have administrator access." });
            const timeout = setTimeout(() => navigate("/login"), 1800);
            return () => clearTimeout(timeout);
        }
        setAuthChecking(false);
    }, [navigate]);

    const showFeedback = (type, text) => {
        setMessage({ type, text });
        setTimeout(() => setMessage({ type: "", text: "" }), 4000);
    };

    const fetchDashboardState = useCallback(async () => {
        try {
            const [metricsRes, pendingRes, allFarmersRes, ordersRes, productsRes, usersRes, analyticsRes] = await Promise.all([
                api.get("/api/admin/dashboard"),
                api.get("/api/admin/farmers/pending"),
                api.get("/api/admin/farmers"),
                api.get("/api/admin/orders"),
                api.get("/api/admin/products"),
                api.get("/api/admin/users"),
                api.get("/api/admin/analytics"),
            ]);
            setMetrics(metricsRes.data);
            setPendingFarmers(pendingRes.data || []);
            setAllFarmers(allFarmersRes.data || []);
            setOrders(ordersRes.data || []);
            setProducts(productsRes.data || []);
            setUsers(usersRes.data || []);
            setAnalytics(analyticsRes.data || null);
        } catch (error) {
            console.error("Error loading administrator data:", error);
            showFeedback("error", "Could not load all dashboard data. Please try again.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (!authChecking) {
            // Fetch the protected dashboard data after the local role check.
            // eslint-disable-next-line react-hooks/set-state-in-effect
            fetchDashboardState();
        }
    }, [authChecking, fetchDashboardState]);

    const showDemoModal = (text) => {
        setDemoMessage(text);
        setDemoModal(true);
    };

    const executeFarmerAction = async (id, actionType) => {
        if (isDemo) return showDemoModal("Farmer approvals and account status changes are disabled in the public demo.");
        setActionLoadingId(id);
        try {
            await api.put(`/api/admin/farmers/${id}/${actionType}`, {});
            showFeedback("success", actionType === "approve" ? "Farmer approved." : actionType === "reject" ? "Application declined." : `Farmer ${actionType}d.`);
            await fetchDashboardState();
        } catch (error) {
            console.error("Unable to update farmer:", error);
            showFeedback("error", "Could not update this farmer.");
        } finally {
            setActionLoadingId(null);
        }
    };

    const deleteProduct = (productId) => {
        if (isDemo) return showDemoModal("Product deletion is disabled in the public demo.");
        setProductToDelete(productId);
        setDeleteModal(true);
    };

    const confirmDeleteProduct = async () => {
        if (!productToDelete) return;
        setProductLoadingId(productToDelete);
        try {
            await api.delete(`/api/admin/products/${productToDelete}`);
            showFeedback("success", "Product deleted.");
            await fetchDashboardState();
        } catch (error) {
            console.error("Unable to delete product:", error);
            showFeedback("error", "Could not delete this product.");
        } finally {
            setProductLoadingId(null);
            setDeleteModal(false);
            setProductToDelete(null);
        }
    };

    const toggleUserStatus = async (userId) => {
        if (isDemo) return showDemoModal("User activation and suspension are disabled in the public demo.");
        setUserLoadingId(userId);
        try {
            await api.put(`/api/admin/users/${userId}/toggle-status`, {});
            showFeedback("success", "User status updated.");
            await fetchDashboardState();
        } catch (error) {
            console.error("Unable to update user:", error);
            showFeedback("error", "Could not update this user.");
        } finally {
            setUserLoadingId(null);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        navigate("/login");
    };

    const insightMetrics = {
        verified: allFarmers.filter((farmer) => farmer.farmDetails?.isVerified).length,
        pending: allFarmers.filter((farmer) => !farmer.farmDetails?.isVerified && farmer.status !== "suspended").length,
        active: allFarmers.filter((farmer) => farmer.status === "active" || !farmer.status).length,
        suspended: allFarmers.filter((farmer) => farmer.status === "suspended").length,
    };
    const filteredOrders = orderFilter === "All" ? orders : orders.filter((order) => order.status === orderFilter);
    const today = new Date().toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
    const orderStatusColors = { Pending: "#b27a2a", Accepted: "#668348", Dispatched: "#668348", Delivered: "#356b3e", Rejected: "#9b4140", Cancelled: "#858c82" };

    if (authChecking || loading) return <div className="flex min-h-screen items-center justify-center gap-3 bg-[#f7f7f3] text-sm text-[#687166]" role="status"><Sprout className="h-5 w-5 text-[#356b3e]" aria-hidden="true" />{authChecking ? "Checking administrator access" : "Loading marketplace data"}</div>;

    const metricCards = [
        { label: "Farmers", value: metrics.totalFarmers },
        { label: "Customers", value: metrics.totalCustomers },
        { label: "Products", value: metrics.totalProducts },
        { label: "Orders", value: metrics.totalOrders },
        { label: "Pending approvals", value: metrics.pendingFarmers },
    ];

    const pageTitle = navigation.find((item) => item.id === activeTab)?.label || "Overview";

    return (
        <div className="min-h-screen bg-[#f7f7f3] text-[#20251f]">
            <header className="sticky top-0 z-40 border-b border-[#20251f]/10 bg-[#f7f7f3]/95 backdrop-blur-sm">
                <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
                    <div className="flex min-w-0 items-center gap-3"><div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#edf2e8] text-[#356b3e]"><Sprout size={19} /></div><div className="min-w-0"><p className="truncate text-base font-semibold tracking-[-0.02em]">AgriMarket</p><p className="text-xs text-[#687166]">Administrator workspace</p></div></div>
                    <div className="flex items-center gap-3 sm:gap-5"><span className="hidden items-center gap-2 text-sm text-[#687166] sm:inline-flex"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#edf2e8] text-[#356b3e]"><ShieldCheck size={16} /></span>Administrator</span><button type="button" onClick={handleLogout} className="inline-flex min-h-9 items-center gap-2 rounded-md px-2 text-sm text-[#687166] transition-colors hover:bg-[#efefe9] hover:text-[#20251f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356b3e]"><LogOut size={16} /><span className="hidden sm:inline">Log out</span></button></div>
                </div>
            </header>

            {message.text && <div role="status" className={`fixed right-4 top-20 z-[70] flex max-w-sm items-start gap-2 rounded-lg border px-4 py-3 text-sm shadow-lg ${message.type === "error" ? "border-[#9b4140]/20 bg-[#f8eeeb] text-[#8b4e49]" : "border-[#356b3e]/20 bg-[#edf2e8] text-[#356b3e]"}`}><Activity size={16} className="mt-0.5 shrink-0" /><span>{message.text}</span></div>}

            <div className="mx-auto flex max-w-[1600px] flex-col gap-6 px-5 py-7 sm:px-8 sm:py-10 lg:px-12">
                <header className="flex flex-wrap items-end justify-between gap-5"><div><p className="mb-2 text-sm font-medium text-[#356b3e]">Platform administration</p><h1 className="text-3xl font-medium tracking-[-0.035em] sm:text-4xl">{activeTab === "dashboard" ? "Marketplace overview" : pageTitle}</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-[#687166]">Monitor marketplace activity, review farmer applications, and manage accounts.</p></div><div className="flex items-center gap-2 text-sm text-[#687166]"><Activity size={15} />{today}</div></header>

                {isDemo && <aside className="flex flex-wrap items-start gap-3 rounded-lg border border-[#b27a2a]/20 bg-[#f5efe2] p-4 text-sm"><ShieldCheck size={18} className="mt-0.5 shrink-0 text-[#805c26]" /><div><p className="font-medium text-[#67491d]">Public demo account</p><p className="mt-1 text-[#805c26]">Changes to farmers, products, and users are disabled in the demo.</p></div></aside>}

                <nav aria-label="Administrator sections" className="flex gap-1 overflow-x-auto border-b border-[#20251f]/10">
                    {navigation.map(({ id, label, icon: Icon }) => <button key={id} type="button" onClick={() => { setActiveTab(id); setSelectedOrder(null); }} aria-current={activeTab === id ? "page" : undefined} className={`inline-flex min-h-11 shrink-0 items-center gap-2 border-b-2 px-3 text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#356b3e] ${activeTab === id ? "border-[#356b3e] font-medium text-[#294f31]" : "border-transparent text-[#687166] hover:text-[#30382f]"}`}><Icon size={16} strokeWidth={1.7} />{label}{id === "approvals" && pendingFarmers.length > 0 && <span className="rounded-sm bg-[#f5efe2] px-1.5 py-0.5 text-xs tabular-nums text-[#805c26]">{pendingFarmers.length}</span>}</button>)}
                </nav>

                {activeTab === "dashboard" && <div className="space-y-6">
                    <section aria-label="Marketplace totals" className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">{metricCards.map((card) => <div key={card.label} className="rounded-lg border border-[#20251f]/10 bg-white p-4 sm:p-5"><p className="text-sm text-[#687166]">{card.label}</p><p className="mt-2 text-2xl font-medium tabular-nums tracking-[-0.03em] text-[#294f31]">{Number(card.value || 0).toLocaleString("en-IN")}</p></div>)}</section>
                    <section className="rounded-xl border border-[#20251f]/10 bg-white p-5 sm:p-6"><div className="mb-5"><p className="mb-2 text-sm font-medium text-[#356b3e]">Work queues</p><h2 className="text-xl font-medium">Administration tasks</h2></div><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{navigation.slice(1).map(({ id, label, icon: Icon }) => <button key={id} type="button" onClick={() => setActiveTab(id)} className="flex min-h-14 items-center justify-between gap-3 rounded-lg border border-[#20251f]/10 bg-[#fafaf7] px-4 text-left transition-colors hover:border-[#356b3e]/30 hover:bg-[#f7f7f3] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356b3e]"><span className="flex items-center gap-3"><Icon size={17} className="text-[#356b3e]" /> <span className="text-sm font-medium text-[#30382f]">{label}</span></span><span className="flex items-center gap-3 text-sm tabular-nums text-[#687166]">{id === "approvals" ? pendingFarmers.length : id === "management" ? allFarmers.length : id === "orders" ? orders.length : id === "products" ? products.length : id === "users" ? users.length : ""}<ArrowRight size={15} /></span></button>)}</div></section>
                </div>}

                {activeTab === "analytics" && <div className="space-y-5">
                    <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">{[
                        ["Total sales", analytics?.totalSales], ["Today", analytics?.todaySales], ["This week", analytics?.weekSales], ["This month", analytics?.monthSales],
                    ].map(([label, value]) => <div key={label} className="rounded-lg border border-[#20251f]/10 bg-white p-4"><p className="text-sm text-[#687166]">{label}</p><p className="mt-2 text-xl font-medium tabular-nums text-[#294f31]">{formatCurrency(value)}</p></div>)}</section>
                    <div className="grid gap-5 xl:grid-cols-[1.4fr_0.8fr]">
                        <section className="rounded-xl border border-[#20251f]/10 bg-white p-4 sm:p-6"><div className="mb-5"><h2 className="text-base font-medium">Sales trend</h2><p className="mt-1 text-sm text-[#687166]">Daily marketplace sales</p></div><div className="h-[280px] w-full text-xs">{(analytics?.salesTrend || []).length === 0 ? <p className="flex h-full items-center justify-center text-sm text-[#687166]">No sales trend data available.</p> : <ResponsiveContainer width="100%" height="100%"><AreaChart data={analytics.salesTrend} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}><CartesianGrid stroke="#e8e9e3" vertical={false} /><XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill: "#687166", fontSize: 11 }} /><YAxis tickLine={false} axisLine={false} tick={{ fill: "#687166", fontSize: 11 }} tickFormatter={(value) => `₹${value}`} /><Tooltip formatter={(value) => formatCurrency(value)} contentStyle={{ backgroundColor: "#fff", border: "1px solid #dfe1da", borderRadius: "8px", color: "#20251f", fontSize: "12px" }} /><Area dataKey="sales" name="Sales" type="monotone" stroke="#356b3e" strokeWidth={2} fill="#668348" fillOpacity={0.10} /></AreaChart></ResponsiveContainer>}</div></section>
                        <section className="rounded-xl border border-[#20251f]/10 bg-white p-4 sm:p-6"><div className="mb-4"><h2 className="text-base font-medium">Order status</h2><p className="mt-1 text-sm text-[#687166]">Orders by current status</p></div>{(analytics?.orderStatusData || []).length === 0 ? <div className="flex min-h-[220px] items-center justify-center text-sm text-[#687166]">No order status data available.</div> : <><div className="h-[200px]"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={analytics.orderStatusData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={54} outerRadius={76} paddingAngle={2}>{analytics.orderStatusData.map((entry, index) => <Cell key={`${entry.name}-${index}`} fill={orderStatusColors[entry.name] || "#858c82"} />)}</Pie><Tooltip contentStyle={{ backgroundColor: "#fff", border: "1px solid #dfe1da", borderRadius: "8px", color: "#20251f", fontSize: "12px" }} /></PieChart></ResponsiveContainer></div><ul className="mt-3 grid grid-cols-2 gap-2">{analytics.orderStatusData.map((entry) => <li key={entry.name} className="flex items-center justify-between gap-2 rounded-md bg-[#fafaf7] px-3 py-2 text-xs"><span className="flex items-center gap-2 text-[#525b51]"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: orderStatusColors[entry.name] || "#858c82" }} />{entry.name}</span><span className="font-medium tabular-nums">{entry.value}</span></li>)}</ul></>}</section>
                    </div>
                    <div className="grid gap-5 xl:grid-cols-2">{[
                        { title: "Farmers by delivered orders", data: analytics?.topFarmers || [], key: "orders", label: "Orders" },
                        { title: "Products by units sold", data: analytics?.topProducts || [], key: "quantity", label: "Units" },
                    ].map((chart) => <section key={chart.title} className="rounded-xl border border-[#20251f]/10 bg-white p-4 sm:p-6"><h2 className="text-base font-medium">{chart.title}</h2><div className="mt-4 h-[250px]">{chart.data.length === 0 ? <p className="flex h-full items-center justify-center text-sm text-[#687166]">No data available.</p> : <ResponsiveContainer width="100%" height="100%"><BarChart layout="vertical" data={chart.data} margin={{ top: 4, right: 20, left: 8, bottom: 4 }}><CartesianGrid stroke="#e8e9e3" horizontal={false} /><XAxis type="number" tickLine={false} axisLine={false} tick={{ fill: "#687166", fontSize: 11 }} /><YAxis dataKey="name" type="category" width={90} tickLine={false} axisLine={false} tick={{ fill: "#525b51", fontSize: 11 }} /><Tooltip formatter={(value) => [Number(value).toLocaleString("en-IN"), chart.label]} contentStyle={{ backgroundColor: "#fff", border: "1px solid #dfe1da", borderRadius: "8px", color: "#20251f", fontSize: "12px" }} /><Bar dataKey={chart.key} name={chart.label} fill="#668348" radius={[0, 4, 4, 0]} /></BarChart></ResponsiveContainer>}</div></section>)}</div>
                    <section className="rounded-xl border border-[#20251f]/10 bg-white p-5 sm:p-6"><div className="mb-4"><h2 className="text-base font-medium">Marketplace counts</h2><p className="mt-1 text-sm text-[#687166]">Current account and listing totals</p></div><div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">{[["Verified farmers", insightMetrics.verified], ["Pending farmers", metrics.pendingFarmers], ["Active farmers", insightMetrics.active], ["Suspended farmers", insightMetrics.suspended], ["Products", metrics.totalProducts]].map(([label, value]) => <div key={label} className="rounded-lg bg-[#fafaf7] p-4"><p className="text-xs text-[#687166]">{label}</p><p className="mt-2 text-xl font-medium tabular-nums text-[#294f31]">{Number(value || 0).toLocaleString("en-IN")}</p></div>)}</div></section>
                </div>}

                {activeTab === "approvals" && <section className="space-y-5"><div className="flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-lg font-medium">Farmer applications</h2><p className="mt-1 text-sm text-[#687166]">Review farm details before approving marketplace access.</p></div><span className="rounded-md bg-[#f5efe2] px-3 py-2 text-sm tabular-nums text-[#805c26]">{pendingFarmers.length} pending</span></div>{pendingFarmers.length === 0 ? <div className="rounded-xl border border-dashed border-[#20251f]/20 bg-white px-5 py-14 text-center"><CheckCircle2 size={24} className="mx-auto text-[#668348]" /><p className="mt-4 text-sm text-[#687166]">No farmer applications need review.</p></div> : <div className="grid gap-4 xl:grid-cols-2">{pendingFarmers.map((farmer) => <article key={farmer._id} className="rounded-xl border border-[#20251f]/10 bg-white p-5 sm:p-6"><div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="text-lg font-medium">{farmer.fullName}</h3><p className="mt-1 text-sm text-[#356b3e]">{farmer.farmDetails?.farmName || "Farm name not provided"}</p></div><span className="rounded-sm bg-[#f5efe2] px-2 py-1 text-xs text-[#805c26]">Pending</span></div><dl className="mt-5 grid gap-3 border-t border-[#20251f]/10 pt-4 sm:grid-cols-2"><div><dt className="text-xs text-[#687166]">Email</dt><dd className="mt-1 break-all text-sm text-[#30382f]">{farmer.email}</dd></div><div><dt className="text-xs text-[#687166]">Location</dt><dd className="mt-1 flex items-center gap-1.5 text-sm text-[#30382f]"><MapPin size={14} className="text-[#687166]" />{farmer.farmDetails?.location || "Not provided"}</dd></div><div className="sm:col-span-2"><dt className="text-xs text-[#687166]">Produce</dt><dd className="mt-1 text-sm text-[#30382f]">{farmer.farmDetails?.produceType || "Not provided"}</dd></div></dl><div className="mt-5 flex gap-3 border-t border-[#20251f]/10 pt-4"><button type="button" disabled={actionLoadingId === farmer._id} onClick={() => executeFarmerAction(farmer._id, "reject")} className="min-h-10 flex-1 rounded-md border border-[#20251f]/15 px-4 text-sm text-[#8b4e49] hover:bg-[#f8eeeb] disabled:opacity-50">Decline</button><button type="button" disabled={actionLoadingId === farmer._id} onClick={() => executeFarmerAction(farmer._id, "approve")} className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-md bg-[#294f31] px-4 text-sm font-medium text-white hover:bg-[#203f27] disabled:opacity-50">{actionLoadingId === farmer._id ? "Updating" : <><Check size={15} />Approve farmer</>}</button></div></article>)}</div>}</section>}

                {activeTab === "management" && <section className="overflow-hidden rounded-xl border border-[#20251f]/10 bg-white"><div className="border-b border-[#20251f]/10 px-4 py-4 sm:px-6"><h2 className="text-lg font-medium">Farmers</h2><p className="mt-1 text-sm text-[#687166]">Review verification and account status.</p></div>{allFarmers.length === 0 ? <p className="px-5 py-12 text-center text-sm text-[#687166]">No farmer accounts found.</p> : <div className="overflow-x-auto"><table className="w-full min-w-[700px] border-collapse text-left text-sm"><thead><tr className="bg-[#f7f7f3] text-xs font-medium text-[#687166]"><th className="px-5 py-3">Farmer</th><th className="px-5 py-3">Farm</th><th className="px-5 py-3">Location</th><th className="px-5 py-3">Verification</th><th className="px-5 py-3">Account</th><th className="px-5 py-3 text-right">Action</th></tr></thead><tbody className="divide-y divide-[#20251f]/10">{allFarmers.map((farmer) => <tr key={farmer._id} className="hover:bg-[#fafaf7]"><td className="px-5 py-4"><p className="font-medium">{farmer.fullName}</p><p className="mt-1 text-xs text-[#687166]">{farmer.email}</p></td><td className="px-5 py-4 text-[#525b51]">{farmer.farmDetails?.farmName || "—"}</td><td className="px-5 py-4 text-[#525b51]">{farmer.farmDetails?.location || "—"}</td><td className="px-5 py-4"><span className={`rounded-sm px-2 py-1 text-xs ${farmer.farmDetails?.isVerified ? "bg-[#edf2e8] text-[#356b3e]" : "bg-[#f5efe2] text-[#805c26]"}`}>{farmer.farmDetails?.isVerified ? "Verified" : "Unverified"}</span></td><td className="px-5 py-4 text-sm text-[#525b51]">{farmer.status === "suspended" ? "Suspended" : "Active"}</td><td className="px-5 py-4 text-right"><button type="button" disabled={actionLoadingId === farmer._id} onClick={() => executeFarmerAction(farmer._id, farmer.status === "suspended" ? "activate" : "suspend")} className="min-h-9 rounded-md border border-[#20251f]/15 px-3 text-sm text-[#30382f] hover:bg-[#f7f7f3] disabled:opacity-50">{actionLoadingId === farmer._id ? "Updating" : farmer.status === "suspended" ? "Activate" : "Suspend"}</button></td></tr>)}</tbody></table></div>}</section>}

                {activeTab === "orders" && <section className="space-y-5"><div className="flex flex-wrap items-end justify-between gap-4"><div><h2 className="text-lg font-medium">Marketplace orders</h2><p className="mt-1 text-sm text-[#687166]">Review orders and their fulfillment status.</p></div><label className="text-sm text-[#687166]">Status<select value={orderFilter} onChange={(event) => setOrderFilter(event.target.value)} className="ml-2 min-h-10 rounded-md border border-[#20251f]/15 bg-white px-3 text-sm text-[#30382f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#356b3e]">{["All", "Pending", "Accepted", "Dispatched", "Delivered", "Cancelled", "Rejected"].map((filter) => <option key={filter}>{filter}</option>)}</select></label></div><div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.3fr)_minmax(320px,0.7fr)]"><div className="overflow-x-auto rounded-xl border border-[#20251f]/10 bg-white"><table className="w-full min-w-[640px] border-collapse text-left text-sm"><thead><tr className="bg-[#f7f7f3] text-xs font-medium text-[#687166]"><th className="px-4 py-3">Order</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Total</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Details</th></tr></thead><tbody className="divide-y divide-[#20251f]/10">{filteredOrders.map((order) => <tr key={order._id} className={selectedOrder?._id === order._id ? "bg-[#edf2e8]/50" : "hover:bg-[#fafaf7]"}><td className="px-4 py-4 font-medium">#{String(order._id).slice(-6)}</td><td className="px-4 py-4 text-[#525b51]">{new Date(order.createdAt).toLocaleDateString("en-GB")}</td><td className="px-4 py-4 tabular-nums text-[#294f31]">{formatCurrency(order.totalAmount)}</td><td className="px-4 py-4"><span className={`rounded-sm px-2 py-1 text-xs ${statusClass[order.status] || "bg-[#efefe9] text-[#687166]"}`}>{order.status}</span></td><td className="px-4 py-4 text-right"><button type="button" aria-label={`View order ${String(order._id).slice(-6)}`} onClick={() => setSelectedOrder(order)} className="flex h-9 w-9 items-center justify-center rounded-md text-[#687166] hover:bg-[#efefe9] hover:text-[#294f31] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#356b3e]"><Eye size={16} /></button></td></tr>)}</tbody></table>{filteredOrders.length === 0 && <p className="p-8 text-center text-sm text-[#687166]">No orders match this status.</p>}</div>
                        {selectedOrder && <aside className="rounded-xl border border-[#20251f]/10 bg-white p-5 xl:sticky xl:top-20"><div className="flex items-start justify-between gap-3 border-b border-[#20251f]/10 pb-4"><div><p className="text-xs text-[#687166]">Order #{String(selectedOrder._id).slice(-6)}</p><h3 className="mt-1 text-lg font-medium">Order details</h3></div><button type="button" aria-label="Close order details" onClick={() => setSelectedOrder(null)} className="flex h-9 w-9 items-center justify-center rounded-md text-[#687166] hover:bg-[#efefe9]"><X size={17} /></button></div><dl className="mt-4 space-y-3 text-sm"><div><dt className="text-xs text-[#687166]">Customer</dt><dd className="mt-1">{selectedOrder.shippingAddress?.fullName || selectedOrder.buyer?.name || "Customer"}</dd></div><div><dt className="text-xs text-[#687166]">Delivery address</dt><dd className="mt-1 leading-5 text-[#525b51]">{selectedOrder.shippingAddress?.addressLine1}, {selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.state} {selectedOrder.shippingAddress?.pincode}</dd></div><div><dt className="text-xs text-[#687166]">Phone</dt><dd className="mt-1 text-[#525b51]">{selectedOrder.shippingAddress?.phone || "—"}</dd></div><div><dt className="text-xs text-[#687166]">Delivery time</dt><dd className="mt-1 text-[#525b51]">{selectedOrder.deliverySlot}</dd></div></dl><h4 className="mt-5 border-t border-[#20251f]/10 pt-4 text-sm font-medium">Items</h4><ul className="mt-2 divide-y divide-[#20251f]/10">{selectedOrder.items?.map((item, index) => <li key={item._id || index} className="flex justify-between gap-3 py-3 text-sm"><span>{item.product?.name || "Product"} <span className="text-[#687166]">× {item.quantity}</span></span><span className="shrink-0 tabular-nums text-[#294f31]">{formatCurrency(item.priceAtPurchase)}</span></li>)}</ul><p className="mt-2 flex justify-between border-t border-[#20251f]/10 pt-4 text-sm font-medium"><span>Total</span><span className="tabular-nums text-[#294f31]">{formatCurrency(selectedOrder.totalAmount)}</span></p></aside>}
                    </div></section>}

                {activeTab === "products" && <section className="overflow-hidden rounded-xl border border-[#20251f]/10 bg-white"><div className="border-b border-[#20251f]/10 px-4 py-4 sm:px-6"><h2 className="text-lg font-medium">Product listings</h2><p className="mt-1 text-sm text-[#687166]">Review marketplace listings and remove products when needed.</p></div>{products.length === 0 ? <p className="px-5 py-12 text-center text-sm text-[#687166]">No products found.</p> : <div className="overflow-x-auto"><table className="w-full min-w-[720px] border-collapse text-left text-sm"><thead><tr className="bg-[#f7f7f3] text-xs font-medium text-[#687166]"><th className="px-5 py-3">Product</th><th className="px-5 py-3">Farmer</th><th className="px-5 py-3">Category</th><th className="px-5 py-3">Price</th><th className="px-5 py-3">Stock</th><th className="px-5 py-3 text-right">Action</th></tr></thead><tbody className="divide-y divide-[#20251f]/10">{products.map((product) => <tr key={product._id} className="hover:bg-[#fafaf7]"><td className="px-5 py-4 font-medium">{product.name}</td><td className="px-5 py-4 text-[#525b51]">{product.farmer?.name || "—"}</td><td className="px-5 py-4 text-[#525b51]">{product.category}</td><td className="px-5 py-4 tabular-nums text-[#294f31]">{formatCurrency(product.pricePerUnit)} / {product.unit}</td><td className="px-5 py-4 tabular-nums text-[#525b51]">{product.availabilityQuantity} {product.unit}</td><td className="px-5 py-4 text-right"><button type="button" disabled={productLoadingId === product._id} onClick={() => deleteProduct(product._id)} className="min-h-9 rounded-md px-3 text-sm text-[#8b4e49] hover:bg-[#f8eeeb] disabled:opacity-50">{productLoadingId === product._id ? "Deleting" : "Delete"}</button></td></tr>)}</tbody></table></div>}</section>}

                {activeTab === "users" && <section className="overflow-hidden rounded-xl border border-[#20251f]/10 bg-white"><div className="border-b border-[#20251f]/10 px-4 py-4 sm:px-6"><h2 className="text-lg font-medium">User accounts</h2><p className="mt-1 text-sm text-[#687166]">Review roles and activate or suspend accounts.</p></div>{users.length === 0 ? <p className="px-5 py-12 text-center text-sm text-[#687166]">No user accounts found.</p> : <div className="overflow-x-auto"><table className="w-full min-w-[700px] border-collapse text-left text-sm"><thead><tr className="bg-[#f7f7f3] text-xs font-medium text-[#687166]"><th className="px-5 py-3">Name</th><th className="px-5 py-3">Email</th><th className="px-5 py-3">Role</th><th className="px-5 py-3">Status</th><th className="px-5 py-3 text-right">Action</th></tr></thead><tbody className="divide-y divide-[#20251f]/10">{users.map((account) => <tr key={account._id} className="hover:bg-[#fafaf7]"><td className="px-5 py-4 font-medium">{account.name}</td><td className="px-5 py-4 text-[#525b51]">{account.email}</td><td className="px-5 py-4 capitalize text-[#525b51]">{account.role}</td><td className="px-5 py-4"><span className={`rounded-sm px-2 py-1 text-xs ${account.status === "suspended" ? "bg-[#f8eeeb] text-[#8b4e49]" : "bg-[#edf2e8] text-[#356b3e]"}`}>{account.status === "suspended" ? "Suspended" : "Active"}</span></td><td className="px-5 py-4 text-right"><button type="button" disabled={userLoadingId === account._id} onClick={() => toggleUserStatus(account._id)} className="min-h-9 rounded-md border border-[#20251f]/15 px-3 text-sm text-[#30382f] hover:bg-[#f7f7f3] disabled:opacity-50">{userLoadingId === account._id ? "Updating" : account.status === "suspended" ? "Activate" : "Suspend"}</button></td></tr>)}</tbody></table></div>}</section>}
            </div>
            <Footer />

            {deleteModal && <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#20251f]/50 p-4"><button aria-label="Close delete confirmation" className="absolute inset-0" onClick={() => { setDeleteModal(false); setProductToDelete(null); }} /><section role="dialog" aria-modal="true" aria-labelledby="delete-product-title" className="relative z-10 w-full max-w-sm rounded-xl border border-[#20251f]/10 bg-[#f7f7f3] p-6"><h2 id="delete-product-title" className="text-lg font-medium">Delete this product?</h2><p className="mt-2 text-sm leading-6 text-[#687166]">This listing will be removed from the marketplace.</p><div className="mt-6 flex gap-3"><button onClick={() => { setDeleteModal(false); setProductToDelete(null); }} className="min-h-11 flex-1 rounded-md border border-[#20251f]/15 text-sm">Keep product</button><button onClick={confirmDeleteProduct} disabled={!!productLoadingId} className="min-h-11 flex-1 rounded-md bg-[#8b4e49] text-sm font-medium text-white disabled:opacity-50">{productLoadingId ? "Deleting" : "Delete product"}</button></div></section></div>}

            {demoModal && <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#20251f]/50 p-4"><button aria-label="Close demo notice" className="absolute inset-0" onClick={() => setDemoModal(false)} /><section role="dialog" aria-modal="true" aria-labelledby="demo-title" className="relative z-10 w-full max-w-sm rounded-xl border border-[#20251f]/10 bg-[#f7f7f3] p-6"><div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#edf2e8] text-[#356b3e]"><ShieldCheck size={19} /></div><h2 id="demo-title" className="mt-4 text-lg font-medium">Public demo account</h2><p className="mt-2 text-sm leading-6 text-[#687166]">{demoMessage}</p><button onClick={() => setDemoModal(false)} className="mt-5 min-h-11 w-full rounded-md bg-[#294f31] text-sm font-medium text-white hover:bg-[#203f27]">Got it</button></section></div>}
        </div>
    );
};

export default AdminDashboard;
