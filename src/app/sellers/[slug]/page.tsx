import type { Metadata } from "next";
import { Suspense } from "react";

import PublicSellerStorefrontPage from "@/components/storefront/public-seller-storefront-page";
import { ShoppingPageFallback } from "@/components/storefront/customer-shopping-chrome";

export const metadata: Metadata = {
  title: "A Maker’s Shop",
  description: "Meet an independent Kaaru maker and explore pieces from their studio.",
};

type SellerStorefrontPageProps = {
  params: Promise<{ slug: string }>;
};

async function SellerStorefrontPageContent({
  params,
}: SellerStorefrontPageProps) {
  const { slug } = await params;
  return <PublicSellerStorefrontPage key={slug} slug={slug} />;
}

export default function SellerStorefrontPage({
  params,
}: SellerStorefrontPageProps) {
  return (
    <Suspense
      fallback={
        <ShoppingPageFallback
          note="MEET THE MAKER BEHIND THE PIECE."
          message="Opening the maker’s studio…"
        />
      }
    >
      <SellerStorefrontPageContent params={params} />
    </Suspense>
  );
}
