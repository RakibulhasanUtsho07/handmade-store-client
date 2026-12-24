import type { Metadata } from "next";

import ProductDetail from "../../../components/storefront/product-detail";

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

export default async function ProductPage({
  params,
}: ProductPageProps) {
  const { productId } = await params;

  return <ProductDetail productId={productId} />;
}
