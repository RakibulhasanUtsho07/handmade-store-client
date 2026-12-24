import type { Metadata } from "next";

import PublicSellerStorefrontPage from "@/components/storefront/public-seller-storefront-page";

export const metadata: Metadata = {
  title: "A Maker’s Shop",
  description: "Meet an independent Kaaru maker and explore pieces from their studio.",
};

export default async function SellerStorefrontPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <PublicSellerStorefrontPage key={slug} slug={slug} />;
}
