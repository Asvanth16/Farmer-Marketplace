import { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    LoaderCircle,
    LockKeyhole,
    Mail,
    MapPin,
    Sprout,
    UserRound,
    UserRoundCheck,
} from "lucide-react";
import { AuthContext } from "../context/AuthContext";
import loginMarketPhoto from "../assets/login-market-photo.jpg";

const inputClassName = "min-h-12 w-full rounded-md border border-[#20251f]/15 bg-white pl-10 pr-3 text-sm text-[#20251f] placeholder:text-[#858c82] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356b3e]";
const labelClassName = "block text-sm font-medium text-[#30382f]";

function Register() {
    const { register } = useContext(AuthContext);
    const navigate = useNavigate();
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState("customer");
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [location, setLocation] = useState("");
    const [farmingMethod, setFarmingMethod] = useState("organic");

    const handleRoleChange = (nextRole) => {
        setRole(nextRole);
        if (nextRole !== "farmer") {
            setLocation("");
            setFarmingMethod("organic");
        }
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");
        setIsLoading(true);

        try {
            const registrationPayload = {
                name,
                email,
                password,
                role,
                ...(role === "farmer" && {
                    farmDetails: { location, farmingMethod },
                }),
            };

            await register(registrationPayload);
            navigate("/login");
        } catch (err) {
            setError(err.response?.data?.message || "Registration failed. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <main className="min-h-screen bg-[#f7f7f3] text-[#20251f] lg:grid lg:grid-cols-2">
            <section className="relative hidden min-h-screen overflow-hidden lg:flex lg:flex-col lg:justify-between">
                <img
                    src={loginMarketPhoto}
                    alt="A farmer arranging fresh vegetables in wooden market crates"
                    className="absolute inset-0 h-full w-full object-cover object-center"
                />
                <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#151812]/75 via-[#151812]/15 to-[#151812]/25" />
                <Link to="/" className="relative z-10 m-10 inline-flex w-fit items-center gap-2.5 rounded-sm text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white xl:m-14">
                    <Sprout size={21} strokeWidth={1.8} />
                    <span className="text-lg font-semibold tracking-[-0.03em]">AgriMarket</span>
                </Link>
                <div className="relative z-10 max-w-2xl px-10 pb-12 xl:px-14 xl:pb-16">
                    <p className="mb-3 text-sm font-medium text-white/85">Good food starts close to home</p>
                    <h1 className="max-w-xl text-4xl font-medium leading-[1.08] tracking-[-0.04em] text-white xl:text-5xl">
                        Find your place in the local food chain.
                    </h1>
                    <p className="mt-5 max-w-lg text-base leading-7 text-white/85">
                        Create an account to find fresh produce or bring your harvest to nearby customers.
                    </p>
                </div>
            </section>

            <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-8 lg:px-12">
                <div className="w-full max-w-[500px]">
                    <Link to="/" className="mb-9 inline-flex items-center gap-2.5 rounded-sm text-[#20251f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#356b3e] lg:hidden">
                        <Sprout size={20} className="text-[#356b3e]" strokeWidth={1.8} />
                        <span className="text-lg font-semibold tracking-[-0.03em]">AgriMarket</span>
                    </Link>

                    <header className="mb-7">
                        <p className="mb-3 text-sm font-medium text-[#356b3e]">Join the marketplace</p>
                        <h2 className="text-3xl font-medium tracking-[-0.035em]">Create your account</h2>
                        <p className="mt-3 text-sm leading-6 text-[#687166]">Choose how you would like to use AgriMarket.</p>
                    </header>

                    {error && (
                        <div role="alert" className="mb-6 rounded-md border border-[#9b4140]/20 bg-[#f8eeeb] px-4 py-3 text-sm leading-5 text-[#8b4e49]">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label htmlFor="register-name" className={labelClassName}>Full name</label>
                            <div className="relative mt-2">
                                <UserRound aria-hidden="true" size={17} strokeWidth={1.7} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#858c82]" />
                                <input id="register-name" type="text" autoComplete="name" required value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" className={inputClassName} />
                            </div>
                        </div>

                        <div>
                            <label htmlFor="register-email" className={labelClassName}>Email</label>
                            <div className="relative mt-2">
                                <Mail aria-hidden="true" size={17} strokeWidth={1.7} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#858c82]" />
                                <input id="register-email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="name@example.com" className={inputClassName} />
                            </div>
                        </div>

                        <fieldset>
                            <legend className={labelClassName}>I want to join as</legend>
                            <div className="mt-2 grid grid-cols-2 gap-3">
                                <button type="button" aria-pressed={role === "customer"} onClick={() => handleRoleChange("customer")} className={`flex min-h-12 items-center justify-center gap-2 rounded-md border px-3 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356b3e] ${role === "customer" ? "border-[#356b3e] bg-[#edf2e8] text-[#294f31]" : "border-[#20251f]/15 bg-white text-[#687166] hover:border-[#356b3e]/50"}`}>
                                    <UserRoundCheck size={17} strokeWidth={1.7} /> Customer
                                </button>
                                <button type="button" aria-pressed={role === "farmer"} onClick={() => handleRoleChange("farmer")} className={`flex min-h-12 items-center justify-center gap-2 rounded-md border px-3 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356b3e] ${role === "farmer" ? "border-[#356b3e] bg-[#edf2e8] text-[#294f31]" : "border-[#20251f]/15 bg-white text-[#687166] hover:border-[#356b3e]/50"}`}>
                                    <Sprout size={17} strokeWidth={1.7} /> Farmer
                                </button>
                            </div>
                        </fieldset>

                        {role === "farmer" && (
                            <div className="space-y-5 border-l-2 border-[#356b3e]/20 pl-4">
                                <div>
                                    <label htmlFor="farm-location" className={labelClassName}>Farm location</label>
                                    <div className="relative mt-2">
                                        <MapPin aria-hidden="true" size={17} strokeWidth={1.7} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#858c82]" />
                                        <input id="farm-location" type="text" required value={location} onChange={(event) => setLocation(event.target.value)} placeholder="City or region" className={inputClassName} />
                                    </div>
                                </div>
                                <div>
                                    <label htmlFor="farming-method" className={labelClassName}>Farming method</label>
                                    <div className="relative mt-2">
                                        <Sprout aria-hidden="true" size={17} strokeWidth={1.7} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#858c82]" />
                                        <select id="farming-method" value={farmingMethod} onChange={(event) => setFarmingMethod(event.target.value)} className={`${inputClassName} appearance-none`}>
                                            <option value="organic">Organic</option>
                                            <option value="conventional">Conventional</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div>
                            <label htmlFor="register-password" className={labelClassName}>Password</label>
                            <div className="relative mt-2">
                                <LockKeyhole aria-hidden="true" size={17} strokeWidth={1.7} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#858c82]" />
                                <input id="register-password" type="password" autoComplete="new-password" required value={password} onChange={(event) => setPassword(event.target.value)} className={inputClassName} />
                            </div>
                        </div>

                        <button type="submit" disabled={isLoading} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-[#294f31] px-5 text-sm font-medium text-white transition-colors hover:bg-[#203f27] disabled:cursor-wait disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356b3e]">
                            {isLoading ? <><LoaderCircle size={17} className="animate-spin" />Creating account</> : "Create account"}
                        </button>
                    </form>

                    <p className="mt-6 text-center text-sm text-[#687166]">
                        Already have an account? <Link to="/login" className="font-medium text-[#356b3e] underline-offset-4 hover:text-[#294f31] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356b3e]">Sign in</Link>
                    </p>
                </div>
            </section>
        </main>
    );
}

export default Register;
