import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import FeaturedCollection from "@/components/storefront/featured-collection";
import HeroProductGrid from "@/components/storefront/hero-product-grid";
import RoleAwareHeader from "@/components/storefront/role-aware-header";

export const metadata: Metadata = {
  title: "Kaaru — Handmade for everyday",
  description:
    "Find thoughtful handmade pieces from independent makers. Useful things, made with care and meant to be lived with.",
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

export default function Home() {
  return (
    <main className="storefront" id="top">
      <div className="storefront-announcement">
        <span>KAARU / A HOME FOR HANDMADE</span>
        <p>Good things, made by people.</p>
        <span className="announcement-side">MADE TO BE LIVED WITH</span>
      </div>

      <RoleAwareHeader />

      <section className="storefront-hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow">
            <span className="eyebrow-rule" />
            HANDCRAFTED WITH LOVE
          </p>

          <h1 id="hero-title">
            <span className="hero-title-mask"><span className="hero-title-line">Where every</span></span>
            <span className="hero-title-mask"><span className="hero-title-line">piece <em>tells a</em></span></span>
            <span className="hero-title-mask"><span className="hero-title-line"><em>story.</em></span></span>
          </h1>

          <p className="hero-description">
            Discover thoughtful home décor and everyday pieces made by
            independent artisans. Natural materials, considered details, and
            a story in every piece.
          </p>

          <div className="hero-actions">
            <a className="button-dark" href="#collection">
              Shop the collection <span aria-hidden="true">↗</span>
            </a>
            <a className="button-underlined" href="#our-approach">
              Our story
            </a>
          </div>

          <div className="hero-footnote">
            <span className="hero-footnote-symbol" aria-hidden="true">✳</span>
            <p>Made slowly. Chosen thoughtfully. Meant to be lived with.</p>
          </div>
        </div>

        <section className="hero-collection-panel" aria-labelledby="hero-products-title">
        <div className="hero-collection-heading">
          <div>
            <p className="eyebrow">
              <span className="eyebrow-rule" />
              A LOOK INSIDE THE COLLECTION
            </p>
            <h2 id="hero-products-title">Made to be <em>loved.</em></h2>
          </div>
          <Link className="hero-collection-link" href="/products">
            Shop all <span aria-hidden="true">↗</span>
          </Link>
        </div>
        <HeroProductGrid />
        <p className="hero-collection-note">
          A few favourites from independent hands, made for everyday life.
        </p>
      </section>
      </section>

      <div className="storefront-principles" aria-label="What matters at Kaaru">
        <span>MADE BY INDEPENDENT HANDS</span>
        <span className="principle-divider" aria-hidden="true">✳</span>
        <span>EVERY PIECE HAS ITS OWN CHARACTER</span>
        <span className="principle-divider" aria-hidden="true">✳</span>
        <span>FOR EVERYDAY LIFE</span>
      </div>

      <section className="collection-section" id="collection" aria-labelledby="collection-title">
        <div className="section-heading-row">
          <div>
            <p className="eyebrow">
              <span className="eyebrow-rule" />
              FIND SOMETHING YOU LOVE
            </p>
            <h2 id="collection-title">
              Good things,<br />
              made by <em>hand.</em>
            </h2>
          </div>
          <p className="section-intro">
            From useful everyday pieces to something a little special, start
            with what catches your eye. There is always another maker to meet.
          </p>
        </div>

        <FeaturedCollection />
      </section>

      <section className="maker-section" id="our-approach" aria-labelledby="maker-title">
        <figure className="maker-image">
          <Image
            src="https://images.unsplash.com/photo-1777332546255-818d0cc8aff9?auto=format&fit=crop&w=1500&q=85"
            alt="The close texture of a handwoven natural-fibre piece"
            fill
            unoptimized
            sizes="(max-width: 760px) 100vw, 48vw"
          />
          <figcaption>
            <span>FIBRE, FORM & FINISH</span>
            <span>LOOK A LITTLE CLOSER</span>
          </figcaption>
        </figure>

        <div className="maker-copy">
          <p className="eyebrow">
            <span className="eyebrow-rule" />
            WHY WE LOVE HANDMADE
          </p>
          <h2 id="maker-title">
            The good stuff<br />
            is in the <em>details.</em>
          </h2>
          <p className="maker-description">
            A slight change in shape. The feel of a natural material. The small
            signs of time spent making something well. Those details give a
            piece its character — and make it feel like yours.
          </p>

          <div className="maker-details">
            <div>
              <span>01</span>
              <p>Made with care, not in a hurry</p>
            </div>
            <div>
              <span>02</span>
              <p>Character in every little detail</p>
            </div>
            <div>
              <span>03</span>
              <p>Good company for everyday life</p>
            </div>
          </div>

          <a className="button-underlined maker-link" href="#collection">
            Take another look <span aria-hidden="true">↗</span>
          </a>
        </div>
      </section>

      <section className="closing-section" id="our-note" aria-labelledby="closing-title">
        <div className="closing-ornament" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <p className="eyebrow">A LITTLE NOTE FROM KAARU</p>
        <h2 id="closing-title">
          Bring a little more
          <br />
          <em>meaning home.</em>
        </h2>
        <p>
          Find the piece that feels right, make it part of your day, and enjoy
          knowing there are human hands behind it.
        </p>
        <Link className="button-light" href="/register">
          Come on in <span aria-hidden="true">↗</span>
        </Link>
        <span className="closing-side-note">FOR THE MAKERS & THE PEOPLE WHO LOVE WHAT THEY MAKE</span>
      </section>

      <footer className="storefront-footer">
        <div className="footer-main">
          <div className="footer-brand-column">
            <BrandMark />
            <p>Good things, made by hand.<br />For the everyday.</p>
          </div>

          <div className="footer-link-column">
            <span className="footer-label">HAVE A LOOK</span>
            <a href="#collection">Shop pieces</a>
            <a href="#our-approach">Why handmade</a>
            <a href="#our-note">Our note</a>
          </div>

          <div className="footer-link-column">
            <span className="footer-label">FIND YOUR WAY</span>
            <Link href="/products">Shop all pieces</Link>
            <Link href="#our-approach">Why handmade</Link>
            <Link href="#our-note">Our note</Link>
          </div>

          <div className="footer-last-note">
            <span className="footer-label">A MARKETPLACE FOR HANDMADE</span>
            <p>For the makers<br />and the keepers.</p>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 KAARU</span>
          <span>MADE WITH CARE, NOT IN A HURRY.</span>
          <a href="#top">BACK TO TOP ↑</a>
        </div>
      </footer>
    </main>
  );
}
