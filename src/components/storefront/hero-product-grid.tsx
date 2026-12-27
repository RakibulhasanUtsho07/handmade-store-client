"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

import {
  listPublicProducts,
  type StoreProduct,
} from "@/lib/products-api";

const priceFormatter = new Intl.NumberFormat("en-BD", {
  style: "currency",
  currency: "BDT",
  maximumFractionDigits: 0,
});

function formatCategory(category: string): string {
  return category
    .split(/[-_]+/)
    .map((word) => (word ? word[0].toUpperCase() + word.slice(1) : word))
    .join(" ");
}

export default function HeroProductGrid() {
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    listPublicProducts(
      { page: 1, limit: 4, sort: "newest" },
      controller.signal,
    )
      .then((result) => {
        if (controller.signal.aborted) return;
        setProducts(result.products.slice(0, 4));
        setStatus("ready");
      })
      .catch((error: unknown) => {
        if (
          controller.signal.aborted ||
          (error instanceof Error && error.name === "AbortError")
        ) {
          return;
        }

        setStatus("error");
      });

    return () => controller.abort();
  }, [retryCount]);

  function retry() {
    setProducts([]);
    setStatus("loading");
    setRetryCount((count) => count + 1);
  }

  if (status === "loading") {
    return (
      <div
        className="grid grid-cols-2 gap-3 md:grid-cols-4"
        aria-label="Loading the latest handmade pieces"
        aria-busy="true"
      >
        {Array.from({ length: 4 }, (_, index) => (
          <div className="animate-pulse" key={index}>
            <div className="aspect-[1.08/1] bg-[#e4e1d7] sm:aspect-[1.18/1]" />
            <div className="mt-3 h-2 w-1/3 bg-[#e4e1d7]" />
            <div className="mt-2 h-3 w-3/4 bg-[#e4e1d7]" />
            <div className="mt-2 h-2 w-1/4 bg-[#e4e1d7]" />
          </div>
        ))}
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="flex min-h-40 flex-col items-center justify-center gap-3 border border-dashed border-[#354132]/20 bg-white/40 px-5 py-8 text-center" role="alert">
        <span aria-hidden="true" className="text-2xl text-[#a26043]">✳</span>
        <p className="m-0 text-[12px] text-[#687366]">
          We couldn’t reach the latest pieces just now.
        </p>
        <button
          className="border-b border-[#354132]/40 pb-1 text-[10px] font-bold text-[#354132] transition-colors hover:border-[#a26043] hover:text-[#a26043]"
          type="button"
          onClick={retry}
        >
          Try again ↗
        </button>
        <Link className="text-[10px] text-[#687366] underline underline-offset-4" href="/products">
          Explore all pieces
        </Link>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="flex min-h-40 flex-col items-center justify-center gap-3 border border-dashed border-[#354132]/20 bg-white/40 px-5 py-8 text-center">
        <span aria-hidden="true" className="text-2xl text-[#a26043]">✳</span>
        <p className="m-0 text-[12px] text-[#687366]">
          The shelves are waiting for their first stories.
        </p>
        <Link className="text-[10px] font-bold text-[#354132] underline underline-offset-4" href="/products">
          Explore the marketplace ↗
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-5 md:grid-cols-4 md:gap-x-5">
      {products.map((product, index) => (
        <article className="group min-w-0" key={product.id}>
          <Link
            className="block"
            href={"/products/" + product.id}
            aria-label={"View " + product.name}
          >
            <div className="relative aspect-[1.08/1] overflow-hidden bg-[#e6e1d5] sm:aspect-[1.18/1]">
              <Image
                src={product.imageUrl}
                alt={product.name}
                fill
                unoptimized
                sizes="(max-width: 767px) 46vw, 23vw"
                className="object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.055] motion-reduce:transition-none"
              />
              <span className="absolute left-2 top-2 bg-[#f8f5ed]/90 px-2 py-1 text-[7px] font-bold tracking-[0.12em] text-[#354132]">
                {String(index + 1).padStart(2, "0")}
              </span>
              {product.stock === 0 ? (
                <span className="absolute bottom-2 left-2 bg-[#354132]/90 px-2 py-1 text-[7px] font-semibold text-white">
                  Out of stock
                </span>
              ) : null}
              <span className="absolute bottom-2 right-2 grid h-8 w-8 translate-y-2 place-items-center rounded-full bg-[#f8f5ed] text-base text-[#354132] opacity-0 shadow-lg transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100">
                ↗
              </span>
            </div>
            <div className="pt-3">
              <span className="block truncate text-[7px] font-bold uppercase tracking-[0.15em] text-[#a26043]">
                {formatCategory(product.category)}
              </span>
              <strong className="mt-1 block line-clamp-1 font-[family-name:var(--serif)] text-[clamp(1rem,1.5vw,1.35rem)] font-normal leading-tight tracking-[-0.035em] text-[#354132] transition-colors group-hover:text-[#a26043]">
                {product.name}
              </strong>
              <span className="mt-1.5 block text-[9px] font-semibold tabular-nums text-[#65745f]">
                {priceFormatter.format(product.price)}
              </span>
            </div>
          </Link>
        </article>
      ))}
    </div>
  );
}
