
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">

        <div className="footer-top">

          {/* Website logo and description */}
          <div className="footer-brand">
            <Link href="/" className="logo">
              <span className="logo-symbol">D</span>

              <span>
                DIGITAL<span className="logo-highlight">HEROES</span>
                <small>PRINT. CREATE. INSPIRE.</small>
              </span>
            </Link>

            <p>
              Turning creative ideas into exceptional
              printed products with precision and quality.
            </p>
          </div>

          {/* Website navigation links */}
          <div className="footer-links">
            <h4>Explore</h4>

            <Link href="/">Home</Link>
            <Link href="/products">Products</Link>
            <Link href="/#work">Our Work</Link>
            <Link href="/#about">About Us</Link>
          </div>

          {/* Product category links */}
          <div className="footer-links">
            <h4>Products</h4>

            <Link href="/products">Labels & Stickers</Link>
            <Link href="/products">Race Numbers</Link>
            <Link href="/products">MTB Boards</Link>
            <Link href="/products">Trophies</Link>
          </div>

          {/* Contact and social media */}
          <div className="footer-contact">
            <h4>Let's create something.</h4>

            <p>Have a printing project in mind?</p>

            <Link href="/products" className="footer-cta">
              Explore Products
              <ArrowUpRight size={17} />
            </Link>

            {/* Social media links without external icon imports */}
            <div className="social-links">

              <a
                href="https://www.instagram.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
              >
                Instagram
              </a>

              <a
                href="https://www.facebook.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
              >
                Facebook
              </a>

              <a
                href="https://www.linkedin.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
              >
                LinkedIn
              </a>

            </div>
          </div>

        </div>

        {/* Copyright section */}
        <div className="footer-bottom">
          <p>© 2026 Digital Heroes. All rights reserved.</p>

          <p>Designed for makers and creators.</p>
        </div>

      </div>
    </footer>
  );
}
