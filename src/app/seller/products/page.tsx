import type { Metadata } from "next";
import SellerWorkspace from "@/components/seller/seller-workspace";

export const metadata: Metadata = { title: "Your Products" };

export default function SellerProductsPage() {
  return <SellerWorkspace section="products" />;
}
