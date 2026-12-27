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
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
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
        className="hero-product-grid hero-product-grid--loading"
        aria-label="Loading the latest handmade pieces"
        aria-busy="true"
      >
        {Array.from({ length: 4 }, (_, index) => (
          <div className="hero-product-skeleton" key={index}>
            <span className="hero-product-skeleton-image" />
            <span className="hero-product-skeleton-line hero-product-skeleton-line--short" />
            <span className="hero-product-skeleton-line" />
          </div>
        ))}
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="hero-product-empty" role="alert">
        <span className="hero-product-empty-mark" aria-hidden="true">✳</span>
        <p>We couldn’t reach the latest pieces just now.</p>
        <button type="button" onClick={retry}>
          Try again <span aria-hidden="true">↗</span>
        </button>
        <Link href="/products">Explore all pieces</Link>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="hero-product-empty">
        <span className="hero-product-empty-mark" aria-hidden="true">✳</span>
        <p>The shelves are waiting for their first stories.</p>
        <Link href="/products">Explore the marketplace <span aria-hidden="true">↗</span></Link>
      </div>
    );
  }

  return (
    <div className={products.length === 4 ? "hero-product-grid hero-product-grid--editorial" : "hero-product-grid"}>
      {products.map((product, index) => (
        <article className="hero-product-card" key={product.id}>
          <Link
            className="hero-product-link"
            href={"/products/" + product.id}
            aria-label={"View " + product.name}
          >
            <div className="hero-product-image">
              <Image
                src={product.imageUrl}
                alt={product.name}
                fill
                unoptimized
                sizes="(max-width: 760px) 44vw, (max-width: 1100px) 28vw, 22vw"
              />
              <span className="hero-product-index">
                {String(index + 1).padStart(2, "0")}
              </span>
              {product.stock === 0 && (
                <span className="hero-product-stock">Out of stock</span>
              )}
            </div>
            <div className="hero-product-copy">
              <span className="hero-product-category">
                {formatCategory(product.category)}
              </span>
              <strong className="hero-product-name">{product.name}</strong>
              <span className="hero-product-price">
                {priceFormatter.format(product.price)}
              </span>
            </div>
          </Link>
        </article>
      ))}
    </div>
  );
}
