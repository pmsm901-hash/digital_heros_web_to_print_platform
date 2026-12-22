
"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export default function ProductCard({ product }) {
  // Display a fallback image if the product image fails to load.
  const handleImageError = (event) => {
    event.currentTarget.onerror = null;
    event.currentTarget.src =
      "https://placehold.co/900x600/e8eee5/24352b?text=Digital+Heroes";
  };

  return (
   <Link href={`/products/${product.slug}`} className="product-card">
      <div className="product-image">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          onError={handleImageError}
        />

        <span className="product-tag">{product.tag}</span>

        <span className="product-arrow">
          <ArrowUpRight size={20} />
        </span>
      </div>

      <div className="product-info">
        <div>
          <h3>{product.name}</h3>
          <p>{product.description}</p>
        </div>

        <span className="product-price">{product.price}</span>
      </div>
    </Link>
  );
}
