import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
    ArrowLeft, CalendarDays, Check, Layers3, MapPin, MessageSquare,
    Minus, Plus, Send, ShieldCheck, ShoppingBasket, Sprout, Star, Trash2, X,
} from "lucide-react";
import api from "../api/axios";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const ProductDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [product, setProduct] = useState(null);
    const [relatedProducts, setRelatedProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [cart, setCart] = useState([]);
    const [quantity, setQuantity] = useState(1);
    const [showAuthModal, setShowAuthModal] = useState(false);
    const [demoModal, setDemoModal] = useState(false);
    const [demoMessage, setDemoMessage] = useState("");
    const [reviews, setReviews] = useState([]);
    const [rating, setRating] = useState(0);
    const [averageRating, setAverageRating] = useState(0);
    const [reviewCount, setReviewCount] = useState(0);
    const [summary, setSummary] = useState({});
    const [comment, setComment] = useState("");
    const [editingReviewId, setEditingReviewId] = useState(null);
    const token = localStorage.getItem("token");
    const user = token ? { _id: localStorage.getItem("userId"), name: localStorage.getItem("userName") || "Customer" } : null;
    const isDemoCustomer = localStorage.getItem("isDemo") === "true" && localStorage.getItem("role") === "customer";

    const fetchProductData = useCallback(async () => {
        try {
            const productRes = await api.get(`/api/products/${id}`);
            setProduct(productRes.data);

            const reviewRes = await api.get(`/api/reviews/${id}`);
            setReviews(reviewRes.data.reviews);
            setAverageRating(reviewRes.data.averageRating);
            setReviewCount(reviewRes.data.reviewCount);
            setSummary(reviewRes.data.summary);

            const relatedRes = await api.get(`/api/products/${id}/related`);
            setRelatedProducts(relatedRes.data);

            if (token) {
                const orderRes = await api.get("/api/orders/myorders");
                const activeOrder = orderRes.data.find((order) => order.status === "Pending");
                if (activeOrder?.items) {
                    setCart(activeOrder.items.map((item) => ({
                        _id: item.product?._id || item.product,
                        cartQuantity: item.quantity,
                    })));
                }
            }
        } catch (err) {
            console.error("Error reading application data records:", err);
        } finally {
            setLoading(false);
        }
    }, [id, token]);

    useEffect(() => {
        // Load product, review and order data from the API for this route.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        fetchProductData();
    }, [fetchProductData]);

    const displayPrice = product?.pricePerUnit ?? 0;
    const displayStock = product?.availabilityQuantity ?? 0;
    const displayUnit = product?.unit || "kg";
    const farmer = product?.farmer;
    const displayFarmName = farmer?.farmName || farmer?.name || "Farm details unavailable";

    const showDemoModal = (message) => {
        setDemoMessage(message);
        setDemoModal(true);
    };

    const handleSubmitReview = async () => {
        if (isDemoCustomer) {
            showDemoModal("Review submissions are disabled for the demo customer account.");
            return;
        }
        if (rating === 0) {
            alert("Please select a rating.");
            return;
        }
        try {
            if (editingReviewId) await api.put(`/api/reviews/${editingReviewId}`, { rating, comment });
            else await api.post("/api/reviews", { productId: id, rating, comment });

            const reviewRes = await api.get(`/api/reviews/${id}`);
            setReviews(reviewRes.data.reviews);
            setAverageRating(reviewRes.data.averageRating);
            setReviewCount(reviewRes.data.reviewCount);
            setSummary(reviewRes.data.summary);
            const productRes = await api.get(`/api/products/${id}`);
            setProduct(productRes.data);
            setRating(0);
            setComment("");
            setEditingReviewId(null);
        } catch (error) {
            alert(error.response?.data?.message || "Failed to submit review.");
        }
    };

    const handleAddToCart = async () => {
        if (!token) {
            setShowAuthModal(true);
            return;
        }
        try {
            await api.post("/api/orders/cart", { productId: id, quantity, priceAtPurchase: displayPrice });
            setCart((prev) => {
                const existing = prev.find((item) => item._id === id);
                if (existing) return prev.map((item) => item._id === id ? { ...item, cartQuantity: item.cartQuantity + quantity } : item);
                return [...prev, { _id: id, cartQuantity: quantity }];
            });
            navigate("/customer/cart");
        } catch (err) {
            console.error(err);
        }
    };

    const handleDeleteReview = async (reviewId) => {
        try {
            await api.delete(`/api/reviews/${reviewId}`);
            const reviewRes = await api.get(`/api/reviews/${id}`);
            setReviews(reviewRes.data.reviews);
            setAverageRating(reviewRes.data.averageRating);
            setReviewCount(reviewRes.data.reviewCount);
            setSummary(reviewRes.data.summary);
            const productRes = await api.get(`/api/products/${id}`);
            setProduct(productRes.data);
        } catch {
            alert("Failed to delete review.");
        }
    };

    if (loading) return <div className="flex min-h-screen items-center justify-center gap-3 bg-[#f7f7f3] text-sm text-[#687166]" role="status"><ShoppingBasket className="h-5 w-5 text-[#356b3e]" aria-hidden="true" />Loading product</div>;

    if (!product) return <div className="min-h-screen bg-[#f7f7f3] text-[#20251f]"><Navbar cartCount={cart.reduce((total, item) => total + item.cartQuantity, 0)} /><main className="mx-auto max-w-[1440px] px-5 py-20 text-center sm:px-8"><h1 className="text-2xl font-medium">Product unavailable</h1><p className="mt-3 text-sm text-[#687166]">This listing may have been removed or is temporarily unavailable.</p><Link to="/customer/marketplace" className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-md bg-[#294f31] px-4 text-sm font-medium text-white hover:bg-[#203f27]"><ArrowLeft size={16} /> Back to marketplace</Link></main><Footer /></div>;

    const reviewPercent = (star) => reviewCount > 0 ? `${((summary[star] || 0) / reviewCount) * 100}%` : "0%";
    const average = Number(averageRating || 0);
    const reviewDate = (date) => new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

    return (
        <div className="min-h-screen bg-[#f7f7f3] text-[#20251f]">
            <Navbar cartCount={cart.reduce((total, item) => total + item.cartQuantity, 0)} />
            <main className="mx-auto max-w-[1440px] px-5 pt-7 pb-28 sm:px-8 sm:pt-10 lg:px-12 lg:pb-10">
                <nav aria-label="Breadcrumb" className="mb-7 flex flex-wrap items-center gap-2 text-sm text-[#687166]">
                    <Link to="/customer/marketplace" className="inline-flex min-h-10 items-center gap-2 rounded-md text-[#356b3e] hover:text-[#294f31] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356b3e]"><ArrowLeft size={16} /> Marketplace</Link>
                    <span aria-hidden="true">/</span><span>{product.category || "Produce"}</span><span aria-hidden="true">/</span><span aria-current="page" className="font-medium text-[#30382f]">{product.name}</span>
                </nav>

                <section className="grid items-start gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
                    <figure className="overflow-hidden rounded-xl border border-[#20251f]/10 bg-[#efefe9]">
                        {product.imageUrl ? <img src={product.imageUrl} alt={product.name} className="aspect-[4/3] w-full object-cover sm:aspect-[5/4] lg:aspect-square" /> : <div className="flex aspect-[4/3] items-center justify-center text-sm text-[#687166] sm:aspect-[5/4] lg:aspect-square">No product image available</div>}
                    </figure>

                    <section className="rounded-xl border border-[#20251f]/10 bg-white p-5 sm:p-7 lg:p-8">
                        <div className="flex flex-wrap items-center gap-3">
                            {product.isOrganic && <span className="rounded-sm bg-[#edf2e8] px-2.5 py-1 text-xs font-medium text-[#356b3e]">Organic</span>}
                            {product.category && <span className="text-sm text-[#687166]">{product.category}</span>}
                        </div>
                        <h1 className="mt-4 text-3xl font-medium leading-tight tracking-[-0.035em] sm:text-4xl">{product.name}</h1>
                        <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
                            <span className="inline-flex items-center gap-1.5 font-medium text-[#30382f]"><Star size={16} className="fill-[#b27a2a] text-[#b27a2a]" aria-hidden="true" />{average.toFixed(1)}</span>
                            <span className="text-[#858c82]">·</span><a href="#reviews" className="text-[#687166] underline-offset-4 hover:text-[#294f31] hover:underline">{reviewCount} {reviewCount === 1 ? "review" : "reviews"}</a>
                        </div>
                        <p className="mt-6 flex items-baseline gap-2"><span className="tabular-nums text-3xl font-medium tracking-[-0.03em] text-[#294f31]">₹{Number(displayPrice).toLocaleString()}</span><span className="text-sm text-[#687166]">per {displayUnit}</span></p>

                        <dl className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div className="flex min-h-[78px] items-center gap-3 rounded-lg bg-[#f7f7f3] p-4"><Layers3 size={18} strokeWidth={1.7} className="shrink-0 text-[#687166]" /><div><dt className="text-xs text-[#687166]">Available</dt><dd className="mt-1 text-sm font-medium text-[#30382f]">{displayStock} {displayUnit}</dd></div></div>
                            <div className="flex min-h-[78px] items-center gap-3 rounded-lg bg-[#f7f7f3] p-4"><CalendarDays size={18} strokeWidth={1.7} className="shrink-0 text-[#687166]" /><div><dt className="text-xs text-[#687166]">Harvest date</dt><dd className="mt-1 text-sm font-medium text-[#30382f]">{product.harvestDate ? new Date(product.harvestDate).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "Not listed"}</dd></div></div>
                            <div className="flex min-h-[78px] items-center gap-3 rounded-lg bg-[#f7f7f3] p-4"><MapPin size={18} strokeWidth={1.7} className="shrink-0 text-[#687166]" /><div className="min-w-0"><dt className="text-xs text-[#687166]">Farm</dt><dd className="mt-1 truncate text-sm font-medium text-[#30382f]">{displayFarmName}</dd></div></div>
                            <div className="flex min-h-[78px] items-center gap-3 rounded-lg bg-[#f7f7f3] p-4"><Check size={18} strokeWidth={1.7} className="shrink-0 text-[#687166]" /><div><dt className="text-xs text-[#687166]">Growing method</dt><dd className="mt-1 text-sm font-medium text-[#30382f]">{product.isOrganic ? "Organic" : "Conventional"}</dd></div></div>
                        </dl>

                        <div className="mt-7 border-t border-[#20251f]/10 pt-5">
                            <label className="text-sm font-medium text-[#30382f]" htmlFor="product-quantity">Quantity <span className="font-normal text-[#687166]">({displayUnit})</span></label>
                            <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                                <div className="flex h-12 items-center justify-between rounded-md border border-[#20251f]/15 px-1">
                                    <button type="button" aria-label="Decrease quantity" disabled={quantity <= 1} onClick={() => setQuantity((current) => Math.max(1, current - 1))} className="flex h-10 w-10 items-center justify-center rounded text-[#525b51] hover:bg-[#efefe9] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#356b3e]"><Minus size={16} /></button>
                                    <span id="product-quantity" aria-live="polite" className="min-w-10 text-center text-sm font-medium tabular-nums">{quantity}</span>
                                    <button type="button" aria-label="Increase quantity" disabled={quantity >= displayStock} onClick={() => setQuantity((current) => Math.min(displayStock, current + 1))} className="flex h-10 w-10 items-center justify-center rounded text-[#525b51] hover:bg-[#efefe9] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#356b3e]"><Plus size={16} /></button>
                                </div>
                                <button type="button" onClick={handleAddToCart} disabled={displayStock < 1} className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-md bg-[#294f31] px-5 text-sm font-medium text-white transition-colors hover:bg-[#203f27] disabled:cursor-not-allowed disabled:bg-[#d9ddd5] disabled:text-[#858c82] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356b3e]"><ShoppingBasket size={17} />{displayStock > 0 ? "Add to cart" : "Out of stock"}</button>
                            </div>
                            <p className="mt-3 text-xs text-[#687166]">Order total <span className="font-medium tabular-nums text-[#30382f]">₹{(Number(displayPrice) * quantity).toLocaleString()}</span></p>
                        </div>
                    </section>
                </section>

                {farmer && <Link to={`/customer/farmer/${farmer._id}`} className="mt-8 grid gap-6 rounded-xl border border-[#20251f]/10 bg-white p-5 transition-colors hover:border-[#356b3e]/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356b3e] sm:p-7 xl:grid-cols-[1fr_auto] xl:items-center">
                    <div className="flex items-center gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[#edf2e8] text-[#356b3e]"><Sprout size={20} strokeWidth={1.7} /></div>
                        <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h2 className="truncate text-lg font-medium">{farmer.name || displayFarmName}</h2>{farmer.farmDetails?.isVerified && <span className="inline-flex items-center gap-1 text-xs font-medium text-[#356b3e]"><ShieldCheck size={14} /> Verified farmer</span>}</div><p className="mt-1 flex items-center gap-1.5 text-sm text-[#687166]"><MapPin size={14} />{farmer.farmDetails?.location || "Location not listed"}</p></div>
                    </div>
                    <dl className="grid grid-cols-3 gap-3 border-t border-[#20251f]/10 pt-4 text-center xl:border-l xl:border-t-0 xl:pl-8 xl:pt-0">
                        <div><dd className="text-sm font-medium text-[#30382f]">{product.isOrganic ? "Organic" : "Conventional"}</dd><dt className="mt-1 text-xs text-[#687166]">Method</dt></div>
                        <div><dd className="text-sm font-medium tabular-nums text-[#30382f]">{product.farmerStats?.totalProducts || 0}</dd><dt className="mt-1 text-xs text-[#687166]">Listings</dt></div>
                        <div><dd className="text-sm font-medium tabular-nums text-[#30382f]">{product.farmerStats?.totalCategories || 0}</dd><dt className="mt-1 text-xs text-[#687166]">Categories</dt></div>
                    </dl>
                </Link>}

                {relatedProducts.length > 0 && <section className="mt-14">
                    <div className="mb-5 flex items-end justify-between"><div><p className="mb-2 text-sm font-medium text-[#356b3e]">More from the marketplace</p><h2 className="text-2xl font-medium tracking-[-0.03em]">Related produce</h2></div></div>
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        {relatedProducts.map((item) => <Link key={item._id} to={`/customer/product/${item._id}`} className="group overflow-hidden rounded-xl border border-[#20251f]/10 bg-white transition-colors hover:border-[#356b3e]/35 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356b3e]">
                            {item.imageUrl ? <img src={item.imageUrl} alt={item.name} loading="lazy" className="h-44 w-full bg-[#efefe9] object-cover" /> : <div className="flex h-44 items-center justify-center bg-[#efefe9] text-sm text-[#687166]">No image</div>}
                            <div className="p-4"><h3 className="truncate text-base font-medium text-[#20251f] group-hover:text-[#356b3e]">{item.name}</h3><p className="mt-1 text-sm text-[#687166]">{item.farmer?.name || "Local farm"}</p><p className="mt-4 text-base font-medium tabular-nums text-[#294f31]">₹{Number(item.pricePerUnit || 0).toLocaleString()} <span className="text-xs font-normal text-[#687166]">per {item.unit || "kg"}</span></p></div>
                        </Link>)}
                    </div>
                </section>}

                <section id="reviews" className="mt-16 scroll-mt-24">
                    <div className="mb-6"><p className="mb-2 text-sm font-medium text-[#356b3e]">Customer feedback</p><h2 className="text-2xl font-medium tracking-[-0.03em]">Reviews</h2></div>
                    <div className="grid items-start gap-5 lg:grid-cols-[0.85fr_1.15fr]">
                        <section aria-labelledby="review-summary-title" className="rounded-xl border border-[#20251f]/10 bg-white p-5 sm:p-6">
                            <h3 id="review-summary-title" className="text-base font-medium">Rating summary</h3>
                            <div className="mt-5 flex items-center gap-4 border-b border-[#20251f]/10 pb-5"><span className="text-4xl font-medium tabular-nums tracking-[-0.04em] text-[#294f31]">{average.toFixed(1)}</span><div><div className="flex gap-0.5" aria-label={`${average.toFixed(1)} out of 5 stars`}>{[1, 2, 3, 4, 5].map((star) => <Star key={star} size={15} className={star <= Math.round(average) ? "fill-[#b27a2a] text-[#b27a2a]" : "text-[#d6d8d1]"} />)}</div><p className="mt-1 text-xs text-[#687166]">{reviewCount} {reviewCount === 1 ? "review" : "reviews"}</p></div></div>
                            <div className="mt-5 space-y-3">{[5, 4, 3, 2, 1].map((star) => <div key={star} className="flex items-center gap-3 text-sm"><span className="w-8 shrink-0 text-[#687166]">{star} star</span><div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#efefe9]"><div className="h-full rounded-full bg-[#b27a2a]" style={{ width: reviewPercent(star) }} /></div><span className="w-6 text-right text-xs tabular-nums text-[#687166]">{summary[star] || 0}</span></div>)}</div>
                        </section>

                        <div className="space-y-4">
                            {reviews.length === 0 ? <div className="rounded-xl border border-dashed border-[#20251f]/20 bg-white p-8 text-center"><MessageSquare className="mx-auto h-5 w-5 text-[#858c82]" /><p className="mt-3 text-sm font-medium">No reviews yet</p><p className="mt-1 text-sm text-[#687166]">Share your experience with this product.</p></div> : reviews.map((review) => <article key={review._id} className="rounded-xl border border-[#20251f]/10 bg-white p-5">
                                <div className="flex items-start justify-between gap-4"><div><h3 className="text-sm font-medium text-[#30382f]">{review.customer?.name || "Customer"}</h3><p className="mt-1 text-xs text-[#687166]">{reviewDate(review.createdAt)}</p><div className="mt-2 flex gap-0.5" aria-label={`${review.rating} out of 5 stars`}>{[1, 2, 3, 4, 5].map((star) => <Star key={star} size={13} className={star <= review.rating ? "fill-[#b27a2a] text-[#b27a2a]" : "text-[#d6d8d1]"} />)}</div></div>
                                    {user?._id === review.customer?._id && <div className="flex items-center gap-3"><button type="button" onClick={() => { setEditingReviewId(review._id); setRating(review.rating); setComment(review.comment); }} className="text-sm text-[#356b3e] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#356b3e]">Edit</button><button type="button" aria-label="Delete review" onClick={() => handleDeleteReview(review._id)} className="flex h-9 w-9 items-center justify-center rounded-md text-[#687166] hover:bg-[#f7f7f3] hover:text-[#9b4140] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#356b3e]"><Trash2 size={16} /></button></div>}
                                </div><p className="mt-4 text-sm leading-6 text-[#525b51]">{review.comment}</p>
                            </article>)}
                        </div>
                    </div>
                </section>

                <section aria-labelledby="write-review-title" className="mt-6 rounded-xl border border-[#20251f]/10 bg-white p-5 sm:p-7">
                    <div className="max-w-2xl"><h3 id="write-review-title" className="text-lg font-medium">{editingReviewId ? "Update your review" : "Write a review"}</h3><p className="mt-1 text-sm text-[#687166]">Rate the product and share a few details about your experience.</p></div>
                    <div className="mt-6 grid gap-5 lg:grid-cols-[0.7fr_1.3fr] lg:items-end">
                        <fieldset><legend className="text-sm font-medium text-[#30382f]">Your rating</legend><div className="mt-2 flex items-center gap-1">{[1, 2, 3, 4, 5].map((star) => <button key={star} type="button" aria-label={`${star} star${star > 1 ? "s" : ""}`} aria-pressed={rating === star} onClick={() => setRating(star)} className="flex h-10 w-10 items-center justify-center rounded-md hover:bg-[#f7f7f3] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#356b3e]"><Star size={20} className={star <= rating ? "fill-[#b27a2a] text-[#b27a2a]" : "text-[#a2a89e]"} /></button>)}</div></fieldset>
                        <label className="block text-sm font-medium text-[#30382f]" htmlFor="review-comment">Your review<textarea id="review-comment" rows={3} placeholder="What should other customers know?" value={comment} onChange={(event) => setComment(event.target.value)} className="mt-2 w-full resize-y rounded-md border border-[#20251f]/15 bg-[#f7f7f3] p-3 text-sm leading-6 text-[#20251f] placeholder:text-[#858c82] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356b3e]" /></label>
                    </div>
                    <div className="mt-4 flex flex-wrap items-center gap-3"><button type="button" onClick={handleSubmitReview} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-[#294f31] px-4 text-sm font-medium text-white transition-colors hover:bg-[#203f27] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356b3e]"><Send size={15} />{editingReviewId ? "Save review" : "Submit review"}</button>{editingReviewId && <button type="button" onClick={() => { setEditingReviewId(null); setRating(0); setComment(""); }} className="inline-flex min-h-11 items-center gap-2 rounded-md px-4 text-sm text-[#687166] hover:bg-[#f7f7f3]"><X size={15} />Cancel edit</button>}</div>
                </section>
            </main>

            <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#20251f]/10 bg-[#f7f7f3]/95 p-3 backdrop-blur-sm lg:hidden">
                <div className="mx-auto flex max-w-[1440px] items-center gap-3">
                    <div className="flex h-11 items-center rounded-md border border-[#20251f]/15 px-1">
                        <button type="button" aria-label="Decrease quantity" disabled={quantity <= 1} onClick={() => setQuantity((current) => Math.max(1, current - 1))} className="flex h-9 w-9 items-center justify-center rounded text-[#525b51] hover:bg-[#efefe9] disabled:opacity-40"><Minus size={15} /></button>
                        <span className="min-w-8 text-center text-sm font-medium tabular-nums">{quantity}</span>
                        <button type="button" aria-label="Increase quantity" disabled={quantity >= displayStock} onClick={() => setQuantity((current) => Math.min(displayStock, current + 1))} className="flex h-9 w-9 items-center justify-center rounded text-[#525b51] hover:bg-[#efefe9] disabled:opacity-40"><Plus size={15} /></button>
                    </div>
                    <button type="button" onClick={handleAddToCart} disabled={displayStock < 1} className="flex min-h-11 flex-1 items-center justify-between gap-3 rounded-md bg-[#294f31] px-4 text-sm font-medium text-white hover:bg-[#203f27] disabled:bg-[#d9ddd5] disabled:text-[#858c82]">
                        <span>{displayStock > 0 ? "Add to cart" : "Out of stock"}</span><span className="tabular-nums">₹{(Number(displayPrice) * quantity).toLocaleString()}</span>
                    </button>
                </div>
            </div>

            {showAuthModal && <div className="fixed inset-0 z-[100] flex items-center justify-center p-4"><button aria-label="Close login prompt" className="absolute inset-0 bg-[#20251f]/55" onClick={() => setShowAuthModal(false)} /><section role="dialog" aria-modal="true" aria-labelledby="login-required-title" className="relative z-10 w-full max-w-sm rounded-xl border border-[#20251f]/10 bg-[#f7f7f3] p-6"><h2 id="login-required-title" className="text-xl font-medium">Log in to place an order</h2><p className="mt-2 text-sm leading-6 text-[#687166]">Sign in to add this produce to your cart.</p><div className="mt-6 flex gap-3"><button onClick={() => setShowAuthModal(false)} className="min-h-11 flex-1 rounded-md border border-[#20251f]/15 px-4 text-sm font-medium text-[#30382f]">Cancel</button><button onClick={() => { setShowAuthModal(false); navigate("/login"); }} className="min-h-11 flex-1 rounded-md bg-[#294f31] px-4 text-sm font-medium text-white">Log in</button></div></section></div>}

            {demoModal && <div className="fixed inset-0 z-[100] flex items-center justify-center p-4"><button aria-label="Close demo notice" className="absolute inset-0 bg-[#20251f]/55" onClick={() => setDemoModal(false)} /><section role="dialog" aria-modal="true" aria-labelledby="demo-title" className="relative z-10 w-full max-w-sm rounded-xl border border-[#20251f]/10 bg-[#f7f7f3] p-6"><div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#edf2e8] text-[#356b3e]"><ShieldCheck size={19} /></div><h2 id="demo-title" className="mt-4 text-lg font-medium">Demo account notice</h2><p className="mt-2 text-sm leading-6 text-[#687166]">{demoMessage}</p><button onClick={() => setDemoModal(false)} className="mt-5 min-h-11 w-full rounded-md bg-[#294f31] px-4 text-sm font-medium text-white">Got it</button></section></div>}

            <Footer />
        </div>
    );
};

export default ProductDetails;
