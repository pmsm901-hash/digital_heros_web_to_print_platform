
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function CartPage() {
    const [cart, setCart] = useState([]);
    const [loading, setLoading] = useState(true);
    const [updatingIndex, setUpdatingIndex] = useState(null);
    const [message, setMessage] = useState("");

    // Load cart data from localStorage
    useEffect(() => {
        try {
            const savedCart = JSON.parse(
                localStorage.getItem("digitalHeroesCart") || "[]"
            );

            setCart(Array.isArray(savedCart) ? savedCart : []);
        } catch (error) {
            console.error("Unable to load cart:", error);
            setMessage("Unable to load your cart.");
        } finally {
            setLoading(false);
        }
    }, []);

    // Save cart data to localStorage
    const saveCart = (updatedCart) => {
        setCart(updatedCart);

        localStorage.setItem(
            "digitalHeroesCart",
            JSON.stringify(updatedCart)
        );
    };

    // Calculate updated price from backend
    const updateQuantity = async (index, newQuantity) => {
        const quantity = Number(newQuantity);

        if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10000) {
            setMessage("Quantity must be between 1 and 10000.");
            return;
        }

        const item = cart[index];

        try {
            setUpdatingIndex(index);
            setMessage("");

            const response = await fetch(`${API_URL}/api/pricing/quote`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    productId: item.productId,
                    size: item.size,
                    material: item.material,
                    orientation: item.orientation,
                    quantity,
                }),
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Unable to update price."
                );
            }

            const updatedCart = [...cart];

            updatedCart[index] = {
                ...item,
                quantity,
                quote: result.quote,
            };

            saveCart(updatedCart);
            setMessage("Cart updated successfully.");
        } catch (error) {
            setMessage(error.message);
        } finally {
            setUpdatingIndex(null);
        }
    };

    // Remove a product from cart
    const removeItem = (index) => {
        const updatedCart = cart.filter((_, i) => i !== index);

        saveCart(updatedCart);
        setMessage("Product removed from cart.");
    };

    // Calculate cart totals from backend quotes
    const subtotal = cart.reduce(
        (total, item) => total + Number(item.quote?.subtotal || 0),
        0
    );

    const discount = cart.reduce(
        (total, item) =>
            total + Number(item.quote?.discountAmount || 0),
        0
    );

    const tax = cart.reduce(
        (total, item) => total + Number(item.quote?.taxAmount || 0),
        0
    );

    const grandTotal = cart.reduce(
        (total, item) => total + Number(item.quote?.total || 0),
        0
    );

    const formatPrice = (amount) =>
        Number(amount).toLocaleString("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2,
        });

    // Loading screen
    if (loading) {
        return (
            <main className="cart-page">
                <h1>Loading your cart...</h1>
            </main>
        );
    }

    return (
        <main className="cart-page">
            <div className="cart-container">

                <div className="cart-heading">
                    <h1>Your Shopping Cart</h1>
                    <p>Review your products before checkout.</p>
                </div>

                {message && (
                    <div className="cart-message">
                        {message}
                    </div>
                )}

                {cart.length === 0 ? (
                    <div className="empty-cart">
                        <h2>Your cart is empty</h2>
                        <p>Add some products to continue shopping.</p>

                        <Link href="/products" className="cart-button">
                            Browse Products
                        </Link>
                    </div>
                ) : (
                    <div className="cart-layout">

                        {/* Cart products */}
                        <div className="cart-items">

                            {cart.map((item, index) => (
                                <div
                                    className="cart-item"
                                    key={`${item.productId}-${index}`}
                                >
                                    <div className="cart-item-details">
                                        <h2>{item.name}</h2>

                                        <p>Size: {item.size}</p>
                                        <p>Material: {item.material}</p>
                                        <p>Orientation: {item.orientation}</p>

                                        <p>
                                            Unit price:{" "}
                                            {formatPrice(
                                                item.quote?.unitPrice || 0
                                            )}
                                        </p>

                                        <div className="cart-quantity">
                                            <label>
                                                Quantity:
                                            </label>

                                            <button
                                                type="button"
                                                disabled={
                                                    updatingIndex === index ||
                                                    item.quantity <= 1
                                                }
                                                onClick={() =>
                                                    updateQuantity(
                                                        index,
                                                        item.quantity - 1
                                                    )
                                                }
                                            >
                                                -
                                            </button>

                                            <span>{item.quantity}</span>

                                            <button
                                                type="button"
                                                disabled={
                                                    updatingIndex === index ||
                                                    item.quantity >= 10000
                                                }
                                                onClick={() =>
                                                    updateQuantity(
                                                        index,
                                                        item.quantity + 1
                                                    )
                                                }
                                            >
                                                +
                                            </button>

                                            {updatingIndex === index && (
                                                <span>Updating...</span>
                                            )}
                                        </div>

                                        <button
                                            type="button"
                                            className="remove-cart-item"
                                            disabled={
                                                updatingIndex === index
                                            }
                                            onClick={() => removeItem(index)}
                                        >
                                            Remove
                                        </button>
                                    </div>

                                    <div className="cart-item-price">
                                        <strong>
                                            {formatPrice(
                                                item.quote?.total || 0
                                            )}
                                        </strong>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Cart summary */}
                        <div className="cart-summary">
                            <h2>Order Summary</h2>

                            <div className="summary-row">
                                <span>Subtotal</span>
                                <span>{formatPrice(subtotal)}</span>
                            </div>

                            <div className="summary-row">
                                <span>Discount</span>
                                <span>- {formatPrice(discount)}</span>
                            </div>

                            <div className="summary-row">
                                <span>Tax</span>
                                <span>{formatPrice(tax)}</span>
                            </div>

                            <div className="summary-total">
                                <span>Total</span>
                                <strong>
                                    {formatPrice(grandTotal)}
                                </strong>
                            </div>

                            <Link
                                href="/checkout"
                                className="cart-button checkout-button"
                            >
                                Proceed to Checkout
                            </Link>

                            <Link
                                href="/products"
                                className="continue-shopping"
                            >
                                Continue Shopping
                            </Link>
                        </div>
                    </div>
                )}
            </div>
        </main>
    );
}
