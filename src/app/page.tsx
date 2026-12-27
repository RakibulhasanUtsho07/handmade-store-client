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

      <section
        className="relative isolate overflow-hidden bg-[radial-gradient(circle_at_90%_10%,rgba(166,94,67,0.11),transparent_25%),linear-gradient(135deg,#f5f1e8_0%,#e9e5d9_100%)] px-5 py-20 text-[#354132] sm:px-8 sm:py-24 lg:px-[6vw] lg:py-28"
        aria-labelledby="craft-journey-title"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-40 top-44 h-[34rem] w-[34rem] rounded-full border border-[#354132]/10 [box-shadow:0_0_0_34px_rgba(53,65,50,0.025),0_0_0_72px_rgba(53,65,50,0.018)]"
        />
        <div className="relative mx-auto max-w-[1440px]">
          <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-[#354132]/15 pb-5">
            <p className="m-0 flex items-center gap-3 text-[9px] font-semibold tracking-[0.2em] text-[#a65e43]">
              <span className="h-px w-7 bg-[#a65e43]" />
              THE KAARU POINT OF VIEW
            </p>
            <span className="text-[8px] font-semibold tracking-[0.18em] text-[#85877b]">
              OBJECTS WITH ORIGIN / FIELD NOTES 01—03
            </span>
          </div>

          <ScrollReveal className="mb-12 grid grid-cols-1 items-end gap-7 lg:mb-14 lg:grid-cols-[1.12fr_0.62fr] lg:gap-16">
            <div>
              <p className="mb-5 text-[9px] font-semibold tracking-[0.18em] text-[#85877b]">
                A DIFFERENT KIND OF EVERYDAY
              </p>
              <h2
                id="craft-journey-title"
                className="m-0 max-w-[850px] font-[family-name:var(--serif)] text-[clamp(3.5rem,7.4vw,7.3rem)] font-normal leading-[0.86] tracking-[-0.078em] text-[#303a30]"
              >
                The beauty is
                <br />
                in the <em className="font-normal text-[#a65e43]">making.</em>
              </h2>
            </div>
            <p className="mb-1 max-w-[390px] border-l border-[#a65e43]/50 pl-5 text-[13px] leading-[2] text-[#687366] sm:pl-6">
              A little variation. The feel of a natural material. The quiet
              evidence of time and care. These are the details that turn an
              object into something worth keeping.
            </p>
          </ScrollReveal>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5">
            <ScrollReveal className="group relative isolate min-h-[470px] overflow-hidden bg-[#6d6957] sm:min-h-[560px] lg:col-span-7 lg:min-h-[660px]">
              <Image
                src="https://images.unsplash.com/photo-1777332546255-818d0cc8aff9?auto=format&fit=crop&w=1500&q=88"
                alt="Close detail of a handwoven natural-fibre handmade piece"
                fill
                unoptimized
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.055] motion-reduce:transition-none"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1d2b22]/85 via-[#1d2b22]/12 to-[#1d2b22]/10 transition-opacity duration-700 group-hover:opacity-90" />
              <span className="absolute left-5 top-5 inline-flex items-center gap-2 border border-white/35 bg-[#25352b]/35 px-3 py-2 text-[8px] font-semibold tracking-[0.17em] text-[#fffaf1] backdrop-blur-sm sm:left-7 sm:top-7">
                <span className="h-1.5 w-1.5 rounded-full bg-[#d9b18b]" />
                MADE WITH A HUMAN TOUCH
              </span>
              <div className="absolute inset-x-5 bottom-6 flex items-end justify-between gap-5 sm:inset-x-8 sm:bottom-8">
                <div className="max-w-[520px]">
                  <span className="mb-3 block text-[8px] font-semibold tracking-[0.2em] text-[#e3c6a6]">
                    MATERIAL / FORM / FINISH
                  </span>
                  <h3 className="m-0 font-[family-name:var(--serif)] text-[clamp(2.5rem,5vw,4.8rem)] font-normal leading-[0.94] tracking-[-0.065em] text-[#fffaf1]">
                    Every mark has
                    <br />
                    a <em className="font-normal text-[#e3c6a6]">maker.</em>
                  </h3>
                </div>
                <span className="hidden shrink-0 pb-1 text-[8px] font-semibold tracking-[0.16em] text-white/60 sm:block">
                  DETAIL STUDY / 001
                </span>
              </div>
            </ScrollReveal>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
              <ScrollReveal className="group relative isolate min-h-[300px] overflow-hidden bg-[#887765] sm:min-h-[340px] lg:min-h-0 lg:flex-1">
                <Image
                  src="https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=1000&q=88"
                  alt="Handmade ceramic forms with natural texture"
                  fill
                  unoptimized
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 38vw"
                  className="object-cover transition-transform duration-[1100ms] ease-out group-hover:scale-[1.06] motion-reduce:transition-none"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#202d24]/80 via-transparent to-[#202d24]/10" />
                <div className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-3 sm:inset-x-6 sm:bottom-6">
                  <div>
                    <span className="mb-2 block text-[8px] font-semibold tracking-[0.18em] text-[#e5c5a4]">
                      01 / THE MATERIAL
                    </span>
                    <h3 className="m-0 font-[family-name:var(--serif)] text-[clamp(1.7rem,3vw,2.45rem)] font-normal leading-none tracking-[-0.05em] text-white">
                      Made to be felt.
                    </h3>
                  </div>
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/60 text-lg text-white transition-all duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:bg-white group-hover:text-[#354132]">
                    ↗
                  </span>
                </div>
              </ScrollReveal>

              <ScrollReveal className="relative flex min-h-[300px] flex-col justify-between overflow-hidden bg-[#a65e43] p-6 text-[#fff7eb] sm:min-h-[340px] sm:p-7 lg:min-h-0 lg:flex-1">
                <span className="flex items-center justify-between text-[8px] font-semibold tracking-[0.18em] text-white/70">
                  <span>02 / THE MAKER</span>
                  <span>ONE OF A KIND</span>
                </span>
                <div className="relative">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-3 -top-20 font-[family-name:var(--serif)] text-[10rem] leading-none text-white/10"
                  >
                    “
                  </span>
                  <p className="relative m-0 max-w-[370px] font-[family-name:var(--serif)] text-[clamp(2rem,3.3vw,3.2rem)] leading-[0.98] tracking-[-0.06em]">
                    Not made by the thousands.
                    <em className="block pt-1 font-normal text-[#f0d4b8]">
                      Made to matter.
                    </em>
                  </p>
                  <p className="mb-0 mt-5 max-w-[310px] text-[11px] leading-[1.85] text-white/75">
                    Behind every piece is a person, a process and a point of
                    view. That is what makes it yours.
                  </p>
                </div>
              </ScrollReveal>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#354132]/15 pt-5 text-[8px] font-semibold tracking-[0.17em] text-[#85877b]">
            <span>GOOD THINGS TAKE A HUMAN TOUCH.</span>
            <span className="flex items-center gap-3">
              <span className="h-px w-8 bg-[#a65e43]/60" />
              KAARU / MADE SLOWLY, CHOSEN THOUGHTFULLY
            </span>
          </div>
        </div>
      </section>

      <section
        className="relative isolate overflow-hidden bg-[radial-gradient(circle_at_10%_20%,rgba(202,163,124,0.15),transparent_28%),linear-gradient(120deg,#2b3b30_0%,#1f3028_100%)] px-5 py-20 text-[#f7f2e8] sm:px-8 sm:py-24 lg:px-[6vw] lg:py-28"
        id="our-note"
        aria-labelledby="closing-title"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-64 -left-40 h-[34rem] w-[34rem] rounded-full border border-[#e9d7bd]/10 [box-shadow:0_0_0_36px_rgba(233,215,189,0.025),0_0_0_74px_rgba(233,215,189,0.018)]"
        />
        <div className="relative mx-auto max-w-[1440px]">
          <div className="mb-10 flex items-center justify-between gap-4 border-b border-white/20 pb-5">
            <p className="m-0 flex items-center gap-3 text-[9px] font-semibold tracking-[0.2em] text-[#dfbd9b]">
              <span className="h-px w-7 bg-[#c99470]" />
              A LITTLE NOTE FROM KAARU
            </p>
            <span className="hidden text-[8px] font-semibold tracking-[0.18em] text-white/45 sm:block">
              FOR THE MAKERS & THE KEEPERS
            </span>
          </div>

          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
            <ScrollReveal className="lg:col-span-7">
              <span className="mb-6 inline-flex items-center gap-2 text-[8px] font-semibold tracking-[0.2em] text-[#d9b18b]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#d9b18b]" />
                FIND YOUR NEXT FAVOURITE
              </span>
              <h2
                id="closing-title"
                className="m-0 max-w-[850px] font-[family-name:var(--serif)] text-[clamp(3.6rem,7.4vw,7.4rem)] font-normal leading-[0.86] tracking-[-0.08em] text-[#fffaf1]"
              >
                Bring home
                <br />
                something with
                <br />
                <em className="font-normal text-[#d9b18b]">a story.</em>
              </h2>
              <p className="mt-8 max-w-[435px] text-[13px] leading-[2] text-white/65 sm:text-sm">
                Find the piece that feels right. Give it a place in your home,
                make it part of your day, and enjoy knowing there are human
                hands behind it.
              </p>
              <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
                <Link
                  className="group inline-flex min-h-[56px] items-center justify-between gap-9 bg-[#e8d6bd] px-5 text-[11px] font-semibold tracking-[0.025em] text-[#29382e] transition-all duration-300 hover:-translate-y-1 hover:bg-[#fff8ed] hover:shadow-[0_16px_32px_rgba(0,0,0,0.18)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e8d6bd] motion-reduce:transition-none"
                  href="/products"
                >
                  Explore the collection
                  <span className="text-[19px] font-normal transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1">
                    ↗
                  </span>
                </Link>
                <span className="text-[8px] font-semibold tracking-[0.16em] text-white/40">
                  MADE WITH CARE. CHOSEN BY YOU.
                </span>
              </div>
            </ScrollReveal>

            <ScrollReveal className="group relative isolate min-h-[430px] overflow-hidden bg-[#75634e] sm:min-h-[540px] lg:col-span-5 lg:min-h-[650px]">
              <Image
                src="https://images.unsplash.com/photo-1493106641515-6b5631de4bb9?auto=format&fit=crop&w=1100&q=88"
                alt="A considered handmade object styled for everyday living"
                fill
                unoptimized
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover transition-transform duration-[1300ms] ease-out group-hover:scale-[1.06] motion-reduce:transition-none"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#19271f]/75 via-transparent to-[#19271f]/15" />
              <span className="absolute right-5 top-5 border border-white/55 bg-[#24362a]/35 px-3 py-2 text-[8px] font-semibold tracking-[0.17em] text-white backdrop-blur-sm sm:right-6 sm:top-6">
                OBJECTS WITH ORIGIN
              </span>
              <div className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-4 sm:inset-x-7 sm:bottom-7">
                <div>
                  <span className="mb-2 block text-[8px] font-semibold tracking-[0.17em] text-[#e6c49f]">
                    THE KAARU EDIT
                  </span>
                  <p className="m-0 max-w-[270px] font-[family-name:var(--serif)] text-[clamp(1.9rem,3vw,2.8rem)] leading-[0.98] tracking-[-0.05em] text-white">
                    For the moments in between.
                  </p>
                </div>
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/60 text-lg text-white transition-all duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:bg-white group-hover:text-[#354132]">
                  ↗
                </span>
              </div>
            </ScrollReveal>
          </div>

          <div className="mt-14 flex flex-col gap-3 border-t border-white/20 pt-5 text-[7px] font-semibold tracking-[0.16em] text-white/40 sm:mt-20 sm:flex-row sm:items-center sm:justify-between">
            <span>KAARU — GOOD THINGS, MADE BY PEOPLE.</span>
            <span>FOR THE MAKERS & THE PEOPLE WHO LOVE WHAT THEY MAKE</span>
          </div>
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
