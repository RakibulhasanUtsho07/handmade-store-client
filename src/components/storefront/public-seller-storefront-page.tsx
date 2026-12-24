"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

import {
  getPublicSellerStorefront,
  ShoppingApiError,
  type PublicStorefront,
} from "@/lib/customer-shopping-api";
import { ShoppingChrome } from "./customer-shopping-chrome";
import styles from "./customer-shopping.module.css";

const money = new Intl.NumberFormat("en-BD", {
  maximumFractionDigits: 2,
});

function formatPrice(value: number): string {
  return "৳ " + money.format(value);
}

function formatCategory(value: string): string {
  return value.replace(/[-_]+/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function safeExternalUrl(value?: string): string {
  if (!value) return "";
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.toString() : "";
  } catch {
    return "";
  }
}

export default function PublicSellerStorefrontPage({
  slug,
}: {
  slug: string;
}) {
  const [store, setStore] = useState<PublicStorefront | null>(null);
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<"newest" | "price_asc" | "price_desc">("newest");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    getPublicSellerStorefront(slug, {
      page,
      limit: 12,
      sort,
      signal: controller.signal,
    })
      .then((result) => {
        if (controller.signal.aborted) return;
        setStore(result);
        setError("");
        setIsLoading(false);
      })
      .catch((loadError: unknown) => {
        if (controller.signal.aborted || (loadError instanceof Error && loadError.name === "AbortError")) return;
        setError(
          loadError instanceof ShoppingApiError && loadError.status === 404
            ? "This maker’s shop is not available. It may be unpublished or the address may have changed."
            : loadError instanceof Error
              ? loadError.message
              : "We couldn’t open this maker’s shop.",
        );
        setIsLoading(false);
      });

    return () => controller.abort();
  }, [slug, page, sort, retryCount]);

  function changeSort(nextSort: "newest" | "price_asc" | "price_desc") {
    if (nextSort === sort) return;
    setIsLoading(true);
    setError("");
    setPage(1);
    setSort(nextSort);
  }

  function changePage(nextPage: number) {
    if (!store || nextPage < 1 || nextPage > store.pagination.totalPages || nextPage === page) return;
    setIsLoading(true);
    setError("");
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const storefront = store?.storefront;
  const bannerUrl = safeExternalUrl(storefront?.bannerUrl);
  const logoUrl = safeExternalUrl(storefront?.logoUrl);
  const websiteUrl = safeExternalUrl(storefront?.links.website);
  const instagramUrl = safeExternalUrl(storefront?.links.instagram);
  const facebookUrl = safeExternalUrl(storefront?.links.facebook);

  return (
    <ShoppingChrome note="MEET THE MAKER BEHIND THE PIECE.">
      {isLoading && !store ? (
        <div className={styles.content}>
          <div className={styles.loadingState} aria-live="polite">
            <span><span className={styles.loadingDot} /> Opening the maker’s studio…</span>
          </div>
        </div>
      ) : error && !store ? (
        <div className={styles.content}>
          <div className={styles.storeState} role="alert">
            <span className={styles.emptyMark} aria-hidden="true">✳</span>
            <h2>A little detour.</h2>
            <p>{error}</p>
            <button
              className={styles.secondaryButton}
              type="button"
              onClick={() => { setIsLoading(true); setError(""); setRetryCount((value) => value + 1); }}
            >Try again <span>↗</span></button>
            <p><Link href="/products">Explore all pieces instead</Link></p>
          </div>
        </div>
      ) : store && storefront ? (
        <>
          <section className={styles.storeHero}>
            <div className={styles.storeHeroImage}>
              {bannerUrl && <Image src={bannerUrl} alt="" fill unoptimized priority sizes="100vw" />}
            </div>
            <div className={styles.storeHeroScrim} />
            <div className={styles.storeHeroContent}>
              <div className={styles.storeIdentity}>
                <span className={styles.storeLogo}>
                  {logoUrl
                    ? <Image src={logoUrl} alt="" width={52} height={52} unoptimized />
                    : storefront.storeName.trim().charAt(0).toUpperCase()}
                </span>
                <p className={styles.kicker}>AN INDEPENDENT KAARU MAKER</p>
              </div>
              <h1 className={styles.storeTitle}>{storefront.storeName}<br /><em>by {store.seller.displayName}</em></h1>
              <p className={styles.storeHeroDescription}>{storefront.description}</p>
              <div className={styles.storeMeta}>
                {storefront.location && <span>{storefront.location}</span>}
                <span>{store.pagination.total} {store.pagination.total === 1 ? "piece" : "pieces"} in this shop</span>
                {storefront.contactPhone && <span>{storefront.contactPhone}</span>}
              </div>
              {(websiteUrl || instagramUrl || facebookUrl) && (
                <div className={styles.storeLinks}>
                  {websiteUrl && <a href={websiteUrl} target="_blank" rel="noopener noreferrer">Website <span>↗</span></a>}
                  {instagramUrl && <a href={instagramUrl} target="_blank" rel="noopener noreferrer">Instagram <span>↗</span></a>}
                  {facebookUrl && <a href={facebookUrl} target="_blank" rel="noopener noreferrer">Facebook <span>↗</span></a>}
                </div>
              )}
            </div>
          </section>

          <section className={styles.storeBody}>
            {(storefront.shippingPolicy || storefront.returnPolicy) && (
              <div className={styles.storeDetails}>
                <div>
                  <p className={styles.kicker}>A NOTE FROM THE STUDIO</p>
                  <h2>Good pieces, thoughtfully sent.</h2>
                  <p>{storefront.description}</p>
                </div>
                <div className={styles.policyList}>
                  {storefront.shippingPolicy && (
                    <section>
                      <h3>Shipping & delivery</h3>
                      <p>{storefront.shippingPolicy}</p>
                    </section>
                  )}
                  {storefront.returnPolicy && (
                    <section>
                      <h3>Returns & exchanges</h3>
                      <p>{storefront.returnPolicy}</p>
                    </section>
                  )}
                </div>
              </div>
            )}

            <div className={styles.storeProductsHead}>
              <div>
                <p className={styles.kicker}>FROM THIS MAKER</p>
                <h2>Pieces from <em>the studio.</em></h2>
              </div>
              <div className={styles.storeProductsTools}>
                <p className={styles.storeProductsCount}>
                  {isLoading ? "Refreshing the collection…" : "Showing " + store.products.length + " of " + store.pagination.total}
                </p>
                <label>
                  <span className="visually-hidden">Sort maker’s products</span>
                  <select
                    className={styles.sortSelect}
                    value={sort}
                    onChange={(event) => changeSort(event.target.value as "newest" | "price_asc" | "price_desc")}
                  >
                    <option value="newest">Recently added</option>
                    <option value="price_asc">Price: low to high</option>
                    <option value="price_desc">Price: high to low</option>
                  </select>
                </label>
              </div>
            </div>

            {error && <p className={styles.inlineError} role="alert">{error}</p>}
            {isLoading ? (
              <div className={styles.loadingState} aria-live="polite">Refreshing this maker’s pieces…</div>
            ) : store.products.length > 0 ? (
              <>
                <div className={styles.storeGrid}>
                  {store.products.map((product, index) => (
                    <article className={styles.storeProduct} key={product.id}>
                      <Link className={styles.storeProductImage} href={"/products/" + product.id} aria-label={"View " + product.name}>
                        <Image src={product.imageUrl} alt={product.name} fill unoptimized sizes="(max-width: 760px) 50vw, (max-width: 980px) 33vw, 25vw" />
                        <span>{String((page - 1) * store.pagination.limit + index + 1).padStart(2, "0")}</span>
                      </Link>
                      <div className={styles.storeProductMeta}>
                        <span>{formatCategory(product.category)}</span>
                        {product.ratingCount > 0 && <span>★ {product.ratingAverage.toFixed(1)} ({product.ratingCount})</span>}
                      </div>
                      <h3><Link href={"/products/" + product.id}>{product.name}</Link></h3>
                      <p className={styles.storeProductPrice}>{formatPrice(product.price)}</p>
                      {product.stock < 1 && <span className={styles.storeProductOut}>CURRENTLY UNAVAILABLE</span>}
                    </article>
                  ))}
                </div>

                {store.pagination.totalPages > 1 && (
                  <nav className={styles.pagination} aria-label="Store product pages">
                    <button type="button" disabled={page <= 1 || isLoading} onClick={() => changePage(page - 1)}>Previous</button>
                    <span>Page {page} of {store.pagination.totalPages}</span>
                    <button type="button" disabled={page >= store.pagination.totalPages || isLoading} onClick={() => changePage(page + 1)}>Next</button>
                  </nav>
                )}
              </>
            ) : (
              <div className={styles.storeState}>
                <h2>The shelves are taking shape.</h2>
                <p>This maker hasn’t added any pieces to the public shop yet. Come back soon, or browse the wider Kaaru collection.</p>
                <Link className={styles.secondaryButton} href="/products">Explore all pieces <span>↗</span></Link>
              </div>
            )}
          </section>
        </>
      ) : null}
    </ShoppingChrome>
  );
}
