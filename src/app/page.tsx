import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import FeaturedCollection from "@/components/storefront/featured-collection";
import HeroProductGrid from "@/components/storefront/hero-product-grid";
import ScrollReveal from "@/components/storefront/scroll-reveal";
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
        <div className="principles-track">
          <div className="principles-group">
            <span>MADE BY INDEPENDENT HANDS</span>
            <span className="principle-divider" aria-hidden="true">✳</span>
            <span>EVERY PIECE HAS ITS OWN CHARACTER</span>
            <span className="principle-divider" aria-hidden="true">✳</span>
            <span>FOR EVERYDAY LIFE</span>
            <span className="principle-divider" aria-hidden="true">✳</span>
          </div>
          <div className="principles-group" aria-hidden="true">
            <span>MADE BY INDEPENDENT HANDS</span>
            <span className="principle-divider">✳</span>
            <span>EVERY PIECE HAS ITS OWN CHARACTER</span>
            <span className="principle-divider">✳</span>
            <span>FOR EVERYDAY LIFE</span>
            <span className="principle-divider">✳</span>
          </div>
        </div>
      </div>

      <section className="collection-section" id="collection" aria-labelledby="collection-title">
        <ScrollReveal className="collection-section-content">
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
        </ScrollReveal>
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

        <ScrollReveal className="maker-copy">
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
        </ScrollReveal>
      </section>

      <section className="craft-journey" aria-labelledby="craft-journey-title">
        <div className="craft-journey-topline">
          <p className="eyebrow"><span className="eyebrow-rule" /> THE KAARU WAY</p>
          <span>THOUGHTFULLY FOUND / 01—03</span>
        </div>

        <ScrollReveal className="craft-journey-heading">
          <h2 id="craft-journey-title">
            Handmade,<br />
            <em>with intention.</em>
          </h2>
          <p>
            Good pieces do more than fill a space. They carry the mark of the
            person who made them, the character of their materials, and the
            possibility of becoming part of your everyday.
          </p>
        </ScrollReveal>

        <div className="craft-steps" aria-label="The Kaaru approach to handmade">
          <ScrollReveal className="craft-step-card craft-step-card--material">
            <div className="craft-step-head">
              <span className="craft-step-number">01</span>
              <span className="craft-step-label">THE DETAILS</span>
            </div>
            <div className="craft-step-art craft-step-art--material" aria-hidden="true">
              <span className="craft-step-art-mark">M</span>
              <span className="craft-step-art-caption">MATERIAL STUDY / 001</span>
            </div>
            <div className="craft-step-copy">
              <h3>Notice what makes it different.</h3>
              <p>
                A natural texture. An unexpected shape. The small details that
                make a piece feel considered, not mass-produced.
              </p>
              <a href="#collection">Explore the collection <span aria-hidden="true">↗</span></a>
            </div>
          </ScrollReveal>

          <ScrollReveal className="craft-step-card craft-step-card--maker">
            <div className="craft-step-head">
              <span className="craft-step-number">02</span>
              <span className="craft-step-label">THE MAKER</span>
            </div>
            <div className="craft-step-art craft-step-art--maker" aria-hidden="true">
              <span className="craft-step-art-mark">H</span>
              <span className="craft-step-art-caption">MADE BY HUMAN HANDS / 002</span>
            </div>
            <div className="craft-step-copy">
              <h3>Feel the human touch.</h3>
              <p>
                Behind every handmade object is a maker with their own point
                of view. That is where its character begins.
              </p>
              <a href="#our-approach">Meet the spirit of handmade <span aria-hidden="true">↗</span></a>
            </div>
          </ScrollReveal>

          <ScrollReveal className="craft-step-card craft-step-card--home">
            <div className="craft-step-head">
              <span className="craft-step-number">03</span>
              <span className="craft-step-label">YOUR EVERYDAY</span>
            </div>
            <div className="craft-step-art craft-step-art--home" aria-hidden="true">
              <span className="craft-step-art-mark">⌂</span>
              <span className="craft-step-art-caption">A PLACE TO BELONG / 003</span>
            </div>
            <div className="craft-step-copy">
              <h3>Choose something to keep close.</h3>
              <p>
                Find a piece that feels like yours — useful, full of character,
                and made to live with for a long time.
              </p>
              <a href="#collection">Find your next favourite <span aria-hidden="true">↗</span></a>
            </div>
          </ScrollReveal>
        </div>

        <div className="craft-journey-foot">
          <span>GOOD THINGS TAKE A HUMAN TOUCH.</span>
          <span>KAARU / OBJECTS WITH ORIGIN</span>
        </div>
      </section>

      <section className="closing-section" id="our-note" aria-labelledby="closing-title">
        <ScrollReveal className="closing-content-reveal">
          <div className="closing-main">
            <p className="eyebrow"><span className="eyebrow-rule" /> A LITTLE NOTE FROM KAARU</p>
            <h2 id="closing-title">
              Bring a little more<br />
              <em>meaning home.</em>
            </h2>
          </div>
          <div className="closing-aside">
            <p className="closing-description">
              Find the piece that feels right. Give it a place in your home,
              make it part of your day, and enjoy knowing there are human
              hands behind it.
            </p>
            <Link className="button-light" href="/products">
              Explore the collection <span aria-hidden="true">↗</span>
            </Link>
            <span className="closing-aside-note">MADE WITH CARE. CHOSEN BY YOU.</span>
          </div>
        </ScrollReveal>
        <div className="closing-bottom-line">
          <span>KAARU — GOOD THINGS, MADE BY PEOPLE.</span>
          <span>FOR THE MAKERS & THE PEOPLE WHO LOVE WHAT THEY MAKE</span>
        </div>
      </section>

      <footer className="storefront-footer">
        <ScrollReveal className="footer-main">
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
        </ScrollReveal>

        <div className="footer-bottom">
          <span>© 2026 KAARU</span>
          <span>MADE WITH CARE, NOT IN A HURRY.</span>
          <a href="#top">BACK TO TOP ↑</a>
        </div>
      </footer>
    </main>
  );
}
