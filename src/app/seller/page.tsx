import type { Metadata } from "next";
import SellerWorkspace from "@/components/seller/seller-workspace";

export const metadata: Metadata = { title: "Seller Studio" };

export default function SellerDashboardPage() {
  return <SellerWorkspace section="overview" />;
}
