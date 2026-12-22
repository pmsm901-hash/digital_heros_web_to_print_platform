
"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
    ArrowLeft,
    Package,
    User,
    MapPin,
    CreditCard,
    Phone,
    Mail
} from "lucide-react";
import { supabase } from "@/lib/supabase";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

function OrderDetailsContent() {
    const params = useParams();
    const router = useRouter();
    const orderId = params.id;

    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        const loadOrder = async () => {
            try {
                setLoading(true);
                setError("");

                const { data, error: sessionError } =
                    await supabase.auth.getSession();

                if (sessionError) throw sessionError;

                if (!data.session?.access_token) {
                    router.replace("/login?next=/admin");
                    return;
                }

                const response = await fetch(
                    `${API_URL}/api/admin/orders/${orderId}`,
                    {
                        headers: {
                            Authorization: `Bearer ${data.session.access_token}`
                        }
                    }
                );

                const result = await response.json();

                if (!response.ok || !result.success) {
                    throw new Error(
                        result.message || "Unable to load order details."
                    );
                }

                if (active) {
                    setOrder(result.order);
                }

            } catch (err) {
                if (active) {
                    setError(err.message || "Unable to load order.");
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        if (orderId) {
            loadOrder();
        }

        return () => {
            active = false;
        };
    }, [orderId, router]);

    const formatPrice = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    })}`;

    if (loading) {
        return (
            <main className="admin-details-page">
                <div className="admin-details-loading">
                    Loading order details...
                </div>
            </main>
        );
    }

    if (error) {
        return (
            <main className="admin-details-page">
                <div className="admin-details-container">
                    <p className="admin-details-error">{error}</p>
                    <Link href="/admin">Back to Admin Dashboard</Link>
                </div>
            </main>
        );
    }

    if (!order) return null;

    return (
        <main className="admin-details-page">
            <div className="admin-details-container">

                <Link href="/admin" className="admin-back-link">
                    <ArrowLeft size={18} />
                    Back to Dashboard
                </Link>

                <div className="admin-details-heading">
                    <div>
                        <h1>Order #{order.id}</h1>
                        <p>Complete customer order information</p>
                    </div>

                    <span className={`admin-order-status ${(order.order_status || "pending").toLowerCase()}`}>
                        {order.order_status || "pending"}
                    </span>
                </div>

                <section className="admin-details-card">
                    <h2>
                        <Package size={20} />
                        Order Information
                    </h2>

                    <div className="admin-details-grid">
                        <div>
                            <span>Order Number</span>
                            <strong>#{order.id}</strong>
                        </div>

                        <div>
                            <span>Order Date</span>
                            <strong>
                                {order.created_at
                                    ? new Date(order.created_at).toLocaleString("en-IN")
                                    : "Not available"}
                            </strong>
                        </div>

                        <div>
                            <span>Order Status</span>
                            <strong>{order.order_status}</strong>
                        </div>

                        <div>
                            <span>Payment Status</span>
                            <strong>{order.payment_status}</strong>
                        </div>
                    </div>
                </section>

                <section className="admin-details-card">
                    <h2>
                        <User size={20} />
                        Customer Information
                    </h2>

                    <div className="admin-details-grid">
                        <div>
                            <span>Customer Name</span>
                            <strong>{order.customer_name || "Not provided"}</strong>
                        </div>

                        <div>
                            <span><Mail size={14} /> Email</span>
                            <strong>{order.customer_email || "Not provided"}</strong>
                        </div>

                        <div>
                            <span><Phone size={14} /> Phone</span>
                            <strong>{order.customer_phone || "Not provided"}</strong>
                        </div>
                    </div>
                </section>

                <section className="admin-details-card">
                    <h2>
                        <MapPin size={20} />
                        Delivery Address
                    </h2>

                    <p className="admin-delivery-address">
                        {[
                            order.delivery_address,
                            order.delivery_city,
                            order.delivery_state,
                            order.delivery_pincode
                        ].filter(Boolean).join(", ") ||
                            "No delivery address provided"}
                    </p>
                </section>

                <section className="admin-details-card">
                    <h2>
                        <Package size={20} />
                        Ordered Products
                    </h2>

                    {order.items?.length > 0 ? (
                        <div className="admin-items-list">
                            {order.items.map((item) => (
                                <div className="admin-item" key={item.id}>
                                    <div>
                                        <h3>
                                            {item.product?.name ||
                                                `Product #${item.product_id}`}
                                        </h3>

                                        <p>Product ID: {item.product_id}</p>
                                        <p>Quantity: {item.quantity}</p>

                                        {item.configuration && (
                                            <div className="admin-configuration">
                                                <strong>Configuration</strong>

                                                {Object.entries(item.configuration).map(
                                                    ([key, value]) => (
                                                        <p key={key}>
                                                            {key}: {String(value)}
                                                        </p>
                                                    )
                                                )}
                                            </div>
                                        )}
                                    </div>

                                    <div className="admin-item-price">
                                        {formatPrice(item.unit_price)}
                                        <span>per unit</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p>No products found for this order.</p>
                    )}
                </section>

                <section className="admin-details-card">
                    <h2>
                        <CreditCard size={20} />
                        Payment Summary
                    </h2>

                    <div className="admin-payment-row">
                        <span>Tax Amount</span>
                        <strong>{formatPrice(order.tax_amount)}</strong>
                    </div>

                    <div className="admin-payment-total">
                        <span>Total Amount</span>
                        <strong>{formatPrice(order.total_amount)}</strong>
                    </div>

                    <p className="admin-payment-status">
                        Payment Status: {order.payment_status}
                    </p>
                </section>

            </div>
        </main>
    );
}

export default function AdminOrderDetailsPage() {
    return (
        <Suspense
            fallback={
                <main className="admin-details-page">
                    <div className="admin-details-loading">
                        Loading order page...
                    </div>
                </main>
            }
        >
            <OrderDetailsContent />
        </Suspense>
    );
}
