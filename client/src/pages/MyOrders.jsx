import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    ArrowRight, CalendarDays, Check, Clock3,
    PackageCheck, ShoppingBasket, Truck,
} from "lucide-react";
import api from "../api/axios";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const statusStyles = {
    Pending: "bg-[#f5efe2] text-[#805c26]",
    Accepted: "bg-[#edf2e8] text-[#356b3e]",
    Dispatched: "bg-[#edf2e8] text-[#356b3e]",
    Delivered: "bg-[#edf2e8] text-[#356b3e]",
    Rejected: "bg-[#f8eeeb] text-[#8b4e49]",
    Cancelled: "bg-[#efefe9] text-[#687166]",
};

const timelineSteps = [
    { status: "Accepted", label: "Accepted", icon: Check },
    { status: "Dispatched", label: "On the way", icon: Truck },
    { status: "Delivered", label: "Delivered", icon: PackageCheck },
];

const MyOrders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [cartCount, setCartCount] = useState(0);
    const [demoModal, setDemoModal] = useState(false);
    const [demoMessage, setDemoMessage] = useState("");
    const isDemoCustomer = localStorage.getItem("isDemo") === "true" && localStorage.getItem("role") === "customer";

    const fetchOrderData = useCallback(async () => {
        try {
            const res = await api.get("/api/orders/myorders");
            const finalizedOrders = res.data
                .filter((order) => order.deliverySlot !== "Not Selected")
                .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            setOrders(finalizedOrders);
            const activeCart = res.data.find((order) => order.deliverySlot === "Not Selected");
            setCartCount(activeCart?.items?.reduce((total, item) => total + item.quantity, 0) || 0);
        } catch (err) {
            console.error("Error fetching orders:", err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        // Keep order status and the cart count in sync with the API.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        fetchOrderData();
        const interval = setInterval(fetchOrderData, 5000);
        return () => clearInterval(interval);
    }, [fetchOrderData]);

    const getProgress = (status) => ({ Accepted: 33, Dispatched: 66, Delivered: 100 }[status] || 0);
    const showDemoModal = (message) => {
        setDemoMessage(message);
        setDemoModal(true);
    };

    const handleCancelOrder = async (orderId) => {
        if (isDemoCustomer) {
            showDemoModal("Order cancellation is disabled for the demo customer account.");
            return;
        }
        try {
            await api.put(`/api/orders/${orderId}/cancel`, {});
            await fetchOrderData();
        } catch (error) {
            alert(error.response?.data?.message || "Unable to cancel this order.");
        }
    };

    if (loading) return <div className="flex min-h-screen items-center justify-center gap-3 bg-[#f7f7f3] text-sm text-[#687166]" role="status"><ShoppingBasket className="h-5 w-5 text-[#356b3e]" aria-hidden="true" />Loading your orders</div>;

    return (
        <div className="min-h-screen bg-[#f7f7f3] text-[#20251f]">
            <Navbar cartCount={cartCount} />
            <main className="mx-auto max-w-[1440px] px-5 py-8 sm:px-8 sm:py-12 lg:px-12">
                <header className="mb-8 flex flex-wrap items-end justify-between gap-5 sm:mb-10">
                    <div><p className="mb-2 text-sm font-medium text-[#356b3e]">Your purchases</p><h1 className="text-3xl font-medium tracking-[-0.035em] sm:text-4xl">My orders</h1><p className="mt-3 text-sm text-[#687166]">Check each order’s items, delivery time, and current status.</p></div>
                    <Link to="/customer/marketplace" className="inline-flex min-h-11 items-center gap-2 rounded-md border border-[#20251f]/15 px-4 text-sm font-medium text-[#30382f] transition-colors hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356b3e]">Browse produce <ArrowRight size={16} /></Link>
                </header>

                {orders.length === 0 ? <section className="flex min-h-[400px] flex-col items-center justify-center rounded-xl border border-dashed border-[#20251f]/20 bg-white px-5 py-16 text-center">
                    <PackageCheck size={26} strokeWidth={1.5} className="text-[#687166]" aria-hidden="true" />
                    <h2 className="mt-5 text-xl font-medium">No orders yet</h2>
                    <p className="mt-2 max-w-sm text-sm leading-6 text-[#687166]">Your placed orders will appear here with their delivery progress.</p>
                    <Link to="/customer/marketplace" className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-md bg-[#294f31] px-4 text-sm font-medium text-white hover:bg-[#203f27] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356b3e]">Shop produce <ArrowRight size={16} /></Link>
                </section> : <div className="space-y-6">
                    {orders.map((order) => {
                        const firstFarmer = order.items?.[0]?.product?.farmer;
                        const itemCount = order.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;
                        const progress = getProgress(order.status);
                        const terminalStatus = order.status === "Rejected" || order.status === "Cancelled";
                        return <article key={order._id} className="overflow-hidden rounded-xl border border-[#20251f]/10 bg-white">
                            <header className="border-b border-[#20251f]/10 p-5 sm:p-6">
                                <div className="flex flex-wrap items-start justify-between gap-4">
                                    <div className="min-w-0"><p className="text-xs text-[#687166]">Order #{order._id.slice(-6)}</p><h2 className="mt-1 truncate text-lg font-medium">{firstFarmer?.farmName || firstFarmer?.name || "Farm order"}</h2></div>
                                    <span className={`inline-flex min-h-8 items-center rounded-md px-3 text-sm font-medium ${statusStyles[order.status] || "bg-[#efefe9] text-[#687166]"}`}>{order.status}</span>
                                </div>
                                <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-[#20251f]/10 pt-4 sm:grid-cols-4">
                                    <div><dt className="flex items-center gap-1.5 text-xs text-[#687166]"><CalendarDays size={14} />Placed</dt><dd className="mt-1.5 text-sm font-medium">{new Date(order.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</dd></div>
                                    <div><dt className="flex items-center gap-1.5 text-xs text-[#687166]"><Clock3 size={14} />Delivery time</dt><dd className="mt-1.5 text-sm font-medium">{order.deliverySlot}</dd></div>
                                    <div><dt className="text-xs text-[#687166]">Quantity</dt><dd className="mt-1.5 text-sm font-medium tabular-nums">{itemCount} {itemCount === 1 ? "item" : "items"}</dd></div>
                                    <div><dt className="text-xs text-[#687166]">Order total</dt><dd className="mt-1.5 text-sm font-medium tabular-nums text-[#294f31]">₹{Number(order.totalAmount || 0).toLocaleString()}</dd></div>
                                </dl>
                            </header>

                            <div className="grid gap-6 p-5 sm:p-6 xl:grid-cols-[1.05fr_0.95fr]">
                                <section aria-label="Ordered products" className="divide-y divide-[#20251f]/10">
                                    {order.items.map((item, index) => {
                                        const product = item.product || {};
                                        const productId = product._id || item.product;
                                        const unit = product.unit || "kg";
                                        return <div key={item._id || `${productId}-${index}`} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                                            <Link to={`/customer/product/${productId}`} aria-label={`View ${product.name || "product"}`} className="h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-[#efefe9] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356b3e] sm:h-28 sm:w-28">
                                                {product.imageUrl ? <img src={product.imageUrl} alt={product.name || ""} className="h-full w-full object-cover" loading="lazy" /> : <div className="flex h-full items-center justify-center px-2 text-center text-xs text-[#687166]">{product.category || "Produce"}</div>}
                                            </Link>
                                            <div className="min-w-0 flex-1"><Link to={`/customer/product/${productId}`} className="text-base font-medium hover:text-[#356b3e]">{product.name || "Product listing"}</Link><p className="mt-1 text-sm text-[#687166]">{product.category || "Produce"}</p><p className="mt-3 text-sm text-[#525b51]">{item.quantity} {unit} <span className="text-[#858c82]">×</span> ₹{Number(item.priceAtPurchase || 0).toLocaleString()} / {unit}</p></div>
                                        </div>;
                                    })}
                                </section>

                                <section aria-label="Order progress" className="border-t border-[#20251f]/10 pt-5 xl:border-l xl:border-t-0 xl:pl-6 xl:pt-0">
                                    {terminalStatus ? <div className="rounded-lg bg-[#f7f7f3] p-5"><p className={`text-sm font-medium ${order.status === "Rejected" ? "text-[#8b4e49]" : "text-[#687166]"}`}>{order.status === "Rejected" ? "The farmer could not fulfill this order." : "This order was cancelled."}</p></div> : <>
                                        <h3 className="text-sm font-medium">Delivery progress</h3>
                                        <ol className="mt-5 grid grid-cols-3">
                                            {timelineSteps.map(({ status, label, icon: Icon }, index) => {
                                                const complete = progress >= (index + 1) * 33;
                                                const current = order.status === status;
                                                const waiting = order.status === "Pending" && index === 0;
                                                return <li key={status} className="relative flex flex-col items-center text-center">
                                                    {index < timelineSteps.length - 1 && <span aria-hidden="true" className={`absolute left-1/2 top-4 h-px w-full ${progress >= (index + 1) * 33 ? "bg-[#668348]" : "bg-[#dfe1da]"}`} />}
                                                    <span className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full ${complete ? "bg-[#294f31] text-white" : "border border-[#d6d8d1] bg-[#f7f7f3] text-[#858c82]"}`}><Icon size={15} strokeWidth={1.8} /></span>
                                                    <span className={`mt-2 text-xs ${complete || waiting ? "font-medium text-[#30382f]" : "text-[#858c82]"}`}>{label}</span>
                                                    {current && <span className="mt-1 text-[11px] text-[#356b3e]">Current</span>}
                                                </li>;
                                            })}
                                        </ol>
                                        <p className="mt-5 rounded-lg bg-[#f7f7f3] px-4 py-3 text-sm text-[#525b51]">{order.status === "Pending" ? "Waiting for the farmer to review your order." : order.status === "Accepted" ? "The farmer has accepted your order." : order.status === "Dispatched" ? "Your order is on the way." : "Your order has been delivered."}</p>
                                    </>}
                                    {(order.status === "Pending" || order.status === "Accepted") && <button type="button" onClick={() => handleCancelOrder(order._id)} className="mt-5 min-h-10 rounded-md px-3 text-sm text-[#8b4e49] transition-colors hover:bg-[#f8eeeb] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356b3e]">Cancel order</button>}
                                </section>
                            </div>
                        </article>;
                    })}
                </div>}
            </main>

            {demoModal && <div className="fixed inset-0 z-[100] flex items-center justify-center p-4"><button aria-label="Close demo notice" className="absolute inset-0 bg-[#20251f]/55" onClick={() => setDemoModal(false)} /><section role="dialog" aria-modal="true" aria-labelledby="demo-notice-title" className="relative z-10 w-full max-w-sm rounded-xl border border-[#20251f]/10 bg-[#f7f7f3] p-6"><div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#edf2e8] text-[#356b3e]"><ShoppingBasket size={19} /></div><h2 id="demo-notice-title" className="mt-4 text-lg font-medium">Demo account notice</h2><p className="mt-2 text-sm leading-6 text-[#687166]">{demoMessage}</p><button onClick={() => setDemoModal(false)} className="mt-5 min-h-11 w-full rounded-md bg-[#294f31] px-4 text-sm font-medium text-white hover:bg-[#203f27]">Got it</button></section></div>}
            <Footer />
        </div>
    );
};

export default MyOrders;
