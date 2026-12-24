"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";

import {
  listPublicProducts,
  type ProductSort,
  type StoreProduct,
} from "../../lib/products-api";
import ProductCard from "./product-card";

const PAGE_SIZE = 100;
const VISIBLE_STEP = 16;

function formatCategory(category: string): string {
  return category
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatCount(value: number): string {
  return new Intl.NumberFormat("en-BD").format(value);
}

function ProductSkeleton() {
  return (
    <div className="catalog-skeleton" aria-hidden="true">
      <div className="catalog-skeleton-image" />
      <div className="catalog-skeleton-meta" />
      <div className="catalog-skeleton-title" />
      <div className="catalog-skeleton-price" />
    </div>
  );
}

export default function ProductCatalog() {
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [total, setTotal] = useState(0);

  const [searchInput, setSearchInput] = useState("");
  const [activeSearch, setActiveSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("");
  const [minPriceInput, setMinPriceInput] = useState("");
  const [maxPriceInput, setMaxPriceInput] = useState("");
  const [appliedMinPrice, setAppliedMinPrice] = useState<number | undefined>();
  const [appliedMaxPrice, setAppliedMaxPrice] = useState<number | undefined>();
  const [sort, setSort] = useState<ProductSort>("newest");

  const [visibleCount, setVisibleCount] = useState(VISIBLE_STEP);
  const [serverPage, setServerPage] = useState(1);
  const [hasMoreServer, setHasMoreServer] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [loadMoreError, setLoadMoreError] = useState("");
  const [priceError, setPriceError] = useState("");
  const [isFilterPanelOpen, setIsFilterPanelOpen] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const loadMoreControllerRef = useRef<AbortController | null>(null);
  useEffect(() => {
    loadMoreControllerRef.current?.abort();
    loadMoreControllerRef.current = null;

    const controller = new AbortController();

    listPublicProducts(
      {
        page: 1,
        limit: PAGE_SIZE,
        search: activeSearch || undefined,
        category: activeCategory || undefined,
        minPrice: appliedMinPrice,
        maxPrice: appliedMaxPrice,
        sort,
      },
      controller.signal,
    )
      .then((result) => {
        if (controller.signal.aborted) {
          return;
        }

        setProducts(result.products);
        setTotal(result.pagination.total);
        setServerPage(result.pagination.page);
        setHasMoreServer(
          result.pagination.page < result.pagination.totalPages,
        );

        // The API has no separate category endpoint. Build the filter
        // options from real product records returned by the public listing.
        if (
          !activeSearch &&
          !activeCategory &&
          appliedMinPrice === undefined &&
          appliedMaxPrice === undefined
        ) {
          setCategories(
            Array.from(
              new Set(result.products.map((product) => product.category)),
            ).sort((a, b) => a.localeCompare(b)),
          );
        }
      })
      .catch((loadError: unknown) => {
        if (loadError instanceof Error && loadError.name === "AbortError") {
          return;
        }

        setError(
          loadError instanceof Error
            ? loadError.message
            : "The collection could not be loaded. Please try again.",
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => {
      controller.abort();
      loadMoreControllerRef.current?.abort();
    };
  }, [
    activeCategory,
    activeSearch,
    appliedMaxPrice,
    appliedMinPrice,
    retryCount,
    sort,
  ]);

  function prepareQueryChange() {
    loadMoreControllerRef.current?.abort();
    loadMoreControllerRef.current = null;
    setIsLoading(true);
    setIsLoadingMore(false);
    setError("");
    setLoadMoreError("");
    setVisibleCount(VISIBLE_STEP);
    setServerPage(1);
    setHasMoreServer(false);
  }

  function clearSearchFilter() {
    if (!activeSearch) return;
    prepareQueryChange();
    setSearchInput("");
    setActiveSearch("");
  }

  function clearCategoryFilter() {
    if (!activeCategory) return;
    prepareQueryChange();
    setActiveCategory("");
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextSearch = searchInput.trim();
    if (nextSearch !== activeSearch) {
      prepareQueryChange();
      setActiveSearch(nextSearch);
    }

    setIsFilterPanelOpen(false);
  }

  function applyPriceRange(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPriceError("");

    const min = minPriceInput.trim() === "" ? undefined : Number(minPriceInput);
    const max = maxPriceInput.trim() === "" ? undefined : Number(maxPriceInput);

    if (
      (min !== undefined && (!Number.isFinite(min) || min < 0)) ||
      (max !== undefined && (!Number.isFinite(max) || max < 0))
    ) {
      setPriceError("Enter a valid non-negative price.");
      return;
    }

    if (min !== undefined && max !== undefined && min > max) {
      setPriceError("The minimum price cannot exceed the maximum.");
      return;
    }

    if (min !== appliedMinPrice || max !== appliedMaxPrice) {
      prepareQueryChange();
      setAppliedMinPrice(min);
      setAppliedMaxPrice(max);
    }

    setIsFilterPanelOpen(false);
  }

  function chooseCategory(category: string) {
    if (category !== activeCategory) {
      prepareQueryChange();
      setActiveCategory(category);
    }

    setIsFilterPanelOpen(false);
  }

  function changeSort(value: ProductSort) {
    if (value !== sort) {
      prepareQueryChange();
      setSort(value);
    }
  }

  function clearAllFilters() {
    const hasQueryChanges =
      Boolean(activeSearch) ||
      Boolean(activeCategory) ||
      appliedMinPrice !== undefined ||
      appliedMaxPrice !== undefined ||
      sort !== "newest";

    if (hasQueryChanges) {
      prepareQueryChange();
    }

    setSearchInput("");
    setActiveSearch("");
    setActiveCategory("");
    setMinPriceInput("");
    setMaxPriceInput("");
    setAppliedMinPrice(undefined);
    setAppliedMaxPrice(undefined);
    setPriceError("");
    setSort("newest");
    setIsFilterPanelOpen(false);
  }

  function clearPriceRange() {
    const hasAppliedPriceRange =
      appliedMinPrice !== undefined || appliedMaxPrice !== undefined;

    if (hasAppliedPriceRange) {
      prepareQueryChange();
      setAppliedMinPrice(undefined);
      setAppliedMaxPrice(undefined);
    }

    setMinPriceInput("");
    setMaxPriceInput("");
    setPriceError("");
  }

  async function loadMore() {
    setLoadMoreError("");

    // Reveal records already fetched before asking the API for another page.
    if (visibleCount < products.length) {
      setVisibleCount((current) => Math.min(current + VISIBLE_STEP, products.length));
      return;
    }

    if (!hasMoreServer || isLoadingMore) {
      return;
    }

    const nextPage = serverPage + 1;
    const controller = new AbortController();
    loadMoreControllerRef.current = controller;
    setIsLoadingMore(true);

    try {
      const result = await listPublicProducts({
        page: nextPage,
        limit: PAGE_SIZE,
        search: activeSearch || undefined,
        category: activeCategory || undefined,
        minPrice: appliedMinPrice,
        maxPrice: appliedMaxPrice,
        sort,
      }, controller.signal);

      if (controller.signal.aborted) {
        return;
      }

      setProducts((current) => {
        const existingIds = new Set(current.map((product) => product.id));
        return [
          ...current,
          ...result.products.filter((product) => !existingIds.has(product.id)),
        ];
      });
      setServerPage(result.pagination.page);
      setHasMoreServer(
        result.pagination.page < result.pagination.totalPages,
      );
      setCategories((current) =>
        Array.from(
          new Set([
            ...current,
            ...result.products.map((product) => product.category),
          ]),
        ).sort((a, b) => a.localeCompare(b)),
      );
      setVisibleCount((current) =>
        Math.min(current + VISIBLE_STEP, products.length + result.products.length),
      );
    } catch (loadError) {
      if (loadError instanceof Error && loadError.name === "AbortError") {
        return;
      }

      if (!controller.signal.aborted) {
        setLoadMoreError(
          loadError instanceof Error
            ? loadError.message
            : "More pieces could not be loaded.",
        );
      }
    } finally {
      if (loadMoreControllerRef.current === controller) {
        loadMoreControllerRef.current = null;
        setIsLoadingMore(false);
      }
    }
  }

  function retryInitialLoad() {
    prepareQueryChange();
    setRetryCount((current) => current + 1);
  }

  const activeFilterCount =
    Number(Boolean(activeCategory)) +
    Number(appliedMinPrice !== undefined || appliedMaxPrice !== undefined) +
    Number(Boolean(activeSearch));

  const visibleProducts = products.slice(0, visibleCount);
  const showingMoreAvailable =
    visibleCount < products.length || hasMoreServer;

  return (
    <div className="catalog-shell">
      <div className="catalog-mobile-toolbar">
        <button
          className={isFilterPanelOpen ? "catalog-filter-toggle is-open" : "catalog-filter-toggle"}
          type="button"
          onClick={() => setIsFilterPanelOpen((open) => !open)}
          aria-expanded={isFilterPanelOpen}
          aria-controls="catalog-filter-panel"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 6h16M7 12h10m-7 6h4" />
          </svg>
          Filters
          {activeFilterCount > 0 && (
            <span className="catalog-filter-count">{activeFilterCount}</span>
          )}
        </button>
        <label className="catalog-mobile-sort">
          <span>Sort by</span>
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

      <div className="catalog-layout">
        <aside
          id="catalog-filter-panel"
          className={isFilterPanelOpen ? "catalog-sidebar is-open" : "catalog-sidebar"}
        >
          <div className="catalog-sidebar-heading">
            <div>
              <span className="catalog-sidebar-kicker">REFINE YOUR FIND</span>
              <h2>Filters</h2>
            </div>
            {activeFilterCount > 0 && (
              <button type="button" className="catalog-clear-link" onClick={clearAllFilters}>
                Clear all
              </button>
            )}
          </div>

          <div className="catalog-filter-group">
            <h3>Category</h3>
            <div className="catalog-category-list">
              <button
                className={activeCategory === "" ? "catalog-category is-active" : "catalog-category"}
                type="button"
                onClick={() => chooseCategory("")}
                aria-pressed={activeCategory === ""}
              >
                <span>All pieces</span>
                <span aria-hidden="true">↗</span>
              </button>
              {categories.map((category) => (
                <button
                  className={activeCategory === category ? "catalog-category is-active" : "catalog-category"}
                  key={category}
                  type="button"
                  onClick={() => chooseCategory(category)}
                  aria-pressed={activeCategory === category}
                >
                  <span>{formatCategory(category)}</span>
                  <span aria-hidden="true">{activeCategory === category ? "✓" : "＋"}</span>
                </button>
              ))}
              {categories.length === 0 && !isLoading && (
                <p className="catalog-filter-hint">
                  Categories will appear as products are added to the store.
                </p>
              )}
            </div>
          </div>

          <div className="catalog-filter-group catalog-price-group">
            <h3>Price range</h3>
            <p className="catalog-filter-description">
              Find something within your budget.
            </p>
            <form onSubmit={applyPriceRange}>
              <div className="catalog-price-inputs">
                <label>
                  <span>MIN (৳)</span>
                  <input
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="0.01"
                    placeholder="0"
                    value={minPriceInput}
                    onChange={(event) => setMinPriceInput(event.target.value)}
                  />
                </label>
                <span className="catalog-price-separator" aria-hidden="true">—</span>
                <label>
                  <span>MAX (৳)</span>
                  <input
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="0.01"
                    placeholder="Any"
                    value={maxPriceInput}
                    onChange={(event) => setMaxPriceInput(event.target.value)}
                  />
                </label>
              </div>
              {priceError && <p className="catalog-price-error" role="alert">{priceError}</p>}
              <button className="catalog-apply-price" type="submit">
                Apply price
                <span aria-hidden="true">↗</span>
              </button>
            </form>
          </div>

          <div className="catalog-sidebar-note">
            <span className="catalog-note-mark" aria-hidden="true">✳</span>
            <p>Every piece has its own point of view. Take your time finding yours.</p>
          </div>
        </aside>

        <section className="catalog-results" aria-labelledby="catalog-results-title">
          <div className="catalog-results-header">
            <div>
              <p className="eyebrow">
                <span className="eyebrow-rule" />
                THE FULL KAARU EDIT
              </p>
              <h2 id="catalog-results-title">All <em>pieces.</em></h2>
              <p className="catalog-results-subtitle">
                Thoughtful finds, made by hand and chosen to be kept.
              </p>
            </div>
            <div className="catalog-results-count">
              <strong>{isLoading ? "—" : formatCount(total)}</strong>
              <span>{total === 1 ? "PIECE" : "PIECES"} IN THE COLLECTION</span>
            </div>
          </div>

          <div className="catalog-results-toolbar">
            <form className="catalog-search" onSubmit={submitSearch} role="search">
              <label className="visually-hidden" htmlFor="catalog-search-input">
                Search products by name
              </label>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="10.8" cy="10.8" r="6.7" />
                <path d="m16 16 5 5" />
              </svg>
              <input
                id="catalog-search-input"
                type="search"
                placeholder="Search for a piece..."
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                maxLength={100}
              />
              <button type="submit">Search</button>
            </form>

            <label className="catalog-sort">
              <span>SORT BY</span>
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

          {(activeSearch || activeCategory || appliedMinPrice !== undefined || appliedMaxPrice !== undefined) && (
            <div className="catalog-active-filters" aria-label="Active filters">
              {activeSearch && (
                <button type="button" onClick={clearSearchFilter}>
                  “{activeSearch}” <span aria-hidden="true">×</span>
                </button>
              )}
              {activeCategory && (
                <button type="button" onClick={clearCategoryFilter}>
                  {formatCategory(activeCategory)} <span aria-hidden="true">×</span>
                </button>
              )}
              {(appliedMinPrice !== undefined || appliedMaxPrice !== undefined) && (
                <button type="button" onClick={clearPriceRange}>
                  ৳ {appliedMinPrice ?? "0"} – {appliedMaxPrice ?? "Any"} <span aria-hidden="true">×</span>
                </button>
              )}
              <button className="catalog-active-clear" type="button" onClick={clearAllFilters}>
                Clear filters
              </button>
            </div>
          )}

          <div className="catalog-grid-status" aria-live="polite">
            {isLoading
              ? "Curating the collection…"
              : error
                ? "The collection is temporarily unavailable."
                : total === 0
                  ? "No pieces match these filters."
                  : `Showing ${formatCount(Math.min(visibleProducts.length, total))} of ${formatCount(total)} pieces`}
          </div>

          {isLoading ? (
            <div className="catalog-product-grid" aria-busy="true" aria-label="Loading products">
              {Array.from({ length: 8 }, (_, index) => (
                <ProductSkeleton key={index} />
              ))}
            </div>
          ) : error ? (
            <div className="catalog-empty-state" role="alert">
              <span className="catalog-empty-mark" aria-hidden="true">↻</span>
              <h3>We’ll be right back.</h3>
              <p>{error}</p>
              <button type="button" className="catalog-empty-action" onClick={retryInitialLoad}>
                Try again <span aria-hidden="true">↗</span>
              </button>
            </div>
          ) : products.length > 0 ? (
            <>
              <div className="catalog-product-grid">
                {visibleProducts.map((product, index) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    index={index}
                  />
                ))}
              </div>

              {loadMoreError && (
                <div className="catalog-load-error" role="alert">
                  <span>{loadMoreError}</span>
                  <button type="button" onClick={() => void loadMore()}>
                    Try again
                  </button>
                </div>
              )}

              {showingMoreAvailable && (
                <div className="catalog-load-more">
                  <button
                    className="catalog-load-more-button"
                    type="button"
                    onClick={() => void loadMore()}
                    disabled={isLoadingMore}
                  >
                    {isLoadingMore ? "Bringing in more pieces…" : "Load more pieces"}
                    <span aria-hidden="true">{isLoadingMore ? "…" : "↓"}</span>
                  </button>
                  <p>
                    {isLoadingMore
                      ? "Just a moment while we gather the next pieces."
                      : "A few more good finds might be waiting."}
                  </p>
                </div>
              )}
            </>
          ) : (
            <div className="catalog-empty-state">
              <span className="catalog-empty-mark" aria-hidden="true">✳</span>
              <h3>Nothing quite like that yet.</h3>
              <p>
                Try another search or loosen the filters. The right piece may be just around the corner.
              </p>
              <button type="button" className="catalog-empty-action" onClick={clearAllFilters}>
                Clear all filters <span aria-hidden="true">↗</span>
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
