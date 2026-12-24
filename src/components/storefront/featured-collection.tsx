"use client";

import Image from "next/image";
import {
  useEffect,
  useState,
  type FormEvent,
} from "react";

import {
  listPublicProducts,
  type ProductSort,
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

function ProductCard({ product, index }: { product: StoreProduct; index: number }) {
  const hasReviews = product.ratingCount > 0;

  return (
    <article className="collection-card">
      <div className="collection-card-image">
        <Image
          src={product.imageUrl}
          alt={product.name}
          fill
          unoptimized
          sizes="(max-width: 640px) 100vw, (max-width: 1000px) 50vw, 25vw"
        />
        {product.stock === 0 && (
          <span className="product-stock-label">Currently unavailable</span>
        )}
        <span className="product-image-index">
          {String(index + 1).padStart(2, "0")}
        </span>
      </div>

      <div className="collection-card-copy">
        <div className="product-card-overline">
          <span>{formatCategory(product.category)}</span>
          {hasReviews && (
            <span
              className="product-rating"
              aria-label={`${product.ratingAverage.toFixed(1)} out of 5 from ${product.ratingCount} reviews`}
            >
              <span aria-hidden="true">★</span>
              {product.ratingAverage.toFixed(1)}
              <span className="product-rating-count">({product.ratingCount})</span>
            </span>
          )}
        </div>

        <h3>{product.name}</h3>
        <p className="product-price">{priceFormatter.format(product.price)}</p>
      </div>
    </article>
  );
}

function CollectionError({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="collection-state" role="alert">
      <span className="state-mark" aria-hidden="true">↻</span>
      <h3>We’ll be right back.</h3>
      <p>{message}</p>
      <button className="text-action" type="button" onClick={onRetry}>
        Try again <span aria-hidden="true">↗</span>
      </button>
    </div>
  );
}

export default function FeaturedCollection() {
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [total, setTotal] = useState(0);
  const [searchInput, setSearchInput] = useState("");
  const [activeSearch, setActiveSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("");
  const [sort, setSort] = useState<ProductSort>("newest");
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    listPublicProducts(
      {
        page,
        limit: 8,
        search: activeSearch || undefined,
        category: activeCategory || undefined,
        sort,
      },
      controller.signal,
    )
      .then((result) => {
        setProducts((current) => {
          if (page === 1) {
            return result.products;
          }

          const existingIds = new Set(current.map((product) => product.id));
          return [
            ...current,
            ...result.products.filter((product) => !existingIds.has(product.id)),
          ];
        });
        setTotal(result.pagination.total);
        setHasMore(result.pagination.page < result.pagination.totalPages);

        if (!activeSearch && !activeCategory) {
          const uniqueCategories = Array.from(
            new Set(result.products.map((product) => product.category)),
          ).sort((a, b) => a.localeCompare(b));

          setCategories(uniqueCategories);
        }
      })
      .catch((loadError: unknown) => {
        if (loadError instanceof Error && loadError.name === "AbortError") {
          return;
        }

        setError(
          loadError instanceof Error
            ? loadError.message
            : "We couldn't load the collection. Please try again.",
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
          setIsLoadingMore(false);
        }
      });

    return () => controller.abort();
  }, [activeCategory, activeSearch, page, retryCount, sort]);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextSearch = searchInput.trim();
    if (nextSearch === activeSearch && activeCategory === "") {
      setRetryCount((count) => count + 1);
      return;
    }

    setError("");
    setIsLoading(true);
    setIsLoadingMore(false);
    setPage(1);
    setActiveSearch(nextSearch);
    setActiveCategory("");
  }

  function selectCategory(category: string) {
    if (category === activeCategory) return;

    setError("");
    setIsLoading(true);
    setIsLoadingMore(false);
    setPage(1);
    setActiveCategory(category);
  }

  function changeSort(value: ProductSort) {
    if (value === sort) return;

    setError("");
    setIsLoading(true);
    setIsLoadingMore(false);
    setPage(1);
    setSort(value);
  }

  function resetFilters() {
    setError("");
    setIsLoading(true);
    setIsLoadingMore(false);
    setPage(1);
    setSearchInput("");
    setActiveSearch("");
    setActiveCategory("");
    setSort("newest");
  }

  function retry() {
    setError("");

    if (page === 1) {
      setIsLoading(true);
      setIsLoadingMore(false);
    } else {
      setIsLoadingMore(true);
    }

    setRetryCount((count) => count + 1);
  }

  function loadMore() {
    if (!hasMore || isLoadingMore) return;

    setError("");
    setIsLoadingMore(true);
    setPage((current) => current + 1);
  }

  return (
    <div className="featured-collection">
      <div className="collection-toolbar">
        <div className="collection-filters" role="group" aria-label="Filter products by category">
          <button
            className={activeCategory === "" ? "filter-chip is-active" : "filter-chip"}
            type="button"
            onClick={() => selectCategory("")}
            aria-pressed={activeCategory === ""}
          >
            All pieces
          </button>
          {categories.map((category) => (
            <button
              className={activeCategory === category ? "filter-chip is-active" : "filter-chip"}
              key={category}
              type="button"
              onClick={() => selectCategory(category)}
              aria-pressed={activeCategory === category}
            >
              {formatCategory(category)}
            </button>
          ))}
        </div>

        <div className="collection-tools">
          <form className="collection-search" onSubmit={handleSearch} role="search">
            <label className="visually-hidden" htmlFor="collection-search">
              Search the collection
            </label>
            <input
              id="collection-search"
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Find a piece"
              maxLength={100}
            />
            <button type="submit" aria-label="Search products">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="10.8" cy="10.8" r="6.7" />
                <path d="m16 16 5 5" />
              </svg>
            </button>
          </form>

          <label className="collection-sort">
            <span>Sort</span>
            <select
              value={sort}
              onChange={(event) => changeSort(event.target.value as ProductSort)}
              aria-label="Sort products"
            >
              <option value="newest">Recently added</option>
              <option value="price_asc">Price: low to high</option>
              <option value="price_desc">Price: high to low</option>
            </select>
          </label>
        </div>
      </div>

      <div className="collection-result-line" aria-live="polite">
        {isLoading
          ? "Gathering the latest pieces…"
          : isLoadingMore
            ? `Loading more pieces… ${products.length} shown so far`
            : error
              ? "The collection is temporarily unavailable."
              : `Showing ${products.length} of ${total} ${total === 1 ? "piece" : "pieces"}`}
      </div>

      {isLoading ? (
        <div className="collection-grid" aria-label="Loading products" aria-busy="true">
          {Array.from({ length: 4 }, (_, index) => (
            <div className="collection-skeleton" key={index}>
              <div className="skeleton-image" />
              <div className="skeleton-line skeleton-line--short" />
              <div className="skeleton-line" />
              <div className="skeleton-line skeleton-line--price" />
            </div>
          ))}
        </div>
      ) : products.length > 0 ? (
        <>
          <div className="collection-grid">
            {products.map((product, index) => (
              <ProductCard key={product.id} product={product} index={index} />
            ))}
          </div>

          {error ? (
            <div className="collection-inline-error" role="alert">
              <span>{error}</span>
              <button className="text-action" type="button" onClick={retry}>
                Retry loading <span aria-hidden="true">↗</span>
              </button>
            </div>
          ) : hasMore ? (
            <div className="collection-more">
              <button
                className="button-outline"
                type="button"
                onClick={loadMore}
                disabled={isLoadingMore}
              >
                {isLoadingMore ? "Loading pieces…" : "Load more pieces"}
                <span aria-hidden="true">↓</span>
              </button>
            </div>
          ) : null}
        </>
      ) : error ? (
        <CollectionError message={error} onRetry={retry} />
      ) : (
        <div className="collection-state">
          <span className="state-mark" aria-hidden="true">✳</span>
          <h3>{activeSearch || activeCategory ? "Nothing quite like that yet." : "The shelves are being filled."}</h3>
          <p>
            {activeSearch || activeCategory
              ? "Try another search or clear the filters to see the full collection."
              : "The first pieces will appear here as makers add their work."}
          </p>
          {(activeSearch || activeCategory) && (
            <button className="text-action" type="button" onClick={resetFilters}>
              Clear filters <span aria-hidden="true">↗</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
