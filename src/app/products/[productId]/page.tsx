import type { Metadata } from "next";
import { Suspense } from "react";
import ProductDetail from "../../../components/storefront/product-detail";

export const metadata: Metadata = {
  title: "Product details",
  description:
    "Take a closer look at a handmade piece from Kaaru and read notes from customers.",
};

interface ProductPageProps {
  params: Promise<{ productId: string }>;
}

async function ProductPageContent({ params }: ProductPageProps) {
  const { productId } = await params;
  return <ProductDetail productId={productId} />;
}

function ProductPageFallback() {
  return (
    <main className="storefront product-detail-page">
      <div className="product-detail-loading" aria-busy="true" aria-live="polite">
        <div className="product-detail-loading-image" />
        <div className="product-detail-loading-copy"><div /><div /><div /><div /><div /></div>
      </div>
    </main>
  );
}

export default function ProductPage({ params }: ProductPageProps) {
  return (
    <Suspense fallback={<ProductPageFallback />}>
      <ProductPageContent params={params} />
    </Suspense>
  );
}
