import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Zap,
  ShieldCheck,
  PackageCheck,
} from "lucide-react";

import products from "@/lib/products";
import ProductCard from "@/components/ProductCard";
import SectionHeading from "@/components/SectionHeading";

export default function Home() {
  return (
    <main>

      {/* Hero section */}
      <section className="hero">
        <div className="container hero-grid">

          <div className="hero-content">

            <span className="eyebrow">
              <span className="status-dot"></span>
              YOUR IDEAS. OUR PRECISION.
            </span>

            <h1>
              Printing that
              <br />
              makes your
              <br />
              <span>brand stand out.</span>
            </h1>

            <p>
              From custom labels to precision laser cutting,
              bring your ideas to life with high-quality
              printing and creative freedom.
            </p>

            <div className="hero-actions">
              <Link href="/products" className="primary-btn">
                Explore Products
                <ArrowUpRight size={19} />
              </Link>

              <Link href="/#work" className="secondary-btn">
                Discover Our Work
                <ArrowRight size={18} />
              </Link>
            </div>

            <div className="hero-points">
              <span>
                <CheckCircle2 size={16} />
                Custom Made
              </span>

              <span>
                <CheckCircle2 size={16} />
                Quality Focused
              </span>

              <span>
                <CheckCircle2 size={16} />
                Easy Ordering
              </span>
            </div>

          </div>

          <div className="hero-visual">
            <img
              src="https://images.unsplash.com/photo-1504274066651-8d31a536b11a?w=1200"
              alt="Creative printing and design workspace"
            />

            <div className="hero-floating-card">
              <span className="floating-icon">
                <Zap size={22} />
              </span>

              <div>
                <strong>Made to impress.</strong>
                <p>Designed around your vision.</p>
              </div>
            </div>

            <div className="hero-image-label">
              <span>01 / CREATIVE PRINTING</span>
              <ArrowUpRight size={18} />
            </div>
          </div>

        </div>

        <div className="hero-bottom container">
          <span>BUILT FOR CREATORS</span>
          <span>DESIGNED FOR IMPACT</span>
          <span>MADE WITH PRECISION</span>
        </div>
      </section>

      {/* Product categories */}
      <section className="products-section section-padding">
        <div className="container">

          <SectionHeading
            eyebrow="WHAT WE CREATE"
            title="One platform. Endless possibilities."
            description="Explore our six specialist printing divisions. Configure your product and bring your ideas to life."
          />

          <div className="product-grid">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
              />
            ))}
          </div>

          <div className="center-action">
            <Link href="/products" className="outline-btn">
              Explore All Products
              <ArrowUpRight size={18} />
            </Link>
          </div>

        </div>
      </section>

      {/* About section */}
      <section className="about-section section-padding" id="about">
        <div className="container about-grid">

          <div className="about-image">
            <img
              src="https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=1000"
              alt="Precision manufacturing workspace"
            />

            <div className="about-image-caption">
              PRECISION IN EVERY DETAIL
            </div>
          </div>

          <div className="about-content">

            <span className="eyebrow">WHY DIGITAL HEROES</span>

            <h2>
              More than printing.
              <span> It's your vision, engineered.</span>
            </h2>

            <p>
              We combine creative customization with
              production-focused technology to make
              ordering printed products simple and reliable.
            </p>

            <div className="feature-list">

              <div className="feature-item">
                <Zap size={23} />
                <div>
                  <h3>Instant Pricing</h3>
                  <p>Configure products and see pricing updates.</p>
                </div>
              </div>

              <div className="feature-item">
                <ShieldCheck size={23} />
                <div>
                  <h3>Quality Focused</h3>
                  <p>Review your artwork before production.</p>
                </div>
              </div>

              <div className="feature-item">
                <PackageCheck size={23} />
                <div>
                  <h3>Easy Reordering</h3>
                  <p>Save designs and reorder your previous work.</p>
                </div>
              </div>

            </div>

            <Link href="/products" className="text-link">
              Start Your Project
              <ArrowUpRight size={18} />
            </Link>

          </div>

        </div>
      </section>

      {/* Featured work gallery */}
     {/* Featured work gallery */}
<section className="work-section section-padding" id="work">

  <div className="container">

    <SectionHeading
      eyebrow="OUR CREATIVE WORLD"
      title="Ideas turned into reality."
      description="Discover the possibilities of personalized printing, creative design and precision production."
    />

    <div className="gallery-grid">

      {/* Gallery image one */}
      <div className="gallery-item gallery-large">

        <img
          src="https://images.unsplash.com/photo-1544816155-12df9643f363?w=1200&auto=format&fit=crop"
          alt="Creative printed stationery"
          loading="lazy"
        />

        <div className="gallery-caption">
          <span>01 / BRAND PRINTING</span>
          <h3>Make every detail count.</h3>
        </div>

      </div>

      {/* Gallery image two */}
      <div className="gallery-item">

        <img
          src="https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=900&auto=format&fit=crop"
          alt="Creative artwork and design"
          loading="lazy"
        />

        <div className="gallery-caption">
          <span>02 / CREATIVE DESIGN</span>
          <h3>Bring ideas to life.</h3>
        </div>

      </div>

      {/* Gallery image three */}
      <div className="gallery-item">

        <img
          src="https://images.unsplash.com/photo-1503602642458-232111445657?w=900&auto=format&fit=crop"
          alt="Custom creative products"
          loading="lazy"
        />

        <div className="gallery-caption">
          <span>03 / CUSTOM PROJECTS</span>
          <h3>Created your way.</h3>
        </div>

      </div>

    </div>

  </div>

</section>

      {/* Call to action */}
      <section className="cta-section">
        <div className="container cta-content">

          <span className="eyebrow">YOUR NEXT PROJECT STARTS HERE</span>

          <h2>
            Have an idea?
            <br />
            Let's make it <span>real.</span>
          </h2>

          <p>
            Choose your product, customize your design
            and start creating something extraordinary.
          </p>

          <Link href="/products" className="primary-btn">
            Start Creating
            <ArrowUpRight size={19} />
          </Link>

        </div>
      </section>

    </main>
  );
}