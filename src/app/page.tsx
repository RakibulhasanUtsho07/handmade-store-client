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

      <section
        className="relative isolate overflow-hidden bg-[#e9e3d8] px-3 pb-16 pt-3 sm:px-5 sm:pb-20 lg:px-7"
        aria-labelledby="hero-title"
      >
        <div className="relative mx-auto max-w-[1600px]">
          <div className="group relative isolate min-h-[650px] overflow-hidden bg-[#354132] sm:min-h-[720px] lg:min-h-[790px]">
            <Image
              src="https://images.unsplash.com/photo-1493106641515-6b5631de4bb9?auto=format&fit=crop&w=2200&q=90"
              alt="A warm, thoughtfully styled home with handmade objects and natural textures"
              fill
              priority
              unoptimized
              sizes="100vw"
              className="object-cover object-center transition-transform duration-[1800ms] ease-out group-hover:scale-[1.025] motion-reduce:transition-none"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#17241d]/90 via-[#17241d]/58 to-[#17241d]/10" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#17241d]/55 via-transparent to-[#17241d]/15" />

            <div className="relative z-10 mx-auto flex min-h-[650px] max-w-[1440px] flex-col justify-between px-6 py-7 text-[#fffaf1] sm:min-h-[720px] sm:px-10 sm:py-10 lg:min-h-[790px] lg:px-16 lg:py-12">
              <div className="flex items-center justify-between gap-5 border-b border-white/25 pb-5">
                <span className="flex items-center gap-3 text-[8px] font-bold tracking-[0.22em] text-white/85 sm:text-[9px]">
                  <span className="h-px w-8 bg-[#d8b18e]" />
                  A HOME FOR HANDMADE
                </span>
                <span className="text-right text-[8px] font-semibold tracking-[0.18em] text-white/65 sm:text-[9px]">
                  INDEPENDENT MAKERS / THOUGHTFUL OBJECTS
                </span>
              </div>

              <ScrollReveal className="max-w-[880px] py-14" direction="up">
                <p className="mb-6 flex items-center gap-3 text-[9px] font-bold tracking-[0.22em] text-[#e6c7a7]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#e6c7a7]" />
                  MADE SLOWLY. FOUND BY YOU.
                </p>
                <h1
                  id="hero-title"
                  className="m-0 font-[family-name:var(--serif)] text-[clamp(4.2rem,9.3vw,9.8rem)] font-normal leading-[0.79] tracking-[-0.09em] text-[#fffaf1]"
                >
                  Objects with
                  <br />
                  <em className="font-normal text-[#dfb795]">a story.</em>
                </h1>
                <p className="mt-8 max-w-[450px] text-[13px] leading-[1.9] text-white/78 sm:text-[15px]">
                  A considered collection of handmade pieces, chosen for the
                  details you can feel and the stories worth bringing home.
                </p>
                <div className="mt-9 flex flex-wrap items-center gap-5">
                  <Link
                    href="#collection"
                    className="group/cta inline-flex min-h-[55px] items-center justify-between gap-9 bg-[#e6d1b8] px-5 text-[11px] font-bold text-[#29372d] transition-all duration-300 hover:-translate-y-1 hover:bg-[#fff8ed] hover:shadow-[0_16px_36px_rgba(0,0,0,0.24)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white motion-reduce:transition-none"
                  >
                    Discover the collection
                    <span className="text-lg font-normal transition-transform duration-300 group-hover/cta:-translate-y-1 group-hover/cta:translate-x-1">
                      ↗
                    </span>
                  </Link>
                  <Link
                    href="#our-approach"
                    className="border-b border-white/55 pb-2 text-[10px] font-semibold text-white/90 transition-colors hover:border-[#e6c7a7] hover:text-[#e6c7a7]"
                  >
                    The story behind handmade
                  </Link>
                </div>
              </ScrollReveal>

              <div className="flex items-end justify-between gap-5 border-t border-white/25 pt-5">
                <span className="max-w-[220px] text-[8px] font-semibold leading-[1.8] tracking-[0.15em] text-white/65">
                  GOOD THINGS, MADE BY PEOPLE.
                  <br />
                  FOR THE EVERYDAY.
                </span>
                <a
                  href="#new-arrivals"
                  className="group/scroll inline-flex items-center gap-3 text-[8px] font-bold tracking-[0.18em] text-white/85"
                >
                  SCROLL TO DISCOVER
                  <span className="grid h-8 w-8 place-items-center rounded-full border border-white/55 text-sm transition-all duration-300 group-hover/scroll:translate-y-1 group-hover/scroll:bg-white group-hover/scroll:text-[#354132]">
                    ↓
                  </span>
                </a>
              </div>
            </div>
          </div>

          <div
            id="new-arrivals"
            className="relative z-20 mx-3 -mt-8 border border-[#354132]/10 bg-[#f7f4ec] p-4 shadow-[0_22px_55px_rgba(43,54,42,0.12)] sm:mx-8 sm:-mt-14 sm:p-6 lg:mx-14 lg:-mt-16 lg:p-8"
          >
            <div className="mb-5 flex flex-wrap items-end justify-between gap-4 border-b border-[#354132]/15 pb-4">
              <div>
                <p className="mb-2 text-[8px] font-bold tracking-[0.19em] text-[#a26043]">
                  FRESH FROM INDEPENDENT HANDS
                </p>
                <h2 className="m-0 font-[family-name:var(--serif)] text-[clamp(1.8rem,3vw,2.8rem)] leading-none tracking-[-0.055em] text-[#354132]">
                  Just <em className="font-normal text-[#a26043]">arrived.</em>
                </h2>
              </div>
              <Link
                href="/products"
                className="group flex items-center gap-3 pb-1 text-[9px] font-bold tracking-[0.1em] text-[#53634f] transition-colors hover:text-[#a26043]"
              >
                VIEW ALL PIECES
                <span className="text-base transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1">
                  ↗
                </span>
              </Link>
            </div>
            <HeroProductGrid />
          </div>
        </div>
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

      <section
        className="collection-section relative overflow-hidden bg-[#f8f6ef] px-5 py-20 sm:px-8 sm:py-24 lg:px-[6vw] lg:py-28"
        id="collection"
        aria-labelledby="collection-title"
      >
        <div className="collection-section-content mx-auto max-w-[1440px]">
          <ScrollReveal className="mb-10 flex flex-col items-center text-center lg:mb-14" direction="up">
            <span className="mb-5 inline-flex items-center gap-3 text-[8px] font-bold tracking-[0.2em] text-[#a26043]">
              <span className="h-px w-7 bg-[#a26043]" />
              THE KAARU EDIT
              <span className="h-px w-7 bg-[#a26043]" />
            </span>
            <h2
              id="collection-title"
              className="m-0 max-w-[900px] font-[family-name:var(--serif)] text-[clamp(3.5rem,7vw,7rem)] font-normal leading-[0.88] tracking-[-0.08em] text-[#354132]"
            >
              Find your kind
              <br />
              of <em className="font-normal text-[#a26043]">beautiful.</em>
            </h2>
            <p className="mb-0 mt-6 max-w-[540px] text-[12px] leading-[1.9] text-[#73796e] sm:text-[13px]">
              Little things with a lot of character. Browse the pieces, follow
              a feeling, and find something that belongs in your everyday.
            </p>
          </ScrollReveal>

          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-y border-[#354132]/15 py-3">
            <span className="text-[8px] font-bold tracking-[0.17em] text-[#85877b]">
              BROWSE BY FEELING / FILTER BY CATEGORY
            </span>
            <span className="text-[8px] font-semibold tracking-[0.14em] text-[#85877b]">
              THOUGHTFULLY FOUND / 001—008
            </span>
          </div>

          <ScrollReveal direction="up" delay={100}>
            <FeaturedCollection />
          </ScrollReveal>

          <div className="mt-7 flex flex-wrap items-center justify-between gap-3 text-[8px] font-semibold tracking-[0.14em] text-[#85877b]">
            <span>NEW FINDS, FAMILIAR FAVOURITES.</span>
            <Link href="/products" className="group inline-flex items-center gap-3 border-b border-[#354132]/30 pb-1 text-[#53634f] transition-colors hover:border-[#a26043] hover:text-[#a26043]">
              EXPLORE THE FULL MARKETPLACE
              <span className="transition-transform group-hover:translate-x-1">↗</span>
            </Link>
          </div>
        </div>
      </section>

      <section
        className="relative isolate overflow-hidden bg-[#25372d] text-[#fffaf1]"
        id="our-approach"
        aria-labelledby="maker-title"
      >
        <figure className="group relative isolate m-0 min-h-[720px] overflow-hidden sm:min-h-[820px] lg:min-h-[900px]">
          <Image
            src="https://images.unsplash.com/photo-1777332546255-818d0cc8aff9?auto=format&fit=crop&w=2200&q=90"
            alt="Close texture and careful detail of a handwoven natural-fibre handmade piece"
            fill
            unoptimized
            sizes="100vw"
            className="object-cover object-center transition-transform duration-[1800ms] ease-out group-hover:scale-[1.035] motion-reduce:transition-none"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#1d2c23]/90 via-[#1d2c23]/48 to-[#1d2c23]/15" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1d2c23]/85 via-transparent to-[#1d2c23]/20" />

          <div className="relative z-10 mx-auto flex min-h-[720px] max-w-[1440px] flex-col justify-between px-6 py-8 sm:min-h-[820px] sm:px-10 sm:py-12 lg:min-h-[900px] lg:px-16">
            <div className="flex items-center justify-between gap-4 border-b border-white/25 pb-5">
              <p className="m-0 flex items-center gap-3 text-[8px] font-bold tracking-[0.2em] text-[#e3c29f] sm:text-[9px]">
                <span className="h-px w-7 bg-[#e3c29f]" />
                WHY WE LOVE HANDMADE
              </p>
              <span className="text-[8px] font-semibold tracking-[0.17em] text-white/55">
                LOOK A LITTLE CLOSER / 02
              </span>
            </div>

            <ScrollReveal className="max-w-[900px] py-16" direction="left">
              <span className="mb-6 block text-[8px] font-bold tracking-[0.2em] text-[#e3c29f]">
                THE BEAUTY IS NEVER JUST ON THE SURFACE
              </span>
              <h2
                id="maker-title"
                className="m-0 font-[family-name:var(--serif)] text-[clamp(3.6rem,8.6vw,8.8rem)] font-normal leading-[0.82] tracking-[-0.085em] text-[#fffaf1]"
              >
                The good stuff
                <br />
                is in the <em className="font-normal text-[#e3c29f]">details.</em>
              </h2>
              <p className="mt-8 max-w-[470px] text-[13px] leading-[1.95] text-white/76 sm:text-[15px]">
                A slight change in shape. The feel of a natural material. The
                small signs of time spent making something well. Those details
                give a piece its character — and make it feel like yours.
              </p>
              <Link
                href="#collection"
                className="group/feature mt-9 inline-flex items-center gap-5 border-b border-white/55 pb-2 text-[10px] font-bold tracking-[0.08em] text-white transition-colors hover:border-[#e3c29f] hover:text-[#e3c29f]"
              >
                EXPLORE OBJECTS WITH CHARACTER
                <span className="text-base font-normal transition-transform duration-300 group-hover/feature:translate-x-1 group-hover/feature:-translate-y-1">
                  ↗
                </span>
              </Link>
            </ScrollReveal>

            <div className="grid grid-cols-1 gap-0 border-t border-white/25 sm:grid-cols-3">
              <div className="border-b border-white/20 py-5 sm:border-b-0 sm:border-r sm:pr-6">
                <span className="block text-[8px] font-bold tracking-[0.17em] text-[#e3c29f]">01 / CARE</span>
                <p className="mb-0 mt-2 font-[family-name:var(--serif)] text-[22px] leading-none text-white">Made with patience.</p>
              </div>
              <div className="border-b border-white/20 py-5 sm:border-b-0 sm:border-r sm:px-6">
                <span className="block text-[8px] font-bold tracking-[0.17em] text-[#e3c29f]">02 / CHARACTER</span>
                <p className="mb-0 mt-2 font-[family-name:var(--serif)] text-[22px] leading-none text-white">Never quite the same.</p>
              </div>
              <div className="py-5 sm:pl-6">
                <span className="block text-[8px] font-bold tracking-[0.17em] text-[#e3c29f]">03 / CONNECTION</span>
                <p className="mb-0 mt-2 font-[family-name:var(--serif)] text-[22px] leading-none text-white">Made to become yours.</p>
              </div>
            </div>
          </div>
          <figcaption className="absolute bottom-3 right-5 z-20 text-[7px] font-semibold tracking-[0.13em] text-white/45 sm:bottom-4 sm:right-8">
            FIBRE / FORM / FINISH
          </figcaption>
        </figure>
      </section>

      <section
        className="relative isolate overflow-hidden bg-[#e8ddce] px-5 py-20 text-[#354132] sm:px-8 sm:py-24 lg:px-[6vw] lg:py-28"
        aria-labelledby="craft-journey-title"
      >
        <div aria-hidden="true" className="pointer-events-none absolute -left-32 top-24 h-[28rem] w-[28rem] rounded-full border border-[#354132]/10 [box-shadow:0_0_0_35px_rgba(53,65,50,0.025),0_0_0_72px_rgba(53,65,50,0.018)]" />
        <div className="relative mx-auto max-w-[1440px]">
          <ScrollReveal className="mx-auto mb-14 max-w-[920px] text-center lg:mb-20" direction="zoom">
            <span className="mb-6 inline-flex items-center gap-3 text-[8px] font-bold tracking-[0.2em] text-[#a26043]">
              <span className="h-px w-7 bg-[#a26043]" />
              THE KAARU WAY
              <span className="h-px w-7 bg-[#a26043]" />
            </span>
            <h2
              id="craft-journey-title"
              className="m-0 font-[family-name:var(--serif)] text-[clamp(3.5rem,7.8vw,7.4rem)] font-normal leading-[0.84] tracking-[-0.08em] text-[#303a30]"
            >
              Three things make
              <br />
              a piece <em className="font-normal text-[#a65e43]">matter.</em>
            </h2>
            <p className="mx-auto mb-0 mt-6 max-w-[510px] text-[12px] leading-[1.9] text-[#72796d] sm:text-[13px]">
              Not just what an object looks like — but where it begins, who
              makes it, and the life it finds with you.
            </p>
          </ScrollReveal>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3 md:gap-4">
            <ScrollReveal className="group relative flex min-h-[360px] flex-col justify-between overflow-hidden border border-[#354132]/10 bg-[#f5f0e6] p-7 transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_22px_44px_rgba(53,65,50,0.10)] sm:min-h-[420px] sm:p-9 motion-reduce:transition-none" direction="up" delay={60}>
              <div className="flex items-start justify-between">
                <span className="font-[family-name:var(--serif)] text-[4.5rem] leading-none tracking-[-0.08em] text-[#a26043] transition-transform duration-500 group-hover:-translate-y-2">01</span>
                <span className="mt-2 text-[8px] font-bold tracking-[0.17em] text-[#85877b]">THE BEGINNING</span>
              </div>
              <div>
                <div className="mb-5 h-px w-full bg-[#354132]/15 transition-all duration-500 group-hover:bg-[#a26043]" />
                <h3 className="m-0 max-w-[300px] font-[family-name:var(--serif)] text-[clamp(2rem,3vw,2.7rem)] font-normal leading-[0.96] tracking-[-0.06em] text-[#354132]">
                  Honest materials.
                  <em className="block pt-1 font-normal text-[#a26043]">Natural character.</em>
                </h3>
                <p className="mb-0 mt-5 max-w-[340px] text-[11px] leading-[1.9] text-[#72796d]">
                  It starts with the feel of clay, fibre, wood and the little
                  imperfections that make each material its own.
                </p>
              </div>
            </ScrollReveal>

            <ScrollReveal className="group relative flex min-h-[360px] flex-col justify-between overflow-hidden bg-[#a26043] p-7 text-[#fff7eb] transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_22px_44px_rgba(103,60,42,0.18)] sm:min-h-[420px] sm:p-9 motion-reduce:transition-none" direction="up" delay={180}>
              <div className="flex items-start justify-between">
                <span className="font-[family-name:var(--serif)] text-[4.5rem] leading-none tracking-[-0.08em] text-[#f5d8bd] transition-transform duration-500 group-hover:-translate-y-2">02</span>
                <span className="mt-2 text-[8px] font-bold tracking-[0.17em] text-white/65">THE HUMAN TOUCH</span>
              </div>
              <div>
                <div className="mb-5 h-px w-full bg-white/30 transition-all duration-500 group-hover:bg-white" />
                <h3 className="m-0 max-w-[300px] font-[family-name:var(--serif)] text-[clamp(2rem,3vw,2.7rem)] font-normal leading-[0.96] tracking-[-0.06em] text-white">
                  Made by someone.
                  <em className="block pt-1 font-normal text-[#f5d8bd]">Not by the thousands.</em>
                </h3>
                <p className="mb-0 mt-5 max-w-[340px] text-[11px] leading-[1.9] text-white/78">
                  Every mark carries a maker’s hand, a point of view and the
                  time it took to make something well.
                </p>
              </div>
            </ScrollReveal>

            <ScrollReveal className="group relative flex min-h-[360px] flex-col justify-between overflow-hidden bg-[#354132] p-7 text-[#fffaf1] transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_22px_44px_rgba(53,65,50,0.18)] sm:min-h-[420px] sm:p-9 motion-reduce:transition-none" direction="up" delay={300}>
              <div className="flex items-start justify-between">
                <span className="font-[family-name:var(--serif)] text-[4.5rem] leading-none tracking-[-0.08em] text-[#d8b795] transition-transform duration-500 group-hover:-translate-y-2">03</span>
                <span className="mt-2 text-[8px] font-bold tracking-[0.17em] text-white/55">THE EVERYDAY</span>
              </div>
              <div>
                <div className="mb-5 h-px w-full bg-white/25 transition-all duration-500 group-hover:bg-[#d8b795]" />
                <h3 className="m-0 max-w-[300px] font-[family-name:var(--serif)] text-[clamp(2rem,3vw,2.7rem)] font-normal leading-[0.96] tracking-[-0.06em] text-white">
                  Chosen by you.
                  <em className="block pt-1 font-normal text-[#d8b795]">Made to be lived with.</em>
                </h3>
                <p className="mb-0 mt-5 max-w-[340px] text-[11px] leading-[1.9] text-white/70">
                  The right piece becomes part of your home, your habits and
                  the small rituals that make a place feel yours.
                </p>
              </div>
            </ScrollReveal>
          </div>

          <ScrollReveal className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-[#354132]/20 pt-5 text-[8px] font-bold tracking-[0.16em] text-[#85877b]" direction="up" delay={180}>
            <span>GOOD THINGS TAKE A HUMAN TOUCH.</span>
            <Link href="#collection" className="group inline-flex items-center gap-3 text-[#53634f] transition-colors hover:text-[#a26043]">
              FIND YOUR PIECE
              <span className="transition-transform group-hover:translate-x-1">↗</span>
            </Link>
          </ScrollReveal>
        </div>
      </section>

      <section
        className="relative isolate overflow-hidden bg-[#25372d] px-5 py-24 text-[#fffaf1] sm:px-8 sm:py-28 lg:px-[6vw] lg:py-36"
        id="our-note"
        aria-labelledby="closing-title"
      >
        <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 select-none text-center font-[family-name:var(--serif)] text-[clamp(18rem,48vw,48rem)] leading-none tracking-[-0.15em] text-white/[0.035]">
          K
        </span>
        <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 h-[min(78vw,760px)] w-[min(78vw,760px)] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.08] [box-shadow:0_0_0_38px_rgba(255,255,255,0.018),0_0_0_82px_rgba(255,255,255,0.012)]" />
        <div className="relative mx-auto flex min-h-[490px] max-w-[1200px] flex-col items-center justify-center text-center sm:min-h-[560px] lg:min-h-[620px]">
          <ScrollReveal className="flex flex-col items-center" direction="zoom">
            <span className="mb-8 inline-flex items-center gap-3 text-[8px] font-bold tracking-[0.22em] text-[#dfbd9b] sm:text-[9px]">
              <span className="h-px w-7 bg-[#c99470]" />
              A LITTLE NOTE FROM KAARU
              <span className="h-px w-7 bg-[#c99470]" />
            </span>
            <h2
              id="closing-title"
              className="m-0 max-w-[1100px] font-[family-name:var(--serif)] text-[clamp(3.8rem,8vw,8rem)] font-normal leading-[0.85] tracking-[-0.085em] text-[#fffaf1]"
            >
              Bring home
              <br />
              something with
              <br />
              <em className="font-normal text-[#dfbd9b]">a story.</em>
            </h2>
            <p className="mx-auto mb-0 mt-8 max-w-[470px] text-[12px] leading-[1.95] text-white/65 sm:text-[13px]">
              Find the piece that feels right. Give it a place in your home,
              make it part of your day, and enjoy knowing there are human
              hands behind it.
            </p>
            <Link
              href="/products"
              className="group mt-10 inline-flex min-h-[58px] items-center gap-10 border border-[#e4d0b7] bg-[#e4d0b7] px-6 text-[10px] font-bold tracking-[0.04em] text-[#29372d] transition-all duration-300 hover:-translate-y-1 hover:border-[#fff7eb] hover:bg-[#fff7eb] hover:shadow-[0_18px_42px_rgba(0,0,0,0.2)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white motion-reduce:transition-none"
            >
              EXPLORE THE COLLECTION
              <span className="text-xl font-normal transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1">
                ↗
              </span>
            </Link>
          </ScrollReveal>
          <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-center justify-between gap-4 border-t border-white/20 pt-5 text-[7px] font-bold tracking-[0.16em] text-white/40">
            <span>KAARU — GOOD THINGS, MADE BY PEOPLE.</span>
            <span>FOR THE MAKERS & THE KEEPERS</span>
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
