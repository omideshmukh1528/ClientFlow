import { useState } from "react";
import {
    Layers,
    Eye,
    EyeOff,
    ArrowRight
} from "lucide-react";

import toast from "react-hot-toast";
import api, { setAccessToken } from "../services/api";

function AuthPage({ onLogin }) {
    const [register, setRegister] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const [form, setForm] = useState({
        name: "",
        email: "",
        password: ""
    });

    function handleChange(e) {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    }

    async function handleSubmit(e) {
        e.preventDefault();

        if (loading) return;
        if (register && !form.name.trim()) {
            toast.error("Name cannot be blank.");
            return;
        }

        setLoading(true);

        try {
            const endpoint = register
                ? "/auth/register"
                : "/auth/login";

            const payload = register
                ? form
                : {
                    email: form.email,
                    password: form.password
                };

            const response = await api.post(
                endpoint,
                payload
            );

            setAccessToken(response.data.token);

            toast.success(response.data.message);

            onLogin(response.data.user);

        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Unable to connect to server"
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="min-h-screen flex">

            {/* Left branding panel */}
            <div className="hidden lg:flex w-1/2 bg-slate-950
                text-white p-16 flex-col justify-between">

                <div className="flex items-center gap-3">
                    <div className="bg-blue-600 p-3 rounded-xl">
                        <Layers size={28} />
                    </div>

                    <h1 className="text-3xl font-bold">
                        ClientFlow
                    </h1>
                </div>

                <div>
                    <h2 className="text-5xl font-bold leading-tight">
                        Manage your clients.
                        <br />

                        <span className="text-blue-400">
                            Grow your business.
                        </span>
                    </h2>

                    <p className="text-slate-400 mt-6 text-lg
                        max-w-md leading-8">
                        Organize clients, manage projects,
                        track payments and stay ahead
                        of every deadline.
                    </p>
                </div>

                <p className="text-slate-500 text-sm">
                    ClientFlow • Business Management
                </p>
            </div>

            {/* Authentication form */}
            <div className="w-full lg:w-1/2 flex items-center
                justify-center bg-white p-6">

                <div className="w-full max-w-md">

                    <div className="flex items-center gap-2
                        mb-10 lg:hidden">

                        <Layers className="text-blue-600" />

                        <h1 className="text-2xl font-bold">
                            ClientFlow
                        </h1>
                    </div>

                    <h2 className="text-3xl font-bold">
                        {register
                            ? "Create your account"
                            : "Welcome back"}
                    </h2>

                    <p className="text-slate-500 mt-2 mb-8">
                        {register
                            ? "Get started with ClientFlow."
                            : "Sign in to your workspace."}
                    </p>

                    <form
                        onSubmit={handleSubmit}
                        className="space-y-5"
                    >
                        {register && (
                            <div>
                                <label
                                    htmlFor="name"
                                    className="font-medium text-sm"
                                >
                                    Full Name
                                </label>

                                <input
                                    id="name"
                                    name="name"
                                    value={form.name}
                                    onChange={handleChange}
                                    placeholder="Enter your name"
                                    autoComplete="name"
                                    required
                                    maxLength={100}
                                    className="w-full mt-2 p-3
                                    border border-slate-300
                                    rounded-xl focus:ring-2
                                    focus:ring-blue-500"
                                />
                            </div>
                        )}

                        <div>
                            <label
                                htmlFor="email"
                                className="font-medium text-sm"
                            >
                                Email Address
                            </label>

                            <input
                                id="email"
                                type="email"
                                name="email"
                                value={form.email}
                                onChange={handleChange}
                                placeholder="you@example.com"
                                autoComplete="email"
                                required
                                className="w-full mt-2 p-3
                                border border-slate-300
                                rounded-xl focus:ring-2
                                focus:ring-blue-500"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="password"
                                className="font-medium text-sm"
                            >
                                Password
                            </label>

                            <div className="relative mt-2">
                                <input
                                    id="password"
                                    type={showPassword
                                        ? "text"
                                        : "password"}
                                    name="password"
                                    value={form.password}
                                    onChange={handleChange}
                                    placeholder="Enter password"
                                    minLength={register ? 8 : 1}
                                    autoComplete={register
                                        ? "new-password"
                                        : "current-password"}
                                    required
                                    className="w-full p-3 pr-12
                                    border border-slate-300
                                    rounded-xl focus:ring-2
                                    focus:ring-blue-500"
                                />

                                <button
                                    type="button"
                                    aria-label="Toggle password visibility"
                                    onClick={() =>
                                        setShowPassword(!showPassword)
                                    }
                                    className="absolute right-4
                                    top-1/2 -translate-y-1/2
                                    text-slate-400"
                                >
                                    {showPassword
                                        ? <EyeOff size={20} />
                                        : <Eye size={20} />}
                                </button>
                            </div>

                            {register && (
                                <p className="text-xs text-slate-500 mt-2">
                                    Minimum 8 characters.
                                </p>
                            )}
                        </div>

                        <button
                            disabled={loading}
                            type="submit"
                            className="w-full bg-blue-600
                            hover:bg-blue-700 text-white
                            py-3.5 rounded-xl font-semibold
                            flex justify-center items-center
                            gap-2 transition disabled:opacity-60"
                        >
                            {loading
                                ? "Please wait..."
                                : register
                                    ? "Create Account"
                                    : "Sign In"}

                            <ArrowRight size={18} />
                        </button>
                    </form>

                    <p className="text-center mt-6 text-slate-500">
                        {register
                            ? "Already have an account?"
                            : "Don't have an account?"}

                        <button
                            type="button"
                            disabled={loading}
                            onClick={() => {
                                setRegister(!register);
                                setShowPassword(false);
                                setForm({
                                    name: "",
                                    email: "",
                                    password: ""
                                });
                            }}
                            className="text-blue-600
                            font-semibold ml-2"
                        >
                            {register ? "Sign In" : "Sign Up"}
                        </button>
                    </p>

                </div>
            </div>
        </div>
    );
}

export default AuthPage;