
"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";

function LoginForm() {
    const router = useRouter();
    const searchParams = useSearchParams();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    const nextPage = searchParams.get("next");

    const handleLogin = async (event) => {
        event.preventDefault();

        setLoading(true);
        setMessage("");

        try {
            const { error } =
                await supabase.auth.signInWithPassword({
                    email,
                    password
                });

            if (error) {
                throw error;
            }

            if (
                nextPage &&
                nextPage.startsWith("/") &&
                !nextPage.startsWith("//")
            ) {
                router.replace(nextPage);
            } else {
                router.replace("/dashboard");
            }

        } catch (error) {
            setMessage(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="auth-page">
            <div className="auth-card">

                <h1>Welcome Back</h1>

                <p>Login to your Digital Heroes account.</p>

                {nextPage === "/checkout" && (
                    <p className="auth-message">
                        Please login to continue with your checkout.
                    </p>
                )}

                <form onSubmit={handleLogin}>
                    <label>Email Address</label>

                    <input
                        type="email"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        autoComplete="email"
                        required
                    />

                    <label>Password</label>

                    <input
                        type="password"
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoComplete="current-password"
                        required
                    />

                    <button type="submit" disabled={loading}>
                        {loading ? "Logging in..." : "Login"}
                    </button>
                </form>

                {message && (
                    <p className="auth-message">
                        {message}
                    </p>
                )}

                <p className="auth-switch">
                    Don't have an account?{" "}
                    <Link href="/register">Register</Link>
                </p>

            </div>
        </main>
    );
}

export default function LoginPage() {
    return (
        <Suspense
            fallback={
                <main className="auth-page">
                    <div className="auth-card">
                        <p>Loading login page...</p>
                    </div>
                </main>
            }
        >
            <LoginForm />
        </Suspense>
    );
}
