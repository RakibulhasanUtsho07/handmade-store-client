import type { Metadata } from "next";
import { Suspense } from "react";

import ProductDetail from "../../../components/storefront/product-detail";
import { ShoppingPageFallback } from "@/components/storefront/customer-shopping-chrome";

export const metadata: Metadata = {
  title: "Product details",
  description:
    "Take a closer look at a handmade piece from Kaaru and read notes from customers.",
};

interface ProductPageProps {
  params: Promise<{
    productId: string;
  }>;
}

async function ProductPageContent({ params }: ProductPageProps) {
  const { productId } = await params;
  return <ProductDetail productId={productId} />;
}

export default function ProductPage({ params }: ProductPageProps) {
  return (
    <Suspense
      fallback={
        <ShoppingPageFallback
          note="A CLOSER LOOK AT THE MAKER’S WORK."
          message="Opening this piece…"
        />
      }
    >
      <ProductPageContent params={params} />
    </Suspense>
  );
}
