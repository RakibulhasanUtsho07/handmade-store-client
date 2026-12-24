import type { Metadata } from "next";
import SellerWorkspace from "@/components/seller/seller-workspace";

export const metadata: Metadata = { title: "Inventory" };

export default function SellerInventoryPage() {
  return <SellerWorkspace section="inventory" />;
}
