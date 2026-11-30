import { useContext, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { LoaderCircle, LockKeyhole, Mail, Sprout } from "lucide-react";
import { AuthContext } from "../context/AuthContext";
import loginMarketPhoto from "../assets/login-market-photo.jpg";

function Login() {
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();
    const location = useLocation();
    const [email, setEmail] = useState(location.state?.email || "");
    const [password, setPassword] = useState(location.state?.password || "");
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");
        setIsLoading(true);
        try {
            const data = await login(email, password);
            if (data?.user?.name) {
                localStorage.setItem("userName", data.user.name);
                localStorage.setItem("userId", data.user._id);
                localStorage.setItem("role", data.user.role);
            } else if (data?.name) {
                localStorage.setItem("userName", data.name);
                localStorage.setItem("userId", data._id);
                localStorage.setItem("role", data.role);
            }
            const demoEmails = ["customer@demo.com", "farmer@demo.com", "admin@demo.com"];
            localStorage.setItem("isDemo", demoEmails.includes(email));
            if (data.role === "admin") navigate("/admin/dashboard");
            else if (data.role === "farmer") navigate("/farmer/dashboard");
            else navigate("/customer/marketplace");
        } catch (err) {
            setError(err.response?.data?.message || "Invalid email or password.");
            setPassword("");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <main className="min-h-screen bg-[#f7f7f3] text-[#20251f] lg:grid lg:grid-cols-2">
            <section className="relative hidden h-screen min-h-[680px] overflow-hidden lg:flex lg:flex-col lg:justify-between">
                <img src={loginMarketPhoto} alt="A farmer arranging fresh vegetables in wooden market crates" className="absolute inset-0 h-full w-full object-cover object-center" />
                <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#151812]/75 via-[#151812]/15 to-[#151812]/25" />
                <Link to="/" className="relative z-10 m-10 inline-flex w-fit items-center gap-2.5 rounded-sm text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white xl:m-14"><Sprout size={21} className="text-white" strokeWidth={1.8} /><span className="text-lg font-semibold tracking-[-0.03em]">AgriMarket</span></Link>
                <div className="relative z-10 max-w-2xl px-10 pb-12 xl:px-14 xl:pb-16">
                    <p className="mb-3 text-sm font-medium text-white/85">A marketplace for local farms</p>
                    <h1 className="max-w-xl text-4xl font-medium leading-[1.08] tracking-[-0.04em] text-white xl:text-5xl">Fresh from the farm, ready for your table</h1>
                    <p className="mt-5 max-w-lg text-base leading-7 text-white/85">Shop produce listed by farmers, or sign in to manage your farm and orders.</p>
                </div>
            </section>

            <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-8 lg:px-12">
                <div className="w-full max-w-[440px]">
                    <Link to="/" className="mb-10 inline-flex items-center gap-2.5 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#356b3e] lg:hidden"><Sprout size={20} className="text-[#356b3e]" strokeWidth={1.8} /><span className="text-lg font-semibold tracking-[-0.03em]">AgriMarket</span></Link>
                    <div className="mb-8"><p className="mb-3 text-sm font-medium text-[#356b3e]">Your marketplace account</p><h2 className="text-3xl font-medium tracking-[-0.035em]">Sign in</h2><p className="mt-3 text-sm leading-6 text-[#687166]">Access your orders, listings, and marketplace workspace.</p></div>

                    {location.state?.email && <div className="mb-6 rounded-lg border border-[#356b3e]/15 bg-[#edf2e8] p-4"><p className="text-sm font-medium text-[#294f31]">Demo account selected</p><p className="mt-1 text-sm leading-5 text-[#525b51]">The demo credentials are filled in. Submit the form to continue.</p></div>}
                    {error && <div role="alert" className="mb-6 rounded-md border border-[#9b4140]/20 bg-[#f8eeeb] px-4 py-3 text-sm leading-5 text-[#8b4e49]">{error}</div>}

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div><label htmlFor="login-email" className="block text-sm font-medium text-[#30382f]">Email</label><div className="relative mt-2"><Mail aria-hidden="true" size={17} strokeWidth={1.7} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#858c82]" /><input id="login-email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="name@example.com" className="min-h-12 w-full rounded-md border border-[#20251f]/15 bg-white pl-10 pr-3 text-sm text-[#20251f] placeholder:text-[#858c82] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356b3e]" /></div></div>
                        <div><label htmlFor="login-password" className="block text-sm font-medium text-[#30382f]">Password</label><div className="relative mt-2"><LockKeyhole aria-hidden="true" size={17} strokeWidth={1.7} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#858c82]" /><input id="login-password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} className="min-h-12 w-full rounded-md border border-[#20251f]/15 bg-white pl-10 pr-3 text-sm text-[#20251f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356b3e]" /></div></div>
                        <button type="submit" disabled={isLoading} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-[#294f31] px-5 text-sm font-medium text-white transition-colors hover:bg-[#203f27] disabled:cursor-wait disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356b3e]">{isLoading ? <><LoaderCircle size={17} className="animate-spin" />Signing in</> : "Sign in"}</button>
                    </form>

                    <p className="mt-6 text-center text-sm text-[#687166]">New to AgriMarket? <Link to="/register" className="font-medium text-[#356b3e] underline-offset-4 hover:text-[#294f31] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356b3e]">Create an account</Link></p>
                </div>
            </section>
        </main>
    );
}

export default Login;
