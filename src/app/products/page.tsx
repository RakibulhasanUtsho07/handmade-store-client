import type { Metadata } from "next";
import Link from "next/link";

import ProductCatalog from "../../components/storefront/product-catalog";

export const metadata: Metadata = {
  title: "All pieces | Kaaru",
  description:
    "Browse the full Kaaru collection of handmade pieces, with thoughtful filters to help you find something personal.",
};

function BrandMark() {
  return (
    <Link className="brand-mark" href="/" aria-label="Kaaru home">
      <span className="brand-symbol" aria-hidden="true">
        <span />
      </span>
      <span className="brand-word">kaaru</span>
    </Link>
  );
}

export default function ProductsPage() {
  return (
    <main className="storefront catalog-page" id="top">
      <div className="storefront-announcement">
        <span>OBJECTS WITH ORIGIN</span>
        <p>A marketplace for things made with care.</p>
        <span className="announcement-side">EST. FOR THE EVERYDAY</span>
      </div>

      <header className="storefront-header">
        <BrandMark />

        <nav className="storefront-nav" aria-label="Main navigation">
          <Link className="catalog-nav-active" href="/products" aria-current="page">
            Shop all
          </Link>
          <Link href="/#our-approach">Our approach</Link>
          <Link href="/#our-note">The Kaaru note</Link>
        </nav>

        <div className="header-account-links">
          <Link className="header-signin" href="/cart">Your bag</Link>
          <Link className="header-signin" href="/login">
            Sign in
          </Link>
          <Link className="header-join" href="/register">
            Join Kaaru <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </header>

      <section className="catalog-intro" aria-labelledby="catalog-page-title">
        <div className="catalog-breadcrumb">
          <Link href="/">Home</Link>
          <span aria-hidden="true">/</span>
          <span>Shop all</span>
        </div>

        <div className="catalog-intro-content">
          <div>
            <p className="eyebrow">
              <span className="eyebrow-rule" />
              MADE SLOWLY. FOUND HERE.
            </p>
            <h1 id="catalog-page-title">
              The art of
              <br />
              <em>finding something.</em>
            </h1>
          </div>
          <div className="catalog-intro-note">
            <span className="catalog-intro-index">THE FULL COLLECTION&nbsp; / &nbsp;01</span>
            <p>
              Objects with a little more soul. Explore pieces shaped by
              independent makers, thoughtful materials and the beauty of the
              human hand.
            </p>
            <span className="catalog-intro-flourish" aria-hidden="true">✳</span>
          </div>
        </div>
      </section>

      <div className="catalog-page-rule">
        <span>TAKE YOUR TIME</span>
        <span>GOOD THINGS ARE WORTH LOOKING FOR</span>
      </div>

      <ProductCatalog />

      <section className="catalog-bottom-note">
        <span className="catalog-bottom-symbol" aria-hidden="true">✳</span>
        <p>Not just something to own.<br /><em>Something to keep.</em></p>
        <Link href="/">Back to Kaaru home <span aria-hidden="true">↗</span></Link>
      </section>

      <footer className="storefront-footer">
        <div className="footer-main">
          <div className="footer-brand-column">
            <BrandMark />
            <p>A little more meaning<br />in the everyday.</p>
          </div>

          <div className="footer-link-column">
            <span className="footer-label">EXPLORE</span>
            <Link href="/products">Shop all pieces</Link>
            <Link href="/#our-approach">Our approach</Link>
            <Link href="/#our-note">The Kaaru note</Link>
          </div>

          <div className="footer-link-column">
            <span className="footer-label">YOUR ACCOUNT</span>
            <Link href="/login">Sign in</Link>
            <Link href="/register">Create an account</Link>
          </div>

          <div className="footer-last-note">
            <span className="footer-label">A MARKETPLACE FOR THE MADE-BY-HAND</span>
            <p>For the makers<br />and the keepers.</p>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 KAARU</span>
          <span>MADE WITH CARE, NOT IN A HURRY.</span>
          <Link href="#top">BACK TO TOP ↑</Link>
        </div>
      </footer>
    </main>
  );
}
