
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
    UserCircle,
    Package,
    ShoppingBag,
    ArrowRight,
    LogOut,
    LayoutDashboard,
    Mail,
    ShieldCheck
} from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function DashboardPage() {
    const router = useRouter();

    const [user, setUser] = useState(null);
    const [profile, setProfile] = useState(null);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [orderError, setOrderError] = useState("");

    useEffect(() => {
        const loadDashboard = async () => {
            try {
                const { data: userData, error: userError } =
                    await supabase.auth.getUser();

                if (userError || !userData.user) {
                    router.replace("/login");
                    return;
                }

                setUser(userData.user);

                const { data: profileData, error: profileError } =
                    await supabase
                        .from("profiles")
                        .select("full_name, role")
                        .eq("id", userData.user.id)
                        .maybeSingle();

                if (profileError) {
                    console.error("Profile error:", profileError.message);
                } else {
                    setProfile(profileData);
                }

                const { data: sessionData, error: sessionError } =
                    await supabase.auth.getSession();

                if (sessionError || !sessionData.session?.access_token) {
                    throw new Error("Your login session has expired. Please log in again.");
                }

                const apiUrl =
                    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

                const response = await fetch(`${apiUrl}/api/orders`, {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${sessionData.session.access_token}`
                    }
                });

                const result = await response.json();

                if (!response.ok || !result.success) {
                    throw new Error(result.message || "Unable to load your orders.");
                }

                setOrders(result.orders || []);
            } catch (error) {
                console.error("Dashboard error:", error);
                setOrderError(error.message || "Unable to load orders.");
            } finally {
                setLoading(false);
            }
        };

        loadDashboard();
    }, [router]);

    const handleLogout = async () => {
        const { error } = await supabase.auth.signOut();

        if (error) {
            alert(error.message);
            return;
        }

        router.replace("/");
        router.refresh();
    };

    const displayName =
        profile?.full_name ||
        user?.user_metadata?.full_name ||
        user?.email?.split("@")[0] ||
        "Customer";

    const pendingOrders = orders.filter(
        (order) => order.order_status?.toLowerCase() === "pending"
    ).length;

    const totalOrderValue = orders.reduce(
        (total, order) => total + Number(order.total_amount || 0),
        0
    );

    const formatPrice = (amount) =>
        new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2
        }).format(amount);

    const formatDate = (date) =>
        new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });

    if (loading) {
        return (
            <main className="dashboard-loading">
                <div className="dashboard-spinner"></div>
                <p>Loading your dashboard...</p>
            </main>
        );
    }

    return (
        <main className="dashboard-page">
            <div className="dashboard-container">

                <div className="dashboard-heading">
                    <div>
                        <span className="dashboard-label">
                            <LayoutDashboard size={15} />
                            CUSTOMER DASHBOARD
                        </span>

                        <h1>My Dashboard</h1>
                        <p>Manage your Digital Heroes account and orders.</p>
                    </div>

                    <button
                        className="dashboard-logout"
                        onClick={handleLogout}
                    >
                        <LogOut size={17} />
                        Logout
                    </button>
                </div>

                <section className="dashboard-welcome">
                    <div className="welcome-content">
                        <span className="welcome-tag">WELCOME BACK!</span>

                        <h2>Hello, {displayName}!</h2>

                        <p>
                            Great to see you again! Explore our products,
                            manage your orders and enjoy shopping with us.
                        </p>

                        <Link href="/products" className="welcome-button">
                            Explore Products
                            <ArrowRight size={18} />
                        </Link>
                    </div>

                    <div className="welcome-illustration">
                        <ShoppingBag size={100} strokeWidth={1.2} />
                    </div>
                </section>

                <section className="dashboard-grid">

                    <div className="dashboard-info-card">
                        <div className="dashboard-card-icon blue-icon">
                            <UserCircle size={27} />
                        </div>

                        <div>
                            <span>ACCOUNT TYPE</span>
                            <h3>{profile?.role || "Customer"}</h3>
                            <p>Your account type</p>
                        </div>
                    </div>

                    <div className="dashboard-info-card">
                        <div className="dashboard-card-icon green-icon">
                            <Package size={27} />
                        </div>

                        <div>
                            <span>TOTAL ORDERS</span>
                            <h3>{orders.length}</h3>
                            <p>Your placed orders</p>
                        </div>
                    </div>

                    <div className="dashboard-info-card">
                        <div className="dashboard-card-icon orange-icon">
                            <ShieldCheck size={27} />
                        </div>

                        <div>
                            <span>PENDING ORDERS</span>
                            <h3>{pendingOrders}</h3>
                            <p>Orders awaiting processing</p>
                        </div>
                    </div>

                </section>

                <section className="dashboard-section">
                    <div className="dashboard-section-heading">
                        <div>
                            <h2>Account Information</h2>
                            <p>Your registered account details.</p>
                        </div>
                    </div>

                    <div className="account-info-card">
                        <div className="account-info-row">
                            <div className="account-info-icon">
                                <UserCircle size={21} />
                            </div>

                            <div>
                                <span>Full Name</span>
                                <strong>{displayName}</strong>
                            </div>
                        </div>

                        <div className="account-info-row">
                            <div className="account-info-icon">
                                <Mail size={21} />
                            </div>

                            <div>
                                <span>Email Address</span>
                                <strong>{user?.email}</strong>
                            </div>
                        </div>

                        <div className="account-info-row">
                            <div className="account-info-icon">
                                <ShieldCheck size={21} />
                            </div>

                            <div>
                                <span>Account Type</span>
                                <strong>{profile?.role || "Customer"}</strong>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="dashboard-section">
                    <div className="dashboard-section-heading">
                        <div>
                            <h2>Order Overview</h2>
                            <p>Your total order value.</p>
                        </div>
                    </div>

                    <div className="dashboard-order-value">
                        <span>Total Order Value</span>
                        <h2>{formatPrice(totalOrderValue)}</h2>
                        <p>Value of all orders placed, including pending payments.</p>
                    </div>
                </section>

                <section className="dashboard-section">
                    <div className="dashboard-section-heading">
                        <div>
                            <h2>Recent Orders</h2>
                            <p>Your latest purchases.</p>
                        </div>

                        <Link href="/my-orders" className="view-all-orders">
                            View All <ArrowRight size={16} />
                        </Link>
                    </div>

                    {orderError ? (
                        <div className="dashboard-order-message error">
                            {orderError}
                        </div>
                    ) : orders.length === 0 ? (
                        <div className="dashboard-order-message">
                            <Package size={35} />
                            <h3>No orders yet</h3>
                            <p>Your orders will appear here after checkout.</p>
                            <Link href="/products">Explore Products</Link>
                        </div>
                    ) : (
                        <div className="dashboard-recent-orders">
                            {orders.slice(0, 5).map((order) => (
                                <div className="dashboard-order-row" key={order.id}>
                                    <div className="recent-order-icon">
                                        <Package size={22} />
                                    </div>

                                    <div className="recent-order-details">
                                        <strong>Order #{order.id}</strong>
                                        <span>
                                            {order.created_at
                                                ? formatDate(order.created_at)
                                                : "Date unavailable"}
                                        </span>
                                    </div>

                                    <div className="recent-order-amount">
                                        <strong>
                                            {formatPrice(Number(order.total_amount || 0))}
                                        </strong>
                                        <span className={`order-status ${order.order_status?.toLowerCase() || "unknown"}`}>
                                            {order.order_status || "Unknown"}
                                        </span>
                                    </div>

                                    <Link
                                        href={`/my-orders/${order.id}`}
                                        className="recent-order-link"
                                        aria-label={`View order ${order.id}`}
                                    >
                                        <ArrowRight size={19} />
                                    </Link>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                <section className="dashboard-section">
                    <div className="dashboard-section-heading">
                        <div>
                            <h2>Quick Actions</h2>
                            <p>Everything you need in one place.</p>
                        </div>
                    </div>

                    <div className="dashboard-actions-grid">

                        <Link href="/my-orders" className="dashboard-action-card">
                            <div className="action-icon purple-icon">
                                <Package size={27} />
                            </div>

                            <div>
                                <h3>My Orders</h3>
                                <p>View and track your orders.</p>
                            </div>

                            <ArrowRight size={20} className="action-arrow" />
                        </Link>

                        <Link href="/products" className="dashboard-action-card">
                            <div className="action-icon blue-icon">
                                <ShoppingBag size={27} />
                            </div>

                            <div>
                                <h3>Explore Products</h3>
                                <p>Discover our printing products.</p>
                            </div>

                            <ArrowRight size={20} className="action-arrow" />
                        </Link>

                    </div>
                </section>

            </div>
        </main>
    );
}
