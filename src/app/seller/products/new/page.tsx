import type { Metadata } from "next";
import SellerWorkspace from "@/components/seller/seller-workspace";

export const metadata: Metadata = { title: "Add a Product" };

export default function SellerNewProductPage() {
  return <SellerWorkspace section="product-new" />;
}
