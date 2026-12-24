import type { Metadata } from "next";
import SellerWorkspace from "@/components/seller/seller-workspace";

export const metadata: Metadata = { title: "Order Management" };

export default function SellerOrdersPage() {
  return <SellerWorkspace section="orders" />;
}
