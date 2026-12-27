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
        className="relative isolate overflow-hidden bg-[#e9e0d2] px-5 py-20 text-[#303a30] sm:px-8 sm:py-24 lg:px-[6vw] lg:py-28"
        aria-labelledby="craft-journey-title"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-48 top-16 h-[38rem] w-[38rem] rounded-full border border-[#354132]/[0.08] [box-shadow:0_0_0_34px_rgba(53,65,50,0.025),0_0_0_72px_rgba(53,65,50,0.018)]"
        />
        <div className="relative mx-auto max-w-[1440px]">
          <ScrollReveal
            className="mb-12 flex flex-wrap items-center justify-between gap-4 border-b border-[#354132]/20 pb-5 lg:mb-16"
            direction="up"
          >
            <p className="m-0 flex items-center gap-3 text-[9px] font-bold tracking-[0.2em] text-[#98573e]">
              <span className="h-px w-8 bg-[#98573e]" />
              THE ART OF MAKING
            </p>
            <span className="text-[8px] font-semibold tracking-[0.18em] text-[#74796d]">
              KAARU FIELD NOTES / NO. 01
            </span>
          </ScrollReveal>

          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14 xl:gap-20">
            <ScrollReveal
              className="relative z-10 lg:col-span-5"
              direction="left"
              delay={80}
            >
              <span className="mb-6 inline-flex items-center gap-2 text-[8px] font-bold tracking-[0.2em] text-[#98573e]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#98573e]" />
                A DIFFERENT KIND OF EVERYDAY
              </span>
              <h2
                id="craft-journey-title"
                className="m-0 max-w-[680px] font-[family-name:var(--serif)] text-[clamp(3.8rem,7.2vw,7.3rem)] font-normal leading-[0.84] tracking-[-0.082em] text-[#303a30]"
              >
                The beauty
                <br />
                is in the
                <br />
                <em className="font-normal text-[#a65e43]">making.</em>
              </h2>
              <p className="mt-8 max-w-[440px] text-[13px] leading-[2] text-[#687366] sm:text-[14px]">
                A little variation. The feel of a natural material. The quiet
                evidence of time and care. These are the details that turn an
                object into something worth keeping.
              </p>

              <div className="mt-9 flex max-w-[430px] items-center gap-4 border-y border-[#354132]/20 py-4">
                <span className="font-[family-name:var(--serif)] text-[2.6rem] leading-none tracking-[-0.06em] text-[#a65e43]">
                  01
                </span>
                <div>
                  <span className="block text-[8px] font-bold tracking-[0.16em] text-[#74796d]">
                    THE KAARU BELIEF
                  </span>
                  <p className="mb-0 mt-1 font-[family-name:var(--serif)] text-[19px] italic leading-tight text-[#354132]">
                    Made slowly. Meant to stay.
                  </p>
                </div>
              </div>

              <Link
                href="#collection"
                className="group mt-9 inline-flex items-center gap-4 border-b border-[#354132]/35 pb-2 text-[10px] font-bold tracking-[0.04em] text-[#354132] transition-colors duration-300 hover:border-[#a65e43] hover:text-[#a65e43] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#a65e43]"
              >
                Find something made with care
                <span className="text-base font-normal transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1">
                  ↗
                </span>
              </Link>
            </ScrollReveal>

            <ScrollReveal
              className="group relative lg:col-span-7"
              direction="right"
              delay={180}
              threshold={0.18}
            >
              <div className="relative aspect-[1.08/1] min-h-[390px] overflow-hidden bg-[#a65e43] p-2.5 shadow-[0_28px_70px_rgba(55,49,37,0.18)] sm:aspect-[1.2/1] sm:min-h-[520px] lg:min-h-[620px]">
                <div className="relative h-full w-full overflow-hidden bg-[#75634e]">
                  <Image
                    src="https://images.pexels.com/photos/30564670/pexels-photo-30564670.jpeg?auto=compress&cs=tinysrgb&w=1800"
                    alt="A woman artisan shaping traditional clay pottery in Dhaka, Bangladesh"
                    fill
                    unoptimized
                    sizes="(max-width: 1024px) 100vw, 58vw"
                    className="object-cover object-[69%_center] transition-transform duration-[1600ms] ease-out group-hover:scale-[1.055] motion-reduce:transition-none"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1d2b22]/75 via-transparent to-[#1d2b22]/15 transition-opacity duration-700 group-hover:opacity-90" />
                  <span className="absolute left-5 top-5 inline-flex items-center gap-2 border border-white/45 bg-[#25352b]/40 px-3 py-2 text-[8px] font-bold tracking-[0.17em] text-[#fffaf1] backdrop-blur-sm sm:left-7 sm:top-7">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#e3bd95]" />
                    MADE BY HAND / BANGLADESH
                  </span>
                  <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4 sm:bottom-8 sm:left-8 sm:right-8">
                    <div className="max-w-[390px]">
                      <span className="mb-3 block text-[8px] font-bold tracking-[0.2em] text-[#e4c5a3]">
                        CLAY / TOUCH / TIME
                      </span>
                      <p className="m-0 font-[family-name:var(--serif)] text-[clamp(2.1rem,4vw,4.2rem)] leading-[0.9] tracking-[-0.065em] text-[#fffaf1]">
                        A craft shaped
                        <br />
                        by <em className="font-normal text-[#e4c5a3]">patience.</em>
                      </p>
                    </div>
                    <span className="hidden h-14 w-14 shrink-0 items-center justify-center rounded-full border border-white/60 font-[family-name:var(--serif)] text-[10px] leading-tight text-white sm:flex sm:text-center">
                      MADE
                      <br />
                      WITH CARE
                    </span>
                  </div>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1 text-[7px] font-semibold tracking-[0.15em] text-[#74796d]">
                <span>THE MAKING / A MOMENT IN THE WORKSHOP</span>
                <a
                  href="https://www.pexels.com/photo/artisan-woman-crafting-clay-pottery-outdoors-30564670/"
                  target="_blank"
                  rel="noreferrer"
                  className="transition-colors hover:text-[#98573e]"
                >
                  PHOTO: SAMIUL HAQUE BHUYAN / PEXELS
                </a>
              </div>
            </ScrollReveal>
          </div>

          <div className="mt-16 grid grid-cols-1 gap-0 border-y border-[#354132]/20 sm:grid-cols-3 lg:mt-20">
            <ScrollReveal
              className="border-b border-[#354132]/15 py-6 sm:border-b-0 sm:border-r sm:pr-7 lg:py-8"
              direction="up"
              delay={60}
            >
              <span className="mb-4 flex items-center gap-3 text-[8px] font-bold tracking-[0.17em] text-[#98573e]">
                <span className="h-px w-6 bg-[#98573e]" />
                01 / MATERIAL
              </span>
              <h3 className="m-0 font-[family-name:var(--serif)] text-[25px] font-normal tracking-[-0.045em] text-[#354132]">
                Start with what is real.
              </h3>
              <p className="mb-0 mt-3 max-w-[330px] text-[11px] leading-[1.9] text-[#74796d]">
                Natural textures and honest materials, chosen for the way they
                feel as much as the way they look.
              </p>
            </ScrollReveal>

            <ScrollReveal
              className="border-b border-[#354132]/15 py-6 sm:border-b-0 sm:border-r sm:px-7 lg:py-8"
              direction="up"
              delay={180}
            >
              <span className="mb-4 flex items-center gap-3 text-[8px] font-bold tracking-[0.17em] text-[#98573e]">
                <span className="h-px w-6 bg-[#98573e]" />
                02 / HUMAN TOUCH
              </span>
              <h3 className="m-0 font-[family-name:var(--serif)] text-[25px] font-normal tracking-[-0.045em] text-[#354132]">
                Leave room for character.
              </h3>
              <p className="mb-0 mt-3 max-w-[330px] text-[11px] leading-[1.9] text-[#74796d]">
                Small variations are part of the story — a reminder that a
                person, not a production line, made this.
              </p>
            </ScrollReveal>

            <ScrollReveal
              className="py-6 sm:pl-7 lg:py-8"
              direction="up"
              delay={300}
            >
              <span className="mb-4 flex items-center gap-3 text-[8px] font-bold tracking-[0.17em] text-[#98573e]">
                <span className="h-px w-6 bg-[#98573e]" />
                03 / EVERYDAY
              </span>
              <h3 className="m-0 font-[family-name:var(--serif)] text-[25px] font-normal tracking-[-0.045em] text-[#354132]">
                Make it part of your day.
              </h3>
              <p className="mb-0 mt-3 max-w-[330px] text-[11px] leading-[1.9] text-[#74796d]">
                Useful pieces become personal when they find a place in the
                everyday rituals of your home.
              </p>
            </ScrollReveal>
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
