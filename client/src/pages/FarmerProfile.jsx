import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
    ArrowLeft, BadgeCheck, CalendarDays, ChevronLeft,
    ChevronRight, MapPin, MessageSquare, Send, Sprout, Star, Trash2, X,
} from "lucide-react";
import api from "../api/axios";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const FarmerProfile = () => {
    const { id } = useParams();
    const sliderRef = useRef(null);
    const [farmer, setFarmer] = useState(null);
    const [products, setProducts] = useState([]);
    const [stats, setStats] = useState(null);
    const [farmerReviews, setFarmerReviews] = useState([]);
    const [farmerReviewAverage, setFarmerReviewAverage] = useState(0);
    const [farmerReviewCount, setFarmerReviewCount] = useState(0);
    const [farmerReviewSummary, setFarmerReviewSummary] = useState({});
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState("");
    const [editingReviewId, setEditingReviewId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [demoModal, setDemoModal] = useState(false);
    const [demoMessage, setDemoMessage] = useState("");
    const user = localStorage.getItem("userId") ? { _id: localStorage.getItem("userId") } : null;
    const isDemoCustomer = localStorage.getItem("isDemo") === "true" && localStorage.getItem("role") === "customer";

    const fetchFarmer = useCallback(async () => {
        try {
            const [profileRes, reviewRes] = await Promise.all([
                api.get(`/api/products/farmer-profile/${id}`),
                api.get(`/api/farmer-reviews/${id}`),
            ]);
            setFarmer(profileRes.data.farmer);
            setProducts(profileRes.data.products);
            setStats(profileRes.data.stats);
            setFarmerReviews(reviewRes.data.reviews);
            setFarmerReviewAverage(reviewRes.data.averageRating);
            setFarmerReviewCount(reviewRes.data.reviewCount);
            setFarmerReviewSummary(reviewRes.data.summary);
        } catch (error) {
            console.error("Unable to load farmer profile:", error);
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        // Load this farmer's profile and public review summary from the API.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        fetchFarmer();
    }, [fetchFarmer]);

    const showDemoModal = (message) => {
        setDemoMessage(message);
        setDemoModal(true);
    };

    const updateReviews = async () => {
        const reviewRes = await api.get(`/api/farmer-reviews/${id}`);
        setFarmerReviews(reviewRes.data.reviews);
        setFarmerReviewAverage(reviewRes.data.averageRating);
        setFarmerReviewCount(reviewRes.data.reviewCount);
        setFarmerReviewSummary(reviewRes.data.summary);
    };

    const handleSubmitReview = async () => {
        if (isDemoCustomer) {
            showDemoModal("Review submissions are disabled for the demo customer account.");
            return;
        }
        if (!rating) {
            alert("Please select a rating.");
            return;
        }
        try {
            if (editingReviewId) await api.put(`/api/farmer-reviews/${editingReviewId}`, { rating, comment });
            else await api.post("/api/farmer-reviews", { farmerId: id, rating, comment });
            await updateReviews();
            setRating(0);
            setComment("");
            setEditingReviewId(null);
        } catch (error) {
            console.error("Unable to submit farmer review:", error);
            alert(error.response?.data?.message || "Could not submit your review.");
        }
    };

    const handleDeleteReview = async (reviewId) => {
        try {
            await api.delete(`/api/farmer-reviews/${reviewId}`);
            await updateReviews();
        } catch (error) {
            console.error("Unable to delete farmer review:", error);
            alert(error.response?.data?.message || "Could not delete this review.");
        }
    };

    const joinedDate = farmer?.createdAt ? new Date(farmer.createdAt).toLocaleDateString("en-GB", { month: "long", year: "numeric" }) : null;
    const ratingAverage = Number(farmerReviewAverage || 0);
    const ratingPercent = (star) => farmerReviewCount > 0 ? `${((farmerReviewSummary[star] || 0) / farmerReviewCount) * 100}%` : "0%";

    if (loading) return <div className="flex min-h-screen items-center justify-center gap-3 bg-[#f7f7f3] text-sm text-[#687166]" role="status"><Sprout className="h-5 w-5 text-[#356b3e]" aria-hidden="true" />Loading farmer profile</div>;

    if (!farmer) return <div className="min-h-screen bg-[#f7f7f3] text-[#20251f]"><Navbar /><main className="mx-auto max-w-[1440px] px-5 py-20 text-center sm:px-8"><h1 className="text-2xl font-medium">Farmer profile unavailable</h1><p className="mt-3 text-sm text-[#687166]">This profile may no longer be available.</p><Link to="/customer/marketplace" className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-md bg-[#294f31] px-4 text-sm font-medium text-white hover:bg-[#203f27]"><ArrowLeft size={16} /> Back to marketplace</Link></main><Footer /></div>;

    return (
        <div className="min-h-screen bg-[#f7f7f3] text-[#20251f]">
            <Navbar />
            <main className="mx-auto max-w-[1440px] px-5 py-8 sm:px-8 sm:py-12 lg:px-12">
                <Link to="/customer/marketplace" className="mb-7 inline-flex min-h-10 items-center gap-2 rounded-sm text-sm text-[#356b3e] hover:text-[#294f31] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356b3e]"><ArrowLeft size={16} /> Marketplace</Link>

                <header className="flex flex-col gap-6 rounded-xl border border-[#20251f]/10 bg-white p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
                    <div className="flex min-w-0 items-center gap-4 sm:gap-5">
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#edf2e8] text-[#356b3e] sm:h-16 sm:w-16"><Sprout size={25} strokeWidth={1.6} /></div>
                        <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2.5"><h1 className="text-2xl font-medium tracking-[-0.035em] sm:text-3xl">{farmer.name}</h1>{farmer.farmDetails?.isVerified && <span className="inline-flex items-center gap-1 text-xs font-medium text-[#356b3e]"><BadgeCheck size={15} /> Verified farmer</span>}</div>
                            <p className="mt-2 flex items-center gap-1.5 text-sm text-[#687166]"><MapPin size={15} />{farmer.farmDetails?.location || "Location not listed"}</p>
                            <p className="mt-1 text-sm text-[#525b51]">{farmer.farmDetails?.farmingMethod || "Farming method not listed"}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4 border-t border-[#20251f]/10 pt-4 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
                        <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#f5efe2] text-[#8a6128]"><Star size={19} className="fill-[#b27a2a] text-[#b27a2a]" /></div>
                        <div><p className="text-xl font-medium tabular-nums">{ratingAverage.toFixed(1)} <span className="text-sm font-normal text-[#687166]">/ 5</span></p><a href="#farmer-reviews" className="mt-0.5 block text-sm text-[#687166] underline-offset-4 hover:text-[#294f31] hover:underline">{farmerReviewCount} {farmerReviewCount === 1 ? "review" : "reviews"}</a></div>
                    </div>
                </header>

                <section aria-label="Farm statistics" className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
                    {[
                        { value: stats?.totalProducts || 0, label: "Products listed" },
                        { value: stats?.totalCategories || 0, label: "Categories" },
                        { value: stats?.totalOrders || 0, label: "Orders" },
                        { value: Number(stats?.averageProductRating || 0).toFixed(1), label: "Product rating", sub: `${stats?.totalReviewCount || 0} reviews` },
                    ].map(({ value, label, sub }) => <div key={label} className="rounded-lg border border-[#20251f]/10 bg-white p-4 sm:p-5"><p className="text-2xl font-medium tabular-nums tracking-[-0.03em] text-[#294f31]">{value}</p><p className="mt-1 text-sm text-[#687166]">{label}</p>{sub && <p className="mt-1 text-xs text-[#858c82]">{sub}</p>}</div>)}
                </section>

                <section className="mt-12">
                    <div className="mb-5 flex flex-wrap items-end justify-between gap-4"><div><p className="mb-2 text-sm font-medium text-[#356b3e]">From this farm</p><h2 className="text-2xl font-medium tracking-[-0.03em]">Products</h2></div>{products.length > 1 && <div className="hidden gap-2 sm:flex"><button type="button" aria-label="Scroll products left" onClick={() => sliderRef.current?.scrollBy({ left: -sliderRef.current.clientWidth * 0.8, behavior: "smooth" })} className="flex h-10 w-10 items-center justify-center rounded-md border border-[#20251f]/15 text-[#525b51] hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#356b3e]"><ChevronLeft size={17} /></button><button type="button" aria-label="Scroll products right" onClick={() => sliderRef.current?.scrollBy({ left: sliderRef.current.clientWidth * 0.8, behavior: "smooth" })} className="flex h-10 w-10 items-center justify-center rounded-md border border-[#20251f]/15 text-[#525b51] hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#356b3e]"><ChevronRight size={17} /></button></div>}</div>
                    {products.length === 0 ? <div className="rounded-xl border border-dashed border-[#20251f]/20 bg-white px-5 py-12 text-center"><p className="text-sm text-[#687166]">No products are currently listed by this farm.</p></div> : <div ref={sliderRef} className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-3 [scrollbar-width:thin]">
                        {products.map((product) => <Link key={product._id} to={`/customer/product/${product._id}`} className="group w-[78%] shrink-0 snap-start overflow-hidden rounded-xl border border-[#20251f]/10 bg-white transition-colors hover:border-[#356b3e]/35 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356b3e] sm:w-[44%] lg:w-[30%] xl:w-[23%]">
                            {product.imageUrl ? <img src={product.imageUrl} alt={product.name} loading="lazy" className="h-44 w-full bg-[#efefe9] object-cover" /> : <div className="flex h-44 items-center justify-center bg-[#efefe9] text-sm text-[#687166]">No image</div>}
                            <div className="p-4"><h3 className="truncate text-base font-medium group-hover:text-[#356b3e]">{product.name}</h3><p className="mt-1 text-sm text-[#687166]">{product.category || "Produce"}</p><div className="mt-4 flex items-baseline justify-between gap-2 border-t border-[#20251f]/10 pt-3"><span className="text-base font-medium tabular-nums text-[#294f31]">₹{Number(product.pricePerUnit || 0).toLocaleString()} <span className="text-xs font-normal text-[#687166]">/ {product.unit || "kg"}</span></span><span className="text-xs text-[#687166]">{product.availabilityQuantity || 0} available</span></div></div>
                        </Link>)}
                    </div>}
                </section>

                {stats?.topSellingProducts?.length > 0 && <section className="mt-12 rounded-xl border border-[#20251f]/10 bg-white p-5 sm:p-7">
                    <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#20251f]/10 pb-4"><div><p className="mb-2 text-sm font-medium text-[#356b3e]">Farm activity</p><h2 className="text-xl font-medium">Popular products</h2></div><p className="text-sm text-[#687166]">{stats.totalSales || 0} units sold</p></div>
                    <div className="mt-5 space-y-5">{stats.topSellingProducts.map((product) => <div key={product.name}><div className="mb-2 flex items-center justify-between gap-3 text-sm"><span className="truncate font-medium text-[#30382f]">{product.name}</span><span className="shrink-0 tabular-nums text-[#687166]">{product.quantity} sold</span></div><div className="h-1.5 overflow-hidden rounded-full bg-[#efefe9]"><div className="h-full rounded-full bg-[#668348]" style={{ width: `${Math.min(100, Math.max(0, product.percentage || 0))}%` }} /></div></div>)}</div>
                </section>}

                <section id="farmer-reviews" className="mt-14 scroll-mt-24">
                    <div className="mb-6"><p className="mb-2 text-sm font-medium text-[#356b3e]">Customer feedback</p><h2 className="text-2xl font-medium tracking-[-0.03em]">Farmer reviews</h2></div>
                    <div className="grid items-start gap-5 lg:grid-cols-[0.85fr_1.15fr]">
                        <section aria-labelledby="farmer-rating-summary" className="rounded-xl border border-[#20251f]/10 bg-white p-5 sm:p-6">
                            <h3 id="farmer-rating-summary" className="text-base font-medium">Rating summary</h3>
                            <div className="mt-5 flex items-center gap-4 border-b border-[#20251f]/10 pb-5"><span className="text-4xl font-medium tabular-nums tracking-[-0.04em] text-[#294f31]">{ratingAverage.toFixed(1)}</span><div><div className="flex gap-0.5" aria-label={`${ratingAverage.toFixed(1)} out of 5 stars`}>{[1, 2, 3, 4, 5].map((star) => <Star key={star} size={15} className={star <= Math.round(ratingAverage) ? "fill-[#b27a2a] text-[#b27a2a]" : "text-[#d6d8d1]"} />)}</div><p className="mt-1 text-xs text-[#687166]">{farmerReviewCount} {farmerReviewCount === 1 ? "review" : "reviews"}</p></div></div>
                            <div className="mt-5 space-y-3">{[5, 4, 3, 2, 1].map((star) => <div key={star} className="flex items-center gap-3 text-sm"><span className="w-8 shrink-0 text-[#687166]">{star} star</span><div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#efefe9]"><div className="h-full rounded-full bg-[#b27a2a]" style={{ width: ratingPercent(star) }} /></div><span className="w-6 text-right text-xs tabular-nums text-[#687166]">{farmerReviewSummary[star] || 0}</span></div>)}</div>
                            {joinedDate && <p className="mt-6 flex items-center gap-2 border-t border-[#20251f]/10 pt-4 text-sm text-[#687166]"><CalendarDays size={15} /> On AgriMarket since {joinedDate}</p>}
                        </section>

                        <div className="space-y-4">
                            {farmerReviews.length === 0 ? <div className="rounded-xl border border-dashed border-[#20251f]/20 bg-white p-8 text-center"><MessageSquare className="mx-auto h-5 w-5 text-[#858c82]" /><p className="mt-3 text-sm font-medium">No reviews yet</p><p className="mt-1 text-sm text-[#687166]">Be the first to share your experience.</p></div> : farmerReviews.map((review) => <article key={review._id} className="rounded-xl border border-[#20251f]/10 bg-white p-5">
                                <div className="flex items-start justify-between gap-4"><div><h3 className="text-sm font-medium text-[#30382f]">{review.customer?.name || "Customer"}</h3><p className="mt-1 text-xs text-[#687166]">{new Date(review.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</p><div className="mt-2 flex gap-0.5" aria-label={`${review.rating} out of 5 stars`}>{[1, 2, 3, 4, 5].map((star) => <Star key={star} size={13} className={star <= review.rating ? "fill-[#b27a2a] text-[#b27a2a]" : "text-[#d6d8d1]"} />)}</div></div>
                                    {user?._id === review.customer?._id && <div className="flex items-center gap-2"><button type="button" onClick={() => { setEditingReviewId(review._id); setRating(review.rating); setComment(review.comment); }} className="min-h-9 rounded-md px-2 text-sm text-[#356b3e] hover:bg-[#edf2e8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#356b3e]">Edit</button><button type="button" aria-label="Delete review" onClick={() => handleDeleteReview(review._id)} className="flex h-9 w-9 items-center justify-center rounded-md text-[#687166] hover:bg-[#f8eeeb] hover:text-[#8b4e49] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#356b3e]"><Trash2 size={15} /></button></div>}
                                </div><p className="mt-4 text-sm leading-6 text-[#525b51]">{review.comment}</p>
                            </article>)}
                        </div>
                    </div>
                </section>

                <section aria-labelledby="write-farmer-review" className="mt-6 rounded-xl border border-[#20251f]/10 bg-white p-5 sm:p-7">
                    {user?._id === farmer._id ? <><h2 id="write-farmer-review" className="text-lg font-medium">Your farmer profile</h2><p className="mt-2 text-sm text-[#687166]">You can’t review your own profile.</p></> : <>
                        <div><h2 id="write-farmer-review" className="text-lg font-medium">{editingReviewId ? "Update your review" : "Review this farmer"}</h2><p className="mt-1 text-sm text-[#687166]">Share your experience with the farm and its produce.</p></div>
                        <div className="mt-6 grid gap-5 lg:grid-cols-[0.7fr_1.3fr] lg:items-end">
                            <fieldset><legend className="text-sm font-medium text-[#30382f]">Your rating</legend><div className="mt-2 flex items-center gap-1">{[1, 2, 3, 4, 5].map((star) => <button key={star} type="button" aria-label={`${star} star${star > 1 ? "s" : ""}`} aria-pressed={rating === star} onClick={() => setRating(star)} className="flex h-10 w-10 items-center justify-center rounded-md hover:bg-[#f7f7f3] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#356b3e]"><Star size={20} className={star <= rating ? "fill-[#b27a2a] text-[#b27a2a]" : "text-[#a2a89e]"} /></button>)}</div></fieldset>
                            <label htmlFor="farmer-review-comment" className="block text-sm font-medium text-[#30382f]">Your review<textarea id="farmer-review-comment" rows={3} placeholder="What should other customers know?" value={comment} onChange={(event) => setComment(event.target.value)} className="mt-2 w-full resize-y rounded-md border border-[#20251f]/15 bg-[#f7f7f3] p-3 text-sm leading-6 text-[#20251f] placeholder:text-[#858c82] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356b3e]" /></label>
                        </div>
                        <div className="mt-4 flex flex-wrap gap-3"><button type="button" onClick={handleSubmitReview} className="inline-flex min-h-11 items-center gap-2 rounded-md bg-[#294f31] px-4 text-sm font-medium text-white hover:bg-[#203f27] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356b3e]"><Send size={15} />{editingReviewId ? "Save review" : "Submit review"}</button>{editingReviewId && <button type="button" onClick={() => { setEditingReviewId(null); setRating(0); setComment(""); }} className="inline-flex min-h-11 items-center gap-2 rounded-md px-4 text-sm text-[#687166] hover:bg-[#f7f7f3]"><X size={15} />Cancel edit</button>}</div>
                    </>}
                </section>
            </main>

            {demoModal && <div className="fixed inset-0 z-[100] flex items-center justify-center p-4"><button aria-label="Close demo notice" className="absolute inset-0 bg-[#20251f]/55" onClick={() => setDemoModal(false)} /><section role="dialog" aria-modal="true" aria-labelledby="demo-notice-title" className="relative z-10 w-full max-w-sm rounded-xl border border-[#20251f]/10 bg-[#f7f7f3] p-6"><div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#edf2e8] text-[#356b3e]"><Sprout size={19} /></div><h2 id="demo-notice-title" className="mt-4 text-lg font-medium">Demo account notice</h2><p className="mt-2 text-sm leading-6 text-[#687166]">{demoMessage}</p><button onClick={() => setDemoModal(false)} className="mt-5 min-h-11 w-full rounded-md bg-[#294f31] px-4 text-sm font-medium text-white hover:bg-[#203f27]">Got it</button></section></div>}
            <Footer />
        </div>
    );
};

export default FarmerProfile;
