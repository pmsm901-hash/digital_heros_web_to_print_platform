
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    LayoutDashboard,
    ShoppingBag,
    Clock,
    CheckCircle,
    IndianRupee,
    RefreshCw,
    Package,
    LogOut,
    Eye
} from "lucide-react";

import { supabase } from "@/lib/supabase";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const STATUSES = [
    "quote",
    "pending",
    "processing",
    "shipped",
    "delivered",
    "completed",
    "cancelled"
];

export default function AdminPage() {
    const [orders, setOrders] = useState([]);
    const [stats, setStats] = useState({
        totalOrders: 0,
        pendingOrders: 0,
        completedOrders: 0,
        totalRevenue: 0
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [updatingId, setUpdatingId] = useState(null);
    const [adminName, setAdminName] = useState("Administrator");

    async function getAccessToken() {
        const { data, error } = await supabase.auth.getSession();

        if (error) throw error;

        if (!data.session?.access_token) {
            window.location.href = "/login?next=/admin";
            return null;
        }

        return data.session.access_token;
    }

    async function loadDashboard() {
        try {
            setLoading(true);
            setError("");

            const token = await getAccessToken();

            if (!token) return;

            const { data: userData } = await supabase.auth.getUser();

            setAdminName(
                userData.user?.user_metadata?.full_name ||
                userData.user?.email ||
                "Administrator"
            );

            const headers = {
                Authorization: `Bearer ${token}`
            };

            const [ordersResponse, statsResponse] = await Promise.all([
                fetch(`${API_URL}/api/admin/orders`, { headers }),
                fetch(`${API_URL}/api/admin/stats`, { headers })
            ]);

            const ordersResult = await ordersResponse.json();
            const statsResult = await statsResponse.json();

            if (!ordersResponse.ok || !ordersResult.success) {
                if (ordersResponse.status === 403) {
                    throw new Error(
                        "You do not have administrator access."
                    );
                }

                throw new Error(
                    ordersResult.message || "Unable to load orders."
                );
            }

            if (!statsResponse.ok || !statsResult.success) {
                throw new Error(
                    statsResult.message || "Unable to load statistics."
                );
            }

            setOrders(ordersResult.orders || []);
            setStats(statsResult.stats);

        } catch (err) {
            console.error("Admin dashboard error:", err);
            setError(err.message || "Unable to load dashboard.");
        } finally {
            setLoading(false);
        }
    }

    async function updateOrderStatus(orderId, status) {
        try {
            setUpdatingId(orderId);
            setError("");

            const token = await getAccessToken();

            if (!token) return;

            const response = await fetch(
                `${API_URL}/api/admin/orders/${orderId}/status`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({ status })
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Unable to update order."
                );
            }

            await loadDashboard();

        } catch (err) {
            console.error("Order update error:", err);
            setError(err.message || "Unable to update order.");
        } finally {
            setUpdatingId(null);
        }
    }

    async function logout() {
        await supabase.auth.signOut();
        window.location.href = "/login";
    }

    useEffect(() => {
        loadDashboard();
    }, []);

    const formatPrice = (amount) =>
        new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2
        }).format(Number(amount || 0));

    const formatDate = (date) =>
        date
            ? new Date(date).toLocaleString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric"
            })
            : "N/A";

    if (loading) {
        return (
            <main className="admin-page">
                <div className="admin-loading">
                    <RefreshCw size={30} />
                    <p>Loading admin dashboard...</p>
                </div>
            </main>
        );
    }

    return (
        <main className="admin-page">
            <div className="admin-container">

                <header className="admin-header">
                    <div className="admin-brand">
                        <div className="admin-brand-icon">
                            <LayoutDashboard size={25} />
                        </div>

                        <div>
                            <h1>Admin Dashboard</h1>
                            <p>Digital Heroes Management</p>
                        </div>
                    </div>

                    <div className="admin-header-actions">
                        <span>Welcome, {adminName}</span>

                        <button onClick={logout}>
                            <LogOut size={17} />
                            Logout
                        </button>
                    </div>
                </header>

                {error && (
                    <div className="admin-error">
                        {error}
                        <button onClick={loadDashboard}>
                            Try Again
                        </button>
                    </div>
                )}

                <section className="admin-welcome">
                    <div>
                        <span>OVERVIEW</span>
                        <h2>Order Management</h2>
                        <p>
                            Monitor customer orders and manage their progress.
                        </p>
                    </div>

                    <button
                        className="admin-refresh"
                        onClick={loadDashboard}
                    >
                        <RefreshCw size={17} />
                        Refresh
                    </button>
                </section>

                <section className="admin-stats">

                    <div className="admin-stat-card">
                        <div className="admin-stat-icon blue">
                            <ShoppingBag size={23} />
                        </div>
                        <span>Total Orders</span>
                        <strong>{stats.totalOrders}</strong>
                    </div>

                    <div className="admin-stat-card">
                        <div className="admin-stat-icon orange">
                            <Clock size={23} />
                        </div>
                        <span>Pending Orders</span>
                        <strong>{stats.pendingOrders}</strong>
                    </div>

                    <div className="admin-stat-card">
                        <div className="admin-stat-icon green">
                            <CheckCircle size={23} />
                        </div>
                        <span>Completed Orders</span>
                        <strong>{stats.completedOrders}</strong>
                    </div>

                    <div className="admin-stat-card">
                        <div className="admin-stat-icon purple">
                            <IndianRupee size={23} />
                        </div>
                        <span>Paid Revenue</span>
                        <strong>{formatPrice(stats.totalRevenue)}</strong>
                    </div>

                </section>

                <section className="admin-orders-section">

                    <div className="admin-section-heading">
                        <div>
                            <h2>
                                <Package size={22} />
                                Customer Orders
                            </h2>
                            <p>
                                View and manage all customer orders.
                            </p>
                        </div>

                        <span>{orders.length} Orders</span>
                    </div>

                    {orders.length === 0 ? (
                        <div className="admin-empty">
                            <ShoppingBag size={38} />
                            <h3>No orders found</h3>
                            <p>Customer orders will appear here.</p>
                        </div>
                    ) : (
                        <div className="admin-table-wrapper">
                            <table className="admin-table">

                                <thead>
                                    <tr>
                                        <th>Order</th>
                                        <th>Customer</th>
                                        <th>Date</th>
                                        <th>Amount</th>
                                        <th>Payment</th>
                                        <th>Order Status</th>
                                        <th>Update Status</th>
                                        <th>Details</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {orders.map((order) => (
                                        <tr key={order.id}>

                                            <td>
                                                <strong>#{order.id}</strong>
                                            </td>

                                            <td>
                                                <strong>
                                                    {order.customer_name || "Customer"}
                                                </strong>
                                                <small>
                                                    {order.customer_email || "N/A"}
                                                </small>
                                            </td>

                                            <td>
                                                {formatDate(order.created_at)}
                                            </td>

                                            <td>
                                                <strong>
                                                    {formatPrice(order.total_amount)}
                                                </strong>
                                            </td>

                                            <td>
                                                <span className="admin-payment-status">
                                                    {order.payment_status || "pending"}
                                                </span>
                                            </td>

                                            <td>
                                                <span
                                                    className={`admin-status ${(order.order_status || "pending").toLowerCase()}`}
                                                >
                                                    {order.order_status || "pending"}
                                                </span>
                                            </td>

                                            <td>
                                                <select
                                                    value={order.order_status || "pending"}
                                                    disabled={updatingId === order.id}
                                                    onChange={(e) =>
                                                        updateOrderStatus(
                                                            order.id,
                                                            e.target.value
                                                        )
                                                    }
                                                >
                                                    {STATUSES.map((status) => (
                                                        <option
                                                            key={status}
                                                            value={status}
                                                        >
                                                            {status.charAt(0).toUpperCase() +
                                                                status.slice(1)}
                                                        </option>
                                                    ))}
                                                </select>

                                                {updatingId === order.id && (
                                                    <small>Updating...</small>
                                                )}
                                            </td>

                                            <td>
                                                <Link
                                                    href={`/admin/orders/${order.id}`}
                                                    className="admin-view-details"
                                                >
                                                    <Eye size={16} />
                                                    View Details
                                                </Link>
                                            </td>

                                        </tr>
                                    ))}
                                </tbody>

                            </table>
                        </div>
                    )}

                </section>

                <footer className="admin-footer">
                    Digital Heroes Admin Panel
                    <Link href="/">Visit Website</Link>
                </footer>

            </div>
        </main>
    );
}
