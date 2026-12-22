import products from "@/lib/products";
import ProductCard from "@/components/ProductCard";
import SectionHeading from "@/components/SectionHeading";

export const metadata = {
  title: "Our Products | Digital Heroes",
  description: "Explore custom printing products and services.",
};

export default function ProductsPage() {
  return (
    <main>

      <section className="products-hero">
        <div className="container">
          <span className="eyebrow">OUR PRODUCT COLLECTION</span>

          <h1>
            Find the perfect
            <span> print solution.</span>
          </h1>

          <p>
            Explore our complete collection of customizable
            printing products.
          </p>
        </div>
      </section>

      <section className="products-section section-padding">
        <div className="container">

          <SectionHeading
            eyebrow="SIX SPECIALIST DIVISIONS"
            title="Explore our products"
            description="Select a category to start your custom printing project."
          />

          <div className="product-grid">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
              />
            ))}
          </div>

        </div>
      </section>

    </main>
  );
}