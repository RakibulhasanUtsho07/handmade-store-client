import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import FeaturedCollection from "@/components/storefront/featured-collection";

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

      <header className="storefront-header">
        <BrandMark />

        <nav className="storefront-nav" aria-label="Main navigation">
          <Link href="/products">Shop all</Link>
          <a href="#our-approach">Why handmade</a>
          <a href="#our-note">Our note</a>
        </nav>

        <div className="header-account-links">
          <Link className="header-signin" href="/cart">Your bag</Link>
          <Link className="header-signin" href="/orders">My orders</Link>
          <Link className="header-signin" href="/login">
            Sign in
          </Link>
          <Link className="header-join" href="/register">
            Create an account <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </header>

      <section className="storefront-hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow">
            <span className="eyebrow-rule" />
            THOUGHTFUL THINGS, MADE BY HAND
          </p>

          <h1 id="hero-title">
            A little more
            <br />
            meaning in the
            <br />
            <em>everyday.</em>
          </h1>

          <p className="hero-description">
            Find useful, beautiful pieces made by independent makers. The kind
            of things that feel good to bring home — and even better to use.
          </p>

          <div className="hero-actions">
            <a className="button-dark" href="#collection">
              Browse the collection <span aria-hidden="true">↗</span>
            </a>
            <a className="button-underlined" href="#our-approach">
              Why handmade matters
            </a>
          </div>

          <div className="hero-footnote">
            <span className="hero-footnote-symbol" aria-hidden="true">✳</span>
            <p>Small details. Good stories. Useful things.</p>
          </div>
        </div>

        <figure className="hero-image">
          <Image
            src="https://images.unsplash.com/photo-1679246649830-66e3a7382257?auto=format&fit=crop&w=1800&q=88"
            alt="A craftsperson shaping a clay vessel on a pottery wheel"
            fill
            priority
            unoptimized
            sizes="(max-width: 760px) 100vw, 56vw"
          />
          <div className="hero-image-topline">
            <span>IN THE MAKING</span>
            <span>A MOMENT FROM THE STUDIO</span>
          </div>
          <div className="hero-image-bottom">
            <p>Made by hand.<br /><em>Made to be lived with.</em></p>
            <span className="hero-image-index">01 / KAARU</span>
          </div>
          <div className="hero-image-note">
            <span className="hero-image-note-mark" aria-hidden="true">✳</span>
            <span>A GOOD THING<br />TAKES A LITTLE TIME.</span>
          </div>
        </figure>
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
            <span className="footer-label">YOUR KAARU ACCOUNT</span>
            <Link href="/orders">My orders</Link>
            <Link href="/login">Sign in</Link>
            <Link href="/register">Create an account</Link>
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
