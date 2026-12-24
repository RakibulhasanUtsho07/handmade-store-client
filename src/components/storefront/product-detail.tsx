"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  listPublicProducts,
  type StoreProduct,
} from "../../lib/products-api";
import {
  addProductToCart,
  getProductReviews,
  getPublicProduct,
  StorefrontApiError,
  type ProductReview,
} from "../../lib/product-detail-api";

const priceFormatter = new Intl.NumberFormat("en-BD", {
  maximumFractionDigits: 2,
});

function formatPrice(price: number): string {
  return `৳ ${priceFormatter.format(price)}`;
}

function formatCategory(category: string): string {
  return category
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatReviewDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return new Intl.DateTimeFormat("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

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

function StarRating({
  value,
  count,
}: {
  value: number;
  count?: number;
}) {
  const rounded = Math.round(value);

  return (
    <span
      className="detail-stars"
      aria-label={count === undefined
        ? `${value} out of 5`
        : `${value} out of 5 from ${count} reviews`}
    >
      <span aria-hidden="true">
        {Array.from({ length: 5 }, (_, index) => (
          <span
            className={index < rounded ? "is-filled" : ""}
            key={index}
          >
            ★
          </span>
        ))}
      </span>
      {count !== undefined && (
        <span className="detail-rating-count">
          {count > 0 ? `(${count})` : "No reviews yet"}
        </span>
      )}
    </span>
  );
}

function ProductPageSkeleton() {
  return (
    <main className="storefront product-detail-page">
      <div className="storefront-announcement">
        <span>KAARU / A HOME FOR HANDMADE</span>
        <p>Good things, made by people.</p>
        <span className="announcement-side">MADE TO BE LIVED WITH</span>
      </div>
      <header className="storefront-header">
        <BrandMark />
        <div className="product-detail-skeleton-nav" />
        <div className="product-detail-skeleton-action" />
      </header>
      <div className="product-detail-loading">
        <div className="product-detail-loading-image" />
        <div className="product-detail-loading-copy">
          <div /><div /><div /><div /><div />
        </div>
      </div>
    </main>
  );
}

function ReviewCard({ review }: { review: ProductReview }) {
  const initials = review.customer.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();

  return (
    <article className="product-review-card">
      <div className="review-card-heading">
        <div className="review-customer">
          <span className="review-avatar" aria-hidden="true">
            {initials || "K"}
          </span>
          <div>
            <h3>{review.customer.name}</h3>
            {review.verifiedPurchase && (
              <span className="review-verified">
                <span aria-hidden="true">✓</span> Verified purchase
              </span>
            )}
          </div>
        </div>
        <time dateTime={review.createdAt}>
          {formatReviewDate(review.createdAt)}
        </time>
      </div>
      <StarRating value={review.rating} />
      <p className="review-comment">{review.comment}</p>
    </article>
  );
}

function ProductDetailContent({ productId }: { productId: string }) {
  const [product, setProduct] = useState<StoreProduct | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<StoreProduct[]>([]);
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [reviewTotal, setReviewTotal] = useState(0);
  const [reviewPage, setReviewPage] = useState(1);
  const [hasMoreReviews, setHasMoreReviews] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [isLoadingReviews, setIsLoadingReviews] = useState(false);
  const [isLoadingInitialReviews, setIsLoadingInitialReviews] = useState(true);
  const currentProductIdRef = useRef(productId);
  const [quantity, setQuantity] = useState(1);
  const [isAddingToBag, setIsAddingToBag] = useState(false);
  const [bagMessage, setBagMessage] = useState("");
  const [bagError, setBagError] = useState("");
  const [requiresCustomerLogin, setRequiresCustomerLogin] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    getPublicProduct(productId, controller.signal)
      .then((result) => {
        if (controller.signal.aborted) {
          return;
        }

        setProduct(result);
        setQuantity(1);

        void getProductReviews(productId, {
          page: 1,
          limit: 3,
          signal: controller.signal,
        })
          .then((reviewResult) => {
            if (controller.signal.aborted) {
              return;
            }

            setReviews(reviewResult.reviews);
            setReviewTotal(reviewResult.pagination.total);
            setHasMoreReviews(
              reviewResult.pagination.page < reviewResult.pagination.totalPages,
            );
            setIsLoadingInitialReviews(false);
          })
          .catch((error: unknown) => {
            if (error instanceof Error && error.name === "AbortError") {
              return;
            }

            setReviewError(
              error instanceof Error
                ? error.message
                : "Reviews are unavailable right now.",
            );
            setIsLoadingInitialReviews(false);
          });

        void listPublicProducts(
          {
            page: 1,
            limit: 4,
            category: result.category,
            sort: "newest",
          },
          controller.signal,
        )
          .then((relatedResult) => {
            if (controller.signal.aborted) {
              return;
            }

            setRelatedProducts(
              relatedResult.products
                .filter((item) => item.id !== result.id)
                .slice(0, 4),
            );
          })
          .catch(() => {
            // Related pieces are optional. The main product remains usable.
          });
      })
      .catch((error: unknown) => {
        if (error instanceof Error && error.name === "AbortError") {
          return;
        }

        setPageError(
          error instanceof Error
            ? error.message
            : "This piece could not be loaded. Please try again.",
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, [productId]);

  async function handleAddToBag() {
    if (!product || product.stock < 1 || isAddingToBag) {
      return;
    }

    setIsAddingToBag(true);
    setBagMessage("");
    setBagError("");
    setRequiresCustomerLogin(false);

    try {
      const message = await addProductToCart(product.id, quantity);
      setBagMessage(message);
    } catch (error) {
      if (error instanceof StorefrontApiError && (error.status === 401 || error.status === 403)) {
        setRequiresCustomerLogin(true);
        setBagError(
          error.status === 401
            ? "Sign in with a customer account to add this piece to your bag."
            : error.message,
        );
      } else {
        setBagError(
          error instanceof Error
            ? error.message
            : "This piece could not be added. Please try again.",
        );
      }
    } finally {
      setIsAddingToBag(false);
    }
  }

  async function loadMoreReviews() {
    if (!product || isLoadingReviews || !hasMoreReviews) {
      return;
    }

    setIsLoadingReviews(true);
    setReviewError("");

    try {
      const nextPage = reviewPage + 1;
      const requestedProductId = product.id;
      const result = await getProductReviews(requestedProductId, {
        page: nextPage,
        limit: 3,
      });

      if (currentProductIdRef.current !== requestedProductId) {
        return;
      }

      setReviews((current) => [...current, ...result.reviews]);
      setReviewPage(result.pagination.page);
      setReviewTotal(result.pagination.total);
      setHasMoreReviews(
        result.pagination.page < result.pagination.totalPages,
      );
    } catch (error) {
      if (currentProductIdRef.current === product.id) {
        setReviewError(
          error instanceof Error
            ? error.message
            : "More reviews could not be loaded.",
        );
      }
    } finally {
      if (currentProductIdRef.current === product.id) {
        setIsLoadingReviews(false);
      }
    }
  }

  if (isLoading) {
    return <ProductPageSkeleton />;
  }

  if (!product) {
    return (
      <main className="storefront product-detail-page">
        <div className="storefront-announcement">
          <span>KAARU / A HOME FOR HANDMADE</span>
          <p>Good things, made by people.</p>
          <span className="announcement-side">MADE TO BE LIVED WITH</span>
        </div>
        <header className="storefront-header">
          <BrandMark />
          <nav className="storefront-nav" aria-label="Main navigation">
            <Link href="/products">Shop all</Link>
            <Link href="/">Our home</Link>
          </nav>
          <div className="header-account-links">
            <Link className="header-signin" href="/cart">Your bag</Link>
            <Link className="header-signin" href="/orders">My orders</Link>
            <Link className="header-signin" href="/login">Sign in</Link>
            <Link className="header-join" href="/register">
              Create an account <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </header>
        <div className="product-detail-not-found">
          <span className="product-detail-error-mark" aria-hidden="true">✳</span>
          <p className="eyebrow">A LITTLE DETOUR</p>
          <h1>We couldn&apos;t find<br /><em>that piece.</em></h1>
          <p>{pageError || "It may have been moved or is no longer available."}</p>
          <Link href="/products" className="button-dark">
            Browse all pieces <span aria-hidden="true">↗</span>
          </Link>
        </div>
        <footer className="storefront-footer product-detail-footer">
          <div className="footer-bottom">
            <span>© 2026 KAARU</span>
            <span>MADE WITH CARE, NOT IN A HURRY.</span>
            <Link href="/">BACK TO HOME ↑</Link>
          </div>
        </footer>
      </main>
    );
  }

  const isAvailable = product.stock > 0;
  const quantityLimit = Math.min(product.stock, 1000);
  const hasExpandedDescription = product.description.length > 220;
  const descriptionPreview = hasExpandedDescription
    ? `${product.description.slice(0, 205).trimEnd()}…`
    : product.description;

  return (
    <main className="storefront product-detail-page" id="top">
      <div className="storefront-announcement">
        <span>KAARU / A HOME FOR HANDMADE</span>
        <p>Good things, made by people.</p>
        <span className="announcement-side">MADE TO BE LIVED WITH</span>
      </div>

      <header className="storefront-header">
        <BrandMark />
        <nav className="storefront-nav" aria-label="Main navigation">
          <Link href="/products">Shop all</Link>
          <Link href="/#our-approach">Why handmade</Link>
          <Link href="/#our-note">Our note</Link>
        </nav>
        <div className="header-account-links">
          <Link className="header-signin" href="/cart">Your bag</Link>
          <Link className="header-signin" href="/login">Sign in</Link>
          <Link className="header-join" href="/register">
            Create an account <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </header>

      <div className="product-detail-breadcrumb">
        <Link href="/">Home</Link>
        <span aria-hidden="true">/</span>
        <Link href="/products">Shop all</Link>
        <span aria-hidden="true">/</span>
        <span>{product.name}</span>
      </div>

      <section className="product-detail-main" aria-labelledby="product-title">
        <div className="product-detail-gallery">
          <div className="product-detail-image">
            <Image
              src={product.imageUrl}
              alt={product.name}
              fill
              priority
              unoptimized
              sizes="(max-width: 760px) 100vw, 54vw"
            />
            <span className="product-detail-image-index">KAARU / THE MAKER&apos;S EDIT</span>
            <span className="product-detail-image-caption">ONE PIECE. ITS OWN STORY.</span>
          </div>
          <p className="product-image-credit">
            <span aria-hidden="true">✳</span>
            The photograph is supplied by the maker.
          </p>
        </div>

        <div className="product-detail-copy">
          <p className="eyebrow">
            <span className="eyebrow-rule" />
            {formatCategory(product.category)}
          </p>

          <h1 id="product-title">{product.name}</h1>

          <div className="product-detail-rating">
            {product.ratingCount > 0 ? (
              <>
                <StarRating
                  value={product.ratingAverage}
                  count={product.ratingCount}
                />
                <a href="#product-reviews">Read customer notes <span aria-hidden="true">↓</span></a>
              </>
            ) : (
              <span className="product-no-reviews">No customer reviews yet</span>
            )}
          </div>

          <p className="product-detail-price">{formatPrice(product.price)}</p>

          <p className="product-detail-description">
            {descriptionPreview}
          </p>

          <div className={isAvailable ? "product-availability is-available" : "product-availability is-unavailable"}>
            <span className="availability-indicator" aria-hidden="true" />
            {isAvailable
              ? `In stock · ${product.stock} available`
              : "Currently out of stock"}
          </div>

          {isAvailable && (
            <div className="product-purchase-row">
              <div className="product-quantity" aria-label="Choose quantity">
                <button
                  type="button"
                  onClick={() => setQuantity((current) => Math.max(1, current - 1))}
                  disabled={quantity <= 1}
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <output aria-live="polite">{quantity}</output>
                <button
                  type="button"
                  onClick={() => setQuantity((current) => Math.min(quantityLimit, current + 1))}
                  disabled={quantity >= quantityLimit}
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              <button
                className="product-add-to-bag"
                type="button"
                onClick={handleAddToBag}
                disabled={isAddingToBag}
              >
                {isAddingToBag ? "Adding to your bag…" : "Add to bag"}
                <span aria-hidden="true">{isAddingToBag ? "…" : "↗"}</span>
              </button>
            </div>
          )}

          {bagMessage && (
            <div className="product-bag-feedback is-success" role="status">
              <span aria-hidden="true">✓</span>
              <p>{bagMessage}</p>
              <Link href="/cart">View your bag <span aria-hidden="true">↗</span></Link>
            </div>
          )}

          {bagError && (
            <div className="product-bag-feedback is-error" role="alert">
              <span aria-hidden="true">!</span>
              <div>
                <p>{bagError}</p>
                {requiresCustomerLogin && (
                  <Link href="/login">Sign in to continue <span aria-hidden="true">↗</span></Link>
                )}
              </div>
            </div>
          )}

          <div className="product-detail-facts">
            <div>
              <span>THE CATEGORY</span>
              <strong>{formatCategory(product.category)}</strong>
            </div>
            <div>
              <span>AVAILABILITY</span>
              <strong>{isAvailable ? "Ready to order" : "Out of stock"}</strong>
            </div>
            <div>
              <span>THE PRICE</span>
              <strong>{formatPrice(product.price)}</strong>
            </div>
          </div>

          <p className="product-detail-note">
            <span aria-hidden="true">✳</span>
            The little details are what make a handmade piece feel personal.
          </p>
        </div>
      </section>

      {hasExpandedDescription && (
      <section className="product-story-section" aria-labelledby="product-story-title">
        <div className="product-story-heading">
          <p className="eyebrow">
            <span className="eyebrow-rule" />
            A CLOSER LOOK
          </p>
          <h2 id="product-story-title">
            A little more about<br />
            <em>this piece.</em>
          </h2>
        </div>
        <div className="product-story-copy">
          <span className="product-story-index">THE MAKER&apos;S DESCRIPTION</span>
          <p>{product.description}</p>
        </div>
      </section>
      )}

      <section
        className="product-reviews-section"
        id="product-reviews"
        aria-labelledby="product-reviews-title"
      >
        <div className="product-reviews-heading">
          <div>
            <p className="eyebrow">
              <span className="eyebrow-rule" />
              NOTES FROM CUSTOMERS
            </p>
            <h2 id="product-reviews-title">
              The word <em>on it.</em>
            </h2>
          </div>

          <div className="product-reviews-summary">
            {product.ratingCount > 0 ? (
              <>
                <strong>{product.ratingAverage.toFixed(1)}</strong>
                <div>
                  <StarRating value={product.ratingAverage} />
                  <span>{product.ratingCount} verified {product.ratingCount === 1 ? "review" : "reviews"}</span>
                </div>
              </>
            ) : (
              <span>Waiting for the first customer note.</span>
            )}
          </div>
        </div>

        {isLoadingInitialReviews ? (
          <div className="product-reviews-loading" aria-live="polite">
            <span className="product-reviews-loading-mark" aria-hidden="true">✳</span>
            <p>Gathering customer notes…</p>
          </div>
        ) : reviewError && reviews.length === 0 ? (
          <div className="product-reviews-empty" role="status">
            <p>{reviewError}</p>
          </div>
        ) : reviews.length > 0 ? (
          <>
            <div className="product-reviews-list">
              {reviews.map((review) => (
                <ReviewCard key={review.id} review={review} />
              ))}
            </div>
            {reviewError && (
              <p className="product-reviews-error" role="alert">{reviewError}</p>
            )}
            {hasMoreReviews && (
              <div className="product-reviews-more">
                <button
                  type="button"
                  onClick={() => void loadMoreReviews()}
                  disabled={isLoadingReviews}
                >
                  {isLoadingReviews ? "Loading customer notes…" : "Read more customer notes"}
                  <span aria-hidden="true">↓</span>
                </button>
                <span>{reviews.length} of {reviewTotal}</span>
              </div>
            )}
          </>
        ) : (
          <div className="product-reviews-empty">
            <span className="product-empty-star" aria-hidden="true">✳</span>
            <p>No one has left a note for this piece yet.</p>
            <span>Customer reviews appear here after a completed and paid order.</span>
          </div>
        )}
      </section>

      {relatedProducts.length > 0 && (
        <section className="product-related-section" aria-labelledby="related-products-title">
          <div className="product-related-heading">
            <div>
              <p className="eyebrow">
                <span className="eyebrow-rule" />
                MORE TO DISCOVER
              </p>
              <h2 id="related-products-title">
                From the same <em>corner.</em>
              </h2>
            </div>
            <Link href="/products">
              Explore all pieces <span aria-hidden="true">↗</span>
            </Link>
          </div>

          <div className="product-related-grid">
            {relatedProducts.map((item, index) => (
              <Link
                className="product-related-card"
                href={`/products/${item.id}`}
                key={item.id}
              >
                <div className="product-related-image">
                  <Image
                    src={item.imageUrl}
                    alt={item.name}
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 50vw, 25vw"
                  />
                  <span>{String(index + 1).padStart(2, "0")}</span>
                </div>
                <div className="product-related-meta">
                  <span>{formatCategory(item.category)}</span>
                  <span>{formatPrice(item.price)}</span>
                </div>
                <h3>{item.name}</h3>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="product-detail-bottom-cta">
        <span aria-hidden="true">✳</span>
        <p>Good things are worth<br /><em>looking for.</em></p>
        <Link href="/products">Back to all pieces <span aria-hidden="true">↗</span></Link>
      </section>

      <footer className="storefront-footer product-detail-footer">
        <div className="footer-main">
          <div className="footer-brand-column">
            <BrandMark />
            <p>Good things, made by hand.<br />For the everyday.</p>
          </div>

          <div className="footer-link-column">
            <span className="footer-label">HAVE A LOOK</span>
            <Link href="/products">Shop pieces</Link>
            <Link href="/#our-approach">Why handmade</Link>
            <Link href="/#our-note">Our note</Link>
          </div>

          <div className="footer-link-column">
            <span className="footer-label">YOUR KAARU ACCOUNT</span>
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


export default function ProductDetail({ productId }: { productId: string }) {
  return <ProductDetailContent key={productId} productId={productId} />;
}
