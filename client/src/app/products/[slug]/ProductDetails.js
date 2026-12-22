
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function ProductDetails({ slug }) {
    const [product, setProduct] = useState(null);

    // Product configuration states
    const [size, setSize] = useState("Small");
    const [material, setMaterial] = useState("Standard");
    const [orientation, setOrientation] = useState("Portrait");
    const [quantity, setQuantity] = useState("10");

    // Price and loading states
    const [quote, setQuote] = useState(null);
    const [loading, setLoading] = useState(true);
    const [priceLoading, setPriceLoading] = useState(false);
    const [message, setMessage] = useState("");

    // Backend API URL
    const apiUrl =
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

    // Load product details from backend
    useEffect(() => {
        const loadProduct = async () => {
            try {
                setLoading(true);
                setMessage("");

                const response = await fetch(
                    `${apiUrl}/api/products`
                );

                const result = await response.json();

                if (!response.ok || !result.success) {
                    throw new Error(
                        result.message || "Unable to load products"
                    );
                }

                // Find product using its slug
                const foundProduct = result.products.find(
                    (item) => item.slug === slug
                );

                if (!foundProduct) {
                    throw new Error("Product not found");
                }

                setProduct(foundProduct);

            } catch (error) {
                setMessage(error.message);
            } finally {
                setLoading(false);
            }
        };

        if (slug) {
            loadProduct();
        }
    }, [slug, apiUrl]);

    // Calculate price whenever configuration changes
    useEffect(() => {
        if (!product) return;

        let isActive = true;

        const calculatePrice = async () => {
            try {
                setPriceLoading(true);
                setQuote(null);
                setMessage("");

                const response = await fetch(
                    `${apiUrl}/api/pricing/quote`,
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            productId: product.id,
                            size,
                            material,
                            orientation,
                            quantity: Number(quantity)
                        })
                    }
                );

                const result = await response.json();

                if (!response.ok || !result.success) {
                    throw new Error(
                        result.message || "Price calculation failed"
                    );
                }

                if (isActive) {
                    setQuote(result.quote);
                }

            } catch (error) {
                if (isActive) {
                    setQuote(null);
                    setMessage(error.message);
                }
            } finally {
                if (isActive) {
                    setPriceLoading(false);
                }
            }
        };

        calculatePrice();

        // Prevent an old request from updating the latest selection
        return () => {
            isActive = false;
        };

    }, [
        product,
        size,
        material,
        orientation,
        quantity,
        apiUrl
    ]);

    // Add configured product to local cart
    const addToCart = () => {
        if (!quote || !product) return;

        try {
            const cartItem = {
                productId: product.id,
                name: product.name,
                slug: product.slug,
                size,
                material,
                orientation,
                quantity: Number(quantity),
                quote
            };

            const existingCart = JSON.parse(
                localStorage.getItem("digitalHeroesCart") || "[]"
            );

            existingCart.push(cartItem);

            localStorage.setItem(
                "digitalHeroesCart",
                JSON.stringify(existingCart)
            );

            setMessage("Product added to your cart successfully!");

        } catch (error) {
            setMessage("Unable to add product to cart.");
        }
    };

    // Loading screen
    if (loading) {
        return (
            <main className="product-details">
                <div className="product-details-container">
                    <h2>Loading product...</h2>
                </div>
            </main>
        );
    }

    // Product not found
    if (!product) {
        return (
            <main className="product-details">
                <div className="product-details-container">
                    <h1>Product not found</h1>
                    <p>{message}</p>

                    <Link href="/products">
                        Back to Products
                    </Link>
                </div>
            </main>
        );
    }

    return (
        <main className="product-details">

            <div className="product-details-container">

                {/* Product Image */}
                <div className="product-details-image">
                    <img
                        src={
                            product.image_url ||
                            "https://placehold.co/700x500?text=Digital+Heroes"
                        }
                        alt={product.name}
                    />
                </div>

                {/* Product Configuration */}
                <div className="product-config">

                    <Link href="/products">
                        ← All Products
                    </Link>

                    <h1>{product.name}</h1>

                    <p>{product.description}</p>

                    {/* Size Selection */}
                    <label htmlFor="product-size">
                        Choose Size
                    </label>

                    <select
                        id="product-size"
                        value={size}
                        onChange={(e) => setSize(e.target.value)}
                    >
                        <option value="Small">Small</option>
                        <option value="Medium">Medium</option>
                        <option value="Large">Large</option>
                    </select>

                    {/* Material Selection */}
                    <label htmlFor="product-material">
                        Choose Material
                    </label>

                    <select
                        id="product-material"
                        value={material}
                        onChange={(e) => setMaterial(e.target.value)}
                    >
                        <option value="Standard">Standard</option>
                        <option value="Vinyl">Vinyl</option>
                        <option value="Premium">Premium</option>
                    </select>

                    {/* Orientation Selection */}
                    <label htmlFor="product-orientation">
                        Choose Orientation
                    </label>

                    <select
                        id="product-orientation"
                        value={orientation}
                        onChange={(e) => setOrientation(e.target.value)}
                    >
                        <option value="Portrait">Portrait</option>
                        <option value="Landscape">Landscape</option>
                        <option value="Square">Square</option>
                    </select>

                    {/* Quantity Selection */}
                    <label htmlFor="product-quantity">
                        Enter Quantity
                    </label>

                    <input
                        id="product-quantity"
                        type="number"
                        min="1"
                        max="10000"
                        value={quantity}
                        onChange={(e) => setQuantity(e.target.value)}
                    />

                    {/* Price Summary */}
                    <div className="price-summary">

                        <h2>Price Summary</h2>

                        {priceLoading && (
                            <p>Calculating price...</p>
                        )}

                        {quote && !priceLoading && (
                            <>
                                <p>
                                    Product: {quote.productName}
                                </p>

                                <p>
                                    Quantity: {quote.quantity}
                                </p>

                                <p>
                                    Unit Price: ₹{quote.unitPrice.toFixed(2)}
                                </p>

                                <p>
                                    Subtotal: ₹{quote.subtotal.toFixed(2)}
                                </p>

                                <p>
                                    Discount ({quote.discountPercentage}%):
                                    - ₹{quote.discountAmount.toFixed(2)}
                                </p>

                                <p>
                                    Taxable Amount:
                                    ₹{quote.taxableAmount.toFixed(2)}
                                </p>

                                <p>
                                    Tax ({quote.taxRate}%):
                                    ₹{quote.taxAmount.toFixed(2)}
                                </p>

                                <h2>
                                    Total: ₹{quote.total.toFixed(2)}
                                </h2>
                            </>
                        )}

                        {!quote && !priceLoading && (
                            <p>Price will appear after calculation.</p>
                        )}

                    </div>

                    {/* Error and success message */}
                    {message && (
                        <p className="auth-message">
                            {message}
                        </p>
                    )}

                    {/* Add to Cart */}
                   {/* Customize Design */}
<Link
    href={`/designer/${product.slug}?size=${encodeURIComponent(size)}&material=${encodeURIComponent(material)}&orientation=${encodeURIComponent(orientation)}&quantity=${encodeURIComponent(quantity)}`}
    className="customize-design-button"
>
    Customize Design
</Link>

{/* Add to Cart */}
<button
    onClick={addToCart}
    disabled={!quote || priceLoading}
>
    Add to Cart
</button>

                </div>

            </div>

        </main>
    );
}
