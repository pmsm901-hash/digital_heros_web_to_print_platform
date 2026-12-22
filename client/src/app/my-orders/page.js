
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
    Package,
    ArrowLeft,
    ArrowRight,
    ShoppingBag,
    RefreshCw
} from "lucide-react";
import { supabase } from "@/lib/supabase";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function MyOrdersPage() {
    const router = useRouter();

    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        async function loadOrders() {
            try {
                const { data: sessionData, error: sessionError } =
                    await supabase.auth.getSession();

                if (
                    sessionError ||
                    !sessionData.session?.access_token
                ) {
                    router.replace("/login");
                    return;
                }

                const response = await fetch(
                    `${API_URL}/api/orders`,
                    {
                        method: "GET",
                        headers: {
                            Authorization: `Bearer ${sessionData.session.access_token}`
                        }
                    }
                );

                const result = await response.json();

                if (!response.ok || !result.success) {
                    throw new Error(
                        result.message || "Unable to load orders."
                    );
                }

                if (active) {
                    setOrders(result.orders || []);
                }
            } catch (err) {
                console.error("My Orders error:", err);

                if (active) {
                    setError(err.message || "Something went wrong.");
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        loadOrders();

        return () => {
            active = false;
        };
    }, [router]);

    function formatPrice(amount) {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            minimumFractionDigits: 2
        }).format(Number(amount || 0));
    }

    function formatDate(date) {
        if (!date) return "Date unavailable";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    }

    function getStatusClass(status) {
        const value = (status || "unknown").toLowerCase();

        if (["completed", "delivered", "paid"].includes(value)) {
            return "my-order-status success";
        }

        if (["cancelled", "failed"].includes(value)) {
            return "my-order-status danger";
        }

        return "my-order-status pending";
    }

    if (loading) {
        return (
            <main className="my-orders-page">
                <div className="my-orders-loading">
                    <RefreshCw className="loading-icon" size={30} />
                    <p>Loading your orders...</p>
                </div>
            </main>
        );
    }

    return (
        <main className="my-orders-page">
            <div className="my-orders-container">

                <Link href="/dashboard" className="back-dashboard-link">
                    <ArrowLeft size={17} />
                    Back to Dashboard
                </Link>

                <div className="my-orders-heading">
                    <div>
                        <span className="my-orders-label">
                            <Package size={16} />
                            CUSTOMER ACCOUNT
                        </span>

                        <h1>My Orders</h1>

                        <p>
                            View your purchases and track your order status.
                        </p>
                    </div>

                    <div className="orders-count">
                        <Package size={22} />
                        <div>
                            <strong>{orders.length}</strong>
                            <span>Total Orders</span>
                        </div>
                    </div>
                </div>

                {error ? (
                    <div className="my-orders-error">
                        <p>{error}</p>
                        <button onClick={() => window.location.reload()}>
                            Try Again
                        </button>
                    </div>
                ) : orders.length === 0 ? (
                    <div className="my-orders-empty">
                        <div className="empty-orders-icon">
                            <ShoppingBag size={48} />
                        </div>

                        <h2>No Orders Yet</h2>

                        <p>
                            You haven't placed any orders.
                            Explore our products and place your first order.
                        </p>

                        <Link href="/products" className="shop-now-button">
                            Explore Products
                            <ArrowRight size={18} />
                        </Link>
                    </div>
                ) : (
                    <div className="my-orders-list">

                        {orders.map((order) => (
                            <article
                                className="my-order-card"
                                key={order.id}
                            >
                                <div className="my-order-header">
                                    <div className="my-order-number">
                                        <div className="my-order-icon">
                                            <Package size={24} />
                                        </div>

                                        <div>
                                            <span>ORDER NUMBER</span>
                                            <h3>#{order.id}</h3>
                                        </div>
                                    </div>

                                    <span className={getStatusClass(order.order_status)}>
                                        {order.order_status || "Unknown"}
                                    </span>
                                </div>

                                <div className="my-order-information">

                                    <div>
                                        <span>Order Date</span>
                                        <strong>
                                            {formatDate(order.created_at)}
                                        </strong>
                                    </div>

                                    <div>
                                        <span>Total Amount</span>
                                        <strong className="my-order-price">
                                            {formatPrice(order.total_amount)}
                                        </strong>
                                    </div>

                                    <div>
                                        <span>Payment Status</span>
                                        <strong className={getStatusClass(order.payment_status)}>
                                            {order.payment_status || "Unknown"}
                                        </strong>
                                    </div>

                                </div>

                                <div className="my-order-footer">
                                    <span>
                                        Order #{order.id}
                                    </span>

                                    <Link href={`/my-orders/${order.id}`}>
                                        View Details
                                        <ArrowRight size={17} />
                                    </Link>
                                </div>
                            </article>
                        ))}

                    </div>
                )}

            </div>
        </main>
    );
}
