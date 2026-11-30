import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    ArrowLeft, ArrowRight, Check, MapPin, Minus, Plus,
    ShoppingBasket, Trash2,
} from "lucide-react";
import api from "../api/axios";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const Cart = () => {
    const navigate = useNavigate();
    const [cartOrder, setCartOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [deliverySlot, setDeliverySlot] = useState("");
    const [fullName, setFullName] = useState("");
    const [phone, setPhone] = useState("");
    const [addressLine1, setAddressLine1] = useState("");
    const [city, setCity] = useState("");
    const [stateName, setStateName] = useState("");
    const [pincode, setPincode] = useState("");
    const [checkingOut, setCheckingOut] = useState(false);
    const [demoModal, setDemoModal] = useState(false);
    const [demoMessage, setDemoMessage] = useState("");
    const [itemToDelete, setItemToDelete] = useState(null);
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [showClearCartModal, setShowClearCartModal] = useState(false);
    const [editingAddress, setEditingAddress] = useState(true);
    const isDemoCustomer = localStorage.getItem("isDemo") === "true" && localStorage.getItem("role") === "customer";

    const fetchCartOrder = useCallback(async () => {
        try {
            const res = await api.get("/api/orders/myorders");
            const activeCart = res.data.find((order) => order.deliverySlot === "Not Selected");
            setCartOrder(activeCart || null);
        } catch (err) {
            console.error("Error loading cart:", err);
            setCartOrder(null);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        const loadSavedAddress = async () => {
            try {
                const res = await api.get("/api/users/profile");
                const address = res.data.address;
                if (!address) return;
                setFullName(address.fullName || "");
                setPhone(address.phone || "");
                setAddressLine1(address.addressLine1 || "");
                setCity(address.city || "");
                setStateName(address.state || "");
                setPincode(address.pincode || "");
                setEditingAddress(false);
            } catch (err) {
                console.error("Failed to load saved address:", err);
            }
        };
        // Load saved delivery details from the profile API.
        loadSavedAddress();
    }, []);

    useEffect(() => {
        // Load the current pending order from the API.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        fetchCartOrder();
    }, [fetchCartOrder]);

    const updateQuantity = async (productId, quantityChange, currentPrice, forceDelete = false) => {
        try {
            const currentItem = cartOrder?.items?.find((item) => (item.product?._id || item.product) === productId);
            if (!currentItem) return;
            if (forceDelete || currentItem.quantity + quantityChange <= 0) {
                setItemToDelete({
                    id: productId,
                    name: currentItem.product?.name || "Marketplace product",
                    price: currentPrice,
                    currentQty: currentItem.quantity || 0,
                });
                return;
            }
            await api.post("/api/orders/cart", { productId, quantity: quantityChange, priceAtPurchase: currentPrice });
            await fetchCartOrder();
        } catch (err) {
            console.error("Quantity update failed:", err);
            alert(err.response?.data?.message || "Could not update the quantity.");
        }
    };

    const confirmDelete = async () => {
        if (!itemToDelete) return;
        try {
            await api.post("/api/orders/cart", {
                productId: itemToDelete.id,
                quantity: -itemToDelete.currentQty,
                priceAtPurchase: itemToDelete.price,
            });
            setItemToDelete(null);
            await fetchCartOrder();
        } catch (err) {
            console.error("Failed to remove item:", err);
            alert(err.response?.data?.message || "Could not remove this item.");
        }
    };

    const clearEntireCart = async () => {
        try {
            await api.delete("/api/orders/cart");
            setShowClearCartModal(false);
            await fetchCartOrder();
        } catch (err) {
            console.error("Failed to clear cart:", err);
            alert("Unable to clear the cart.");
        }
    };

    const showDemoNotice = (message) => {
        setDemoMessage(message);
        setDemoModal(true);
    };

    const handleCheckout = async (event) => {
        event.preventDefault();
        if (isDemoCustomer) {
            showDemoNotice("Checkout is disabled for the demo customer account.");
            return;
        }
        if (!deliverySlot || !fullName || !phone || !addressLine1 || !city || !stateName || !pincode) {
            alert("Please complete all delivery details.");
            return;
        }
        setCheckingOut(true);
        try {
            const checkoutPayload = {
                items: cartOrder.items.map((item) => ({ product: item.product?._id || item.product, quantity: item.quantity })),
                deliverySlot,
                shippingAddress: { fullName, phone, addressLine1, city, state: stateName, pincode },
            };
            await api.post("/api/orders", checkoutPayload);
            setCartOrder(null);
            setShowSuccessModal(true);
        } catch (err) {
            console.error("Checkout failed:", err);
            alert(err.response?.data?.message || "Could not place the order.");
            setCheckingOut(false);
        }
    };

    const handleSuccessRedirect = () => {
        setShowSuccessModal(false);
        navigate("/customer/orders");
    };

    const totalItemCount = cartOrder?.items?.reduce((total, item) => total + item.quantity, 0) || 0;
    const totalAmount = Number(cartOrder?.totalAmount || 0);

    if (loading) return <div className="flex min-h-screen items-center justify-center gap-3 bg-[#f7f7f3] text-sm text-[#687166]" role="status"><ShoppingBasket className="h-5 w-5 text-[#356b3e]" aria-hidden="true" />Loading your cart</div>;

    const deliveryFields = [
        { id: "delivery-name", label: "Full name", value: fullName, setValue: setFullName, type: "text", autoComplete: "name" },
        { id: "delivery-phone", label: "Phone number", value: phone, setValue: setPhone, type: "tel", autoComplete: "tel" },
        { id: "delivery-address", label: "Address", value: addressLine1, setValue: setAddressLine1, type: "textarea", autoComplete: "street-address" },
        { id: "delivery-city", label: "City", value: city, setValue: setCity, type: "text", autoComplete: "address-level2" },
        { id: "delivery-state", label: "State", value: stateName, setValue: setStateName, type: "text", autoComplete: "address-level1" },
        { id: "delivery-pincode", label: "PIN code", value: pincode, setValue: setPincode, type: "text", autoComplete: "postal-code" },
    ];

    return (
        <div className="min-h-screen bg-[#f7f7f3] text-[#20251f]">
            <Navbar cartCount={totalItemCount} />
            <main className="mx-auto max-w-[1440px] px-5 py-8 sm:px-8 sm:py-12 lg:px-12">
                <header className="mb-8 flex flex-wrap items-end justify-between gap-5 sm:mb-10">
                    <div><p className="mb-2 text-sm font-medium text-[#356b3e]">Your selection</p><h1 className="text-3xl font-medium tracking-[-0.035em] sm:text-4xl">Your cart</h1><p className="mt-3 text-sm text-[#687166]">Review quantities and delivery details before placing your order.</p></div>
                    {cartOrder?.items?.length > 0 && <div className="hidden rounded-lg border border-[#20251f]/10 bg-white px-5 py-3 text-right sm:block"><p className="text-xs text-[#687166]">Subtotal</p><p className="mt-1 text-2xl font-medium tabular-nums tracking-[-0.03em] text-[#294f31]">₹{totalAmount.toLocaleString()}</p></div>}
                </header>

                {!cartOrder?.items?.length ? <section className="flex min-h-[420px] flex-col items-center justify-center rounded-xl border border-dashed border-[#20251f]/20 bg-white px-5 py-16 text-center">
                    <ShoppingBasket size={26} strokeWidth={1.5} className="text-[#687166]" aria-hidden="true" />
                    <h2 className="mt-5 text-xl font-medium">Your cart is empty</h2>
                    <p className="mt-2 max-w-sm text-sm leading-6 text-[#687166]">Browse produce from farmers and add items to your cart.</p>
                    <Link to="/customer/marketplace" className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-md bg-[#294f31] px-4 text-sm font-medium text-white hover:bg-[#203f27] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356b3e]">Browse produce <ArrowRight size={16} /></Link>
                </section> : <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(340px,0.75fr)] lg:gap-8">
                    <section aria-label="Cart items" className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <p className="text-sm text-[#687166]">{totalItemCount} {totalItemCount === 1 ? "item" : "items"}</p>
                            <div className="flex items-center gap-4"><Link to="/customer/marketplace" className="inline-flex min-h-10 items-center gap-2 text-sm font-medium text-[#356b3e] hover:text-[#294f31] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#356b3e]"><ArrowLeft size={15} /> Continue shopping</Link><button type="button" onClick={() => setShowClearCartModal(true)} className="inline-flex min-h-10 items-center gap-2 text-sm text-[#8b4e49] hover:text-[#753b37] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#356b3e]"><Trash2 size={15} /> Clear cart</button></div>
                        </div>
                        {cartOrder.items.map((item) => {
                            const productInfo = item.product || {};
                            const productId = productInfo._id || item.product;
                            const unit = productInfo.unit || "kg";
                            const itemTotal = item.quantity * item.priceAtPurchase;
                            return <article key={item._id || productId} className="flex flex-col overflow-hidden rounded-xl border border-[#20251f]/10 bg-white sm:flex-row">
                                <Link to={`/customer/product/${productId}`} aria-label={`View ${productInfo.name || "product"}`} className="block h-48 shrink-0 overflow-hidden bg-[#efefe9] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#356b3e] sm:h-auto sm:w-40 lg:w-48">
                                    {productInfo.imageUrl ? <img src={productInfo.imageUrl} alt={productInfo.name || ""} className="h-full min-h-36 w-full object-cover" loading="lazy" /> : <div className="flex h-full min-h-36 items-center justify-center px-3 text-sm text-[#687166]">{productInfo.category || "Farm produce"}</div>}
                                </Link>
                                <div className="flex min-w-0 flex-1 flex-col justify-between p-4 sm:p-5">
                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                        <div className="min-w-0"><h2 className="truncate text-lg font-medium tracking-[-0.02em]">{productInfo.name || "Product listing"}</h2><p className="mt-1 text-sm text-[#687166]">Price at time added: <span className="tabular-nums">₹{Number(item.priceAtPurchase).toLocaleString()} / {unit}</span></p></div>
                                        <p className="shrink-0 text-lg font-medium tabular-nums text-[#294f31]">₹{Number(itemTotal).toLocaleString()}</p>
                                    </div>
                                    <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#20251f]/10 pt-4">
                                        <div className="flex h-10 items-center rounded-md border border-[#20251f]/15 px-1">
                                            <button type="button" aria-label={`Decrease ${productInfo.name || "item"} quantity`} onClick={() => updateQuantity(productId, -1, item.priceAtPurchase)} className="flex h-8 w-8 items-center justify-center rounded text-[#525b51] hover:bg-[#efefe9] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#356b3e]"><Minus size={14} /></button>
                                            <span className="min-w-14 text-center text-sm font-medium tabular-nums">{item.quantity} <span className="text-xs font-normal text-[#687166]">{unit}</span></span>
                                            <button type="button" aria-label={`Increase ${productInfo.name || "item"} quantity`} onClick={() => updateQuantity(productId, 1, item.priceAtPurchase)} className="flex h-8 w-8 items-center justify-center rounded text-[#525b51] hover:bg-[#efefe9] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#356b3e]"><Plus size={14} /></button>
                                        </div>
                                        <button type="button" onClick={() => updateQuantity(productId, 0, item.priceAtPurchase, true)} className="inline-flex min-h-10 items-center gap-2 rounded-md px-2 text-sm text-[#8b4e49] hover:bg-[#f8eeeb] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#356b3e]"><Trash2 size={15} /> Remove</button>
                                    </div>
                                </div>
                            </article>;
                        })}
                    </section>

                    <aside className="rounded-xl border border-[#20251f]/10 bg-white p-5 sm:p-6 lg:sticky lg:top-20">
                        <h2 className="text-lg font-medium">Delivery and checkout</h2>
                        <form onSubmit={handleCheckout} className="mt-5 space-y-5">
                            <div><label htmlFor="delivery-slot" className="block text-sm font-medium text-[#30382f]">Delivery time</label><select id="delivery-slot" value={deliverySlot} onChange={(event) => setDeliverySlot(event.target.value)} required className="mt-2 min-h-11 w-full rounded-md border border-[#20251f]/15 bg-[#f7f7f3] px-3 text-sm text-[#30382f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356b3e]"><option value="" disabled>Choose a time</option><option value="Morning (6 AM - 11 AM)">Morning · 6:00–11:00</option><option value="Mid-Day (11 AM - 4 PM)">Midday · 11:00–16:00</option><option value="Evening (4 PM - 9 PM)">Evening · 16:00–21:00</option></select></div>

                            <div className="border-t border-[#20251f]/10 pt-5">
                                <div className="mb-4 flex items-center justify-between gap-3"><h3 className="text-sm font-medium">Delivery address</h3>{!editingAddress && <button type="button" onClick={() => setEditingAddress(true)} className="min-h-9 rounded-md px-2 text-sm font-medium text-[#356b3e] hover:bg-[#edf2e8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#356b3e]">Edit address</button>}</div>
                                {!editingAddress && fullName ? <button type="button" onClick={() => setEditingAddress(true)} className="w-full rounded-lg bg-[#f7f7f3] p-4 text-left transition-colors hover:bg-[#efefe9] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#356b3e]"><span className="block text-sm font-medium">{fullName}</span><span className="mt-2 flex items-center gap-2 text-sm text-[#687166]"><MapPin size={14} />{addressLine1}</span><span className="mt-1 block pl-[22px] text-sm text-[#687166]">{city}, {stateName} {pincode}</span><span className="mt-1 block pl-[22px] text-sm text-[#687166]">{phone}</span><span className="mt-3 block text-xs text-[#356b3e]">Select to edit</span></button> : <div className="grid gap-3 sm:grid-cols-2">
                                    {deliveryFields.map((field) => <label key={field.id} htmlFor={field.id} className={`block text-sm font-medium text-[#30382f] ${field.type === "textarea" ? "sm:col-span-2" : ""}`}>{field.label}{field.type === "textarea" ? <textarea id={field.id} autoComplete={field.autoComplete} value={field.value} onChange={(event) => field.setValue(event.target.value)} rows={2} className="mt-1.5 min-h-11 w-full resize-y rounded-md border border-[#20251f]/15 bg-[#f7f7f3] px-3 py-2.5 text-sm font-normal text-[#20251f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356b3e]" /> : <input id={field.id} type={field.type} autoComplete={field.autoComplete} value={field.value} onChange={(event) => field.setValue(event.target.value)} className="mt-1.5 min-h-11 w-full rounded-md border border-[#20251f]/15 bg-[#f7f7f3] px-3 text-sm font-normal text-[#20251f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356b3e]" />}</label>)}
                                </div>}
                            </div>

                            <div className="border-t border-[#20251f]/10 pt-5">
                                <dl className="space-y-3 text-sm"><div className="flex justify-between gap-3 text-[#687166]"><dt>Items</dt><dd className="font-medium tabular-nums text-[#30382f]">{totalItemCount}</dd></div><div className="flex justify-between gap-3 text-[#687166]"><dt>Subtotal</dt><dd className="font-medium tabular-nums text-[#30382f]">₹{totalAmount.toLocaleString()}</dd></div></dl>
                                <div className="mt-4 flex items-baseline justify-between gap-3 border-t border-[#20251f]/10 pt-4"><h3 className="text-base font-medium">Total</h3><p className="text-2xl font-medium tabular-nums tracking-[-0.03em] text-[#294f31]">₹{totalAmount.toLocaleString()}</p></div>
                            </div>
                            <button type="submit" disabled={checkingOut} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-[#294f31] px-5 text-sm font-medium text-white transition-colors hover:bg-[#203f27] disabled:cursor-wait disabled:bg-[#d9ddd5] disabled:text-[#687166] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356b3e]">{checkingOut ? "Placing order" : "Place order"}<ArrowRight size={16} /></button>
                        </form>
                    </aside>
                </div>}
            </main>

            {itemToDelete && <div className="fixed inset-0 z-[100] flex items-center justify-center p-4"><button aria-label="Close remove item prompt" className="absolute inset-0 bg-[#20251f]/55" onClick={() => setItemToDelete(null)} /><section role="dialog" aria-modal="true" aria-labelledby="remove-item-title" className="relative z-10 w-full max-w-sm rounded-xl border border-[#20251f]/10 bg-[#f7f7f3] p-6"><h2 id="remove-item-title" className="text-lg font-medium">Remove this item?</h2><p className="mt-2 text-sm leading-6 text-[#687166]">Remove {itemToDelete.name} from your cart?</p><div className="mt-6 flex gap-3"><button onClick={() => setItemToDelete(null)} className="min-h-11 flex-1 rounded-md border border-[#20251f]/15 px-4 text-sm font-medium">Keep item</button><button onClick={confirmDelete} className="min-h-11 flex-1 rounded-md bg-[#8b4e49] px-4 text-sm font-medium text-white hover:bg-[#753b37]">Remove item</button></div></section></div>}

            {showClearCartModal && <div className="fixed inset-0 z-[100] flex items-center justify-center p-4"><button aria-label="Close clear cart prompt" className="absolute inset-0 bg-[#20251f]/55" onClick={() => setShowClearCartModal(false)} /><section role="dialog" aria-modal="true" aria-labelledby="clear-cart-title" className="relative z-10 w-full max-w-sm rounded-xl border border-[#20251f]/10 bg-[#f7f7f3] p-6"><h2 id="clear-cart-title" className="text-lg font-medium">Clear your cart?</h2><p className="mt-2 text-sm leading-6 text-[#687166]">This will remove all items from your cart.</p><div className="mt-6 flex gap-3"><button onClick={() => setShowClearCartModal(false)} className="min-h-11 flex-1 rounded-md border border-[#20251f]/15 px-4 text-sm font-medium">Cancel</button><button onClick={clearEntireCart} className="min-h-11 flex-1 rounded-md bg-[#8b4e49] px-4 text-sm font-medium text-white hover:bg-[#753b37]">Clear cart</button></div></section></div>}

            {showSuccessModal && <div className="fixed inset-0 z-[100] flex items-center justify-center p-4"><section role="dialog" aria-modal="true" aria-labelledby="order-success-title" className="w-full max-w-sm rounded-xl border border-[#20251f]/10 bg-[#f7f7f3] p-6 text-center"><div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#edf2e8] text-[#356b3e]"><Check size={22} /></div><h2 id="order-success-title" className="mt-4 text-xl font-medium">Order placed</h2><p className="mt-2 text-sm leading-6 text-[#687166]">Your order is confirmed. You can review its status in your orders.</p><button onClick={handleSuccessRedirect} className="mt-6 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-[#294f31] px-4 text-sm font-medium text-white hover:bg-[#203f27]">View my orders <ArrowRight size={16} /></button></section></div>}

            {demoModal && <div className="fixed inset-0 z-[100] flex items-center justify-center p-4"><button aria-label="Close demo notice" className="absolute inset-0 bg-[#20251f]/55" onClick={() => setDemoModal(false)} /><section role="dialog" aria-modal="true" aria-labelledby="demo-notice-title" className="relative z-10 w-full max-w-sm rounded-xl border border-[#20251f]/10 bg-[#f7f7f3] p-6"><h2 id="demo-notice-title" className="text-lg font-medium">Demo account notice</h2><p className="mt-2 text-sm leading-6 text-[#687166]">{demoMessage}</p><button onClick={() => setDemoModal(false)} className="mt-5 min-h-11 w-full rounded-md bg-[#294f31] px-4 text-sm font-medium text-white hover:bg-[#203f27]">Got it</button></section></div>}

            <Footer />
        </div>
    );
};

export default Cart;
