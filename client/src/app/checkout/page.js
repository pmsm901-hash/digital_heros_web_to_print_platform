
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
    CheckCircle,
    ShoppingBag,
    ArrowRight,
    Package,
    AlertCircle
} from "lucide-react";
import { supabase } from "@/lib/supabase";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function CheckoutPage() {
    const router = useRouter();

    const [cart, setCart] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState("");
    const [placedOrder, setPlacedOrder] = useState(null);

    const [customer, setCustomer] = useState({
        name: "",
        phone: "",
        email: "",
        address: "",
        city: "",
        state: "",
        pincode: "",
    });

    // Verify login and load cart
    useEffect(() => {
        let active = true;

        async function checkLogin() {
            try {
                const { data, error } = await supabase.auth.getUser();

                if (!active) return;

                if (error || !data.user) {
                    router.replace("/login?next=%2Fcheckout");
                    return;
                }

                const savedCart = JSON.parse(
                    localStorage.getItem("digitalHeroesCart") || "[]"
                );

                if (!Array.isArray(savedCart) || savedCart.length === 0) {
                    router.replace("/cart");
                    return;
                }

                setCart(savedCart);

                setCustomer((previous) => ({
                    ...previous,
                    name:
                        data.user.user_metadata?.full_name ||
                        data.user.user_metadata?.name ||
                        "",
                    email: data.user.email || "",
                }));

                setLoading(false);
            } catch (error) {
                console.error("Checkout initialization error:", error);

                if (active) {
                    router.replace("/login?next=%2Fcheckout");
                }
            }
        }

        checkLogin();

        return () => {
            active = false;
        };
    }, [router]);

    // Calculate order summary
    const subtotal = cart.reduce(
        (sum, item) =>
            sum + Number(item.quote?.subtotal || 0),
        0
    );

    const discount = cart.reduce(
        (sum, item) =>
            sum + Number(item.quote?.discountAmount || 0),
        0
    );

    const tax = cart.reduce(
        (sum, item) =>
            sum + Number(item.quote?.taxAmount || 0),
        0
    );

    const total = cart.reduce(
        (sum, item) =>
            sum + Number(item.quote?.total || 0),
        0
    );

    // Format currency
    const formatPrice = (amount) =>
        new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        }).format(Number(amount || 0));

    // Handle customer input
    function handleChange(event) {
        const { name, value } = event.target;

        setCustomer((previous) => ({
            ...previous,
            [name]: value,
        }));
    }

    // Submit order
    async function handleSubmit(event) {
        event.preventDefault();
        setMessage("");

        if (submitting) return;

        // Validate customer details
        if (!customer.name.trim()) {
            setMessage("Please enter your full name.");
            return;
        }

        if (!/^[0-9]{10}$/.test(customer.phone.trim())) {
            setMessage("Enter a valid 10-digit phone number.");
            return;
        }

        if (!customer.address.trim()) {
            setMessage("Please enter your delivery address.");
            return;
        }

        if (!customer.city.trim()) {
            setMessage("Please enter your city.");
            return;
        }

        if (!customer.state.trim()) {
            setMessage("Please enter your state.");
            return;
        }

        if (!/^[0-9]{6}$/.test(customer.pincode.trim())) {
            setMessage("Enter a valid 6-digit PIN code.");
            return;
        }

        if (cart.length === 0) {
            setMessage("Your cart is empty.");
            return;
        }

        setSubmitting(true);

        try {
            // Get authenticated session
            const {
                data: sessionData,
                error: sessionError
            } = await supabase.auth.getSession();

            if (
                sessionError ||
                !sessionData.session?.access_token
            ) {
                router.replace("/login?next=%2Fcheckout");
                return;
            }

            const accessToken =
                sessionData.session.access_token;

            // Prepare order payload
            const orderPayload = {
                name: customer.name.trim(),
                phone: customer.phone.trim(),
                address: customer.address.trim(),
                city: customer.city.trim(),
                state: customer.state.trim(),
                pincode: customer.pincode.trim(),

                items: cart.map((item) => ({
                    productId: Number(item.productId),
                    size: item.size,
                    material: item.material,
                    orientation: item.orientation,
                    quantity: Number(item.quantity),
                })),
            };

            // Send order to backend
            const response = await fetch(
                `${API_URL}/api/orders`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${accessToken}`,
                    },
                    body: JSON.stringify(orderPayload),
                }
            );

            // Read backend response
            const responseText = await response.text();

            let result;

            try {
                result = JSON.parse(responseText);
            } catch {
                throw new Error(
                    `Invalid server response (HTTP ${response.status}). Check your backend terminal.`
                );
            }

            if (!response.ok || !result.success) {
                console.error("Backend order error:", result);

                throw new Error(
                    result.debug ||
                    result.message ||
                    `Order failed with HTTP ${response.status}.`
                );
            }

            if (!result.order || result.order.id == null) {
                throw new Error(
                    "Order was created, but the server did not return an order ID. Check your order history before retrying."
                );
            }

            // Save order confirmation
            setPlacedOrder(result.order);

            // Clear cart only after successful order creation
            localStorage.removeItem("digitalHeroesCart");
            setCart([]);

        } catch (error) {
            console.error("Order submission error:", error);

            setMessage(
                error.message ||
                "Something went wrong. Please try again."
            );
        } finally {
            setSubmitting(false);
        }
    }

    // Loading screen
    if (loading) {
        return (
            <main className="checkout-page">
                <div className="checkout-empty">
                    <h2>Verifying your account...</h2>
                    <p>Please wait.</p>
                </div>
            </main>
        );
    }

    // Order success screen
    if (placedOrder) {
        const orderTotal =
            placedOrder.totalAmount ??
            placedOrder.total_amount ??
            0;

        const paymentStatus =
            placedOrder.paymentStatus ??
            placedOrder.payment_status ??
            "pending";

        const orderStatus =
            placedOrder.orderStatus ??
            placedOrder.order_status ??
            "pending";

        return (
            <main className="order-success-page">
                <div className="order-success-card">

                    <div className="success-icon">
                        <CheckCircle size={55} />
                    </div>

                    <span className="success-tag">
                        ORDER CONFIRMED
                    </span>

                    <h1>Order Placed Successfully!</h1>

                    <p className="success-description">
                        Your order has been created successfully.
                        Thank you for shopping with us!
                    </p>

                    <div className="order-number-box">
                        <span>Order Number</span>
                        <h2>#{placedOrder.id}</h2>
                    </div>

                    <div className="order-details">

                        <div className="order-detail-row">
                            <span>Total Amount</span>
                            <strong>
                                {formatPrice(orderTotal)}
                            </strong>
                        </div>

                        <div className="order-detail-row">
                            <span>Payment Status</span>
                            <strong className="status-pending">
                                {paymentStatus}
                            </strong>
                        </div>

                        <div className="order-detail-row">
                            <span>Order Status</span>
                            <strong className="status-pending">
                                {orderStatus}
                            </strong>
                        </div>

                    </div>

                    <div className="payment-notice">
                        <AlertCircle size={19} />
                        <p>
                            Your payment is pending. Payment gateway
                            integration will be added separately.
                        </p>
                    </div>

                    <div className="success-actions">

                        <Link
                            href="/my-orders"
                            className="view-orders-btn"
                        >
                            <Package size={18} />
                            View My Orders
                        </Link>

                        <Link
                            href="/products"
                            className="continue-shopping-btn"
                        >
                            <ShoppingBag size={18} />
                            Continue Shopping
                            <ArrowRight size={17} />
                        </Link>

                    </div>

                </div>
            </main>
        );
    }

    // Checkout page
    return (
        <main className="checkout-page">
            <div className="checkout-container">

                <div className="checkout-heading">
                    <h1>Checkout</h1>
                    <p>Complete your delivery information.</p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="checkout-layout">

                        {/* Customer information */}
                        <section className="checkout-form-section">

                            <h2>Customer Information</h2>

                            <div className="checkout-form-grid">

                                <div className="checkout-field full-width">
                                    <label>Full Name *</label>

                                    <input
                                        type="text"
                                        name="name"
                                        placeholder="Enter your full name"
                                        value={customer.name}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="checkout-field">
                                    <label>Phone Number *</label>

                                    <input
                                        type="tel"
                                        name="phone"
                                        placeholder="10-digit mobile number"
                                        value={customer.phone}
                                        onChange={handleChange}
                                        maxLength={10}
                                        required
                                    />
                                </div>

                                <div className="checkout-field">
                                    <label>Email Address *</label>

                                    <input
                                        type="email"
                                        name="email"
                                        value={customer.email}
                                        readOnly
                                        required
                                    />
                                </div>

                            </div>

                            <h2 className="delivery-heading">
                                Delivery Address
                            </h2>

                            <div className="checkout-form-grid">

                                <div className="checkout-field full-width">
                                    <label>Full Address *</label>

                                    <textarea
                                        name="address"
                                        placeholder="House number, street, area..."
                                        value={customer.address}
                                        onChange={handleChange}
                                        rows={4}
                                        required
                                    />
                                </div>

                                <div className="checkout-field">
                                    <label>City *</label>

                                    <input
                                        type="text"
                                        name="city"
                                        value={customer.city}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="checkout-field">
                                    <label>State *</label>

                                    <input
                                        type="text"
                                        name="state"
                                        value={customer.state}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="checkout-field">
                                    <label>PIN Code *</label>

                                    <input
                                        type="text"
                                        name="pincode"
                                        value={customer.pincode}
                                        onChange={handleChange}
                                        maxLength={6}
                                        required
                                    />
                                </div>

                            </div>

                        </section>

                        {/* Order summary */}
                        <aside className="checkout-summary">

                            <h2>Order Summary</h2>

                            {cart.map((item, index) => (
                                <div
                                    className="checkout-product"
                                    key={`${item.productId}-${index}`}
                                >
                                    <div>
                                        <h3>{item.name}</h3>
                                        <p>Size: {item.size}</p>
                                        <p>Material: {item.material}</p>
                                        <p>Orientation: {item.orientation}</p>
                                        <p>Quantity: {item.quantity}</p>
                                    </div>

                                    <strong>
                                        {formatPrice(item.quote?.total)}
                                    </strong>
                                </div>
                            ))}

                            <div className="checkout-total-row">
                                <span>Subtotal</span>
                                <span>{formatPrice(subtotal)}</span>
                            </div>

                            <div className="checkout-total-row">
                                <span>Discount</span>
                                <span>- {formatPrice(discount)}</span>
                            </div>

                            <div className="checkout-total-row">
                                <span>Tax</span>
                                <span>{formatPrice(tax)}</span>
                            </div>

                            <div className="checkout-grand-total">
                                <span>Total Amount</span>
                                <strong>{formatPrice(total)}</strong>
                            </div>

                            <button
                                type="submit"
                                className="place-order-button"
                                disabled={submitting}
                            >
                                {submitting
                                    ? "Placing Order..."
                                    : "Place Order"}
                            </button>

                            <Link
                                href="/cart"
                                className="back-cart-link"
                            >
                                ← Back to Cart
                            </Link>

                            {message && (
                                <p
                                    className="checkout-message"
                                    role="alert"
                                >
                                    {message}
                                </p>
                            )}

                        </aside>

                    </div>
                </form>

            </div>
        </main>
    );
}
