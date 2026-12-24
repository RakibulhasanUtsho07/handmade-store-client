import Image from "next/image";
import Link from "next/link";

import type { StoreProduct } from "../../lib/products-api";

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

export default function ProductCard({
  product,
  index,
}: {
  product: StoreProduct;
  index: number;
}) {
  const hasReviews = product.ratingCount > 0;

  return (
    <article className="collection-card">
      <div className="collection-card-image">
        <Link
          className="collection-card-image-link"
          href={`/products/${product.id}`}
          aria-label={`View ${product.name}`}
        >
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            unoptimized
            sizes="(max-width: 640px) 100vw, (max-width: 1000px) 50vw, 25vw"
          />
        </Link>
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

        <h3>
          <Link href={`/products/${product.id}`}>{product.name}</Link>
        </h3>
        <p className="product-price">{priceFormatter.format(product.price)}</p>
      </div>
    </article>
  );
}
