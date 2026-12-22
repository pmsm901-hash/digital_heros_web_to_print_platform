
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import {
    ArrowLeft,
    Package,
    MapPin,
    Calendar,
    CreditCard,
    RefreshCw
} from "lucide-react";

import { supabase } from "@/lib/supabase";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function OrderDetailsPage() {
    const router = useRouter();

    const [orderId, setOrderId] = useState("");
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const segments = window.location.pathname
            .split("/")
            .filter(Boolean);

        setOrderId(segments[segments.length - 1] || "");
    }, []);

    useEffect(() => {
        if (!orderId) return;

        let active = true;

        async function loadOrder() {
            try {
                setLoading(true);
                setError("");

                const {
                    data: sessionData,
                    error: sessionError
                } = await supabase.auth.getSession();

                if (sessionError) {
                    throw sessionError;
                }

                const accessToken =
                    sessionData.session?.access_token;

                if (!accessToken) {
                    router.replace("/login");
                    return;
                }

                const response = await fetch(
                    `${API_URL}/api/orders/${orderId}`,
                    {
                        method: "GET",
                        headers: {
                            Authorization: `Bearer ${accessToken}`
                        }
                    }
                );

                const result = await response.json();

                if (!response.ok || !result.success) {
                    throw new Error(
                        result.message ||
                        "Unable to load order details."
                    );
                }

                if (active) {
                    setOrder(result.order);
                }
            } catch (err) {
                console.error("Order details error:", err);

                if (active) {
                    setError(
                        err.message || "Unable to load order."
                    );
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        loadOrder();

        return () => {
            active = false;
        };
    }, [orderId, router]);

    const formatPrice = (amount) =>
        new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            minimumFractionDigits: 2
        }).format(Number(amount || 0));

    const formatDate = (date) =>
        date
            ? new Date(date).toLocaleString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit"
            })
            : "Not available";

    const statusClass = (status) => {
        const value = (status || "").toLowerCase();

        if (["completed", "delivered", "paid"].includes(value)) {
            return "detail-status success";
        }

        if (["cancelled", "failed"].includes(value)) {
            return "detail-status danger";
        }

        return "detail-status pending";
    };

    if (loading) {
        return (
            <main className="order-details-page">
                <div className="order-details-loading">
                    <RefreshCw size={30} />
                    <p>Loading order details...</p>
                </div>
            </main>
        );
    }

    if (error || !order) {
        return (
            <main className="order-details-page">
                <div className="order-details-error">
                    <h2>Unable to load order</h2>

                    <p>
                        {error || "Order not found."}
                    </p>

                    <Link href="/my-orders">
                        Back to My Orders
                    </Link>
                </div>
            </main>
        );
    }

    const items = order.items || [];

    const totalAmount = Number(order.total_amount || 0);
    const taxAmount = Number(order.tax_amount || 0);

    const subtotal = items.reduce(
        (sum, item) =>
            sum +
            Number(item.unit_price || 0) *
            Number(item.quantity || 0),
        0
    );

    return (
        <main className="order-details-page">
            <div className="order-details-container">

                <Link
                    href="/my-orders"
                    className="order-back-link"
                >
                    <ArrowLeft size={18} />
                    Back to My Orders
                </Link>

                <div className="order-details-heading">
                    <div>
                        <span>ORDER DETAILS</span>
                        <h1>Order #{order.id}</h1>
                        <p>Review your order information.</p>
                    </div>

                    <span className={statusClass(order.order_status)}>
                        {order.order_status || "Unknown"}
                    </span>
                </div>

                <section className="order-detail-summary">

                    <div>
                        <Calendar size={22} />

                        <div>
                            <span>Order Date</span>

                            <strong>
                                {formatDate(order.created_at)}
                            </strong>
                        </div>
                    </div>

                    <div>
                        <CreditCard size={22} />

                        <div>
                            <span>Payment Status</span>

                            <strong className={statusClass(order.payment_status)}>
                                {order.payment_status || "Unknown"}
                            </strong>
                        </div>
                    </div>

                </section>

                <section className="order-detail-section">
                    <h2>
                        <Package size={22} />
                        Ordered Products
                    </h2>

                    {items.length === 0 ? (
                        <p>No product information available.</p>
                    ) : (
                        <div className="order-detail-products">

                            {items.map((item) => {
                                const config = item.configuration || {};

                                const productName =
                                    config.productName ||
                                    config.name ||
                                    `Product #${item.product_id}`;

                                const lineTotal =
                                    Number(item.unit_price || 0) *
                                    Number(item.quantity || 0);

                                return (
                                    <div
                                        className="order-detail-product"
                                        key={item.id}
                                    >
                                        <div className="order-product-icon">
                                            <Package size={28} />
                                        </div>

                                        <div className="order-product-info">
                                            <h3>{productName}</h3>

                                            <p>
                                                Size: {config.size || "N/A"}
                                            </p>

                                            <p>
                                                Material: {config.material || "N/A"}
                                            </p>

                                            <p>
                                                Orientation: {config.orientation || "N/A"}
                                            </p>

                                            <p>
                                                Quantity: {item.quantity}
                                            </p>
                                        </div>

                                        <div className="order-product-price">
                                            <strong>
                                                {formatPrice(lineTotal)}
                                            </strong>

                                            <span>
                                                {formatPrice(item.unit_price)} / unit
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}

                        </div>
                    )}
                </section>

                <section className="order-detail-section">
                    <h2>
                        <MapPin size={22} />
                        Delivery Information
                    </h2>

                    <div className="order-delivery-info">

                        <p>
                            <strong>Name:</strong>{" "}
                            {order.customer_name || "Not available"}
                        </p>

                        <p>
                            <strong>Phone:</strong>{" "}
                            {order.customer_phone || "Not available"}
                        </p>

                        <p>
                            <strong>Email:</strong>{" "}
                            {order.customer_email || "Not available"}
                        </p>

                        <p>
                            <strong>Address:</strong>{" "}
                            {order.delivery_address || "Not available"}
                        </p>

                        <p>
                            <strong>City:</strong>{" "}
                            {order.delivery_city || "Not available"}
                        </p>

                        <p>
                            <strong>State:</strong>{" "}
                            {order.delivery_state || "Not available"}
                        </p>

                        <p>
                            <strong>PIN Code:</strong>{" "}
                            {order.delivery_pincode || "Not available"}
                        </p>

                    </div>
                </section>

                <section className="order-detail-section">
                    <h2>Payment Summary</h2>

                    <div className="order-payment-summary">

                        <div>
                            <span>Products Subtotal</span>
                            <strong>{formatPrice(subtotal)}</strong>
                        </div>

                        <div>
                            <span>Tax</span>
                            <strong>{formatPrice(taxAmount)}</strong>
                        </div>

                        <div className="order-payment-total">
                            <span>Total Amount</span>
                            <strong>{formatPrice(totalAmount)}</strong>
                        </div>

                        <p>
                            Payment Status:{" "}
                            <strong>
                                {order.payment_status || "Pending"}
                            </strong>
                        </p>

                    </div>
                </section>

                <div className="order-detail-actions">
                    <Link href="/products">
                        Continue Shopping
                    </Link>
                </div>

            </div>
        </main>
    );
}
