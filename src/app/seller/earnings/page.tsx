import type { Metadata } from "next";
import SellerWorkspace from "@/components/seller/seller-workspace";

export const metadata: Metadata = { title: "Earnings & Ledger" };

export default function SellerEarningsPage() {
  return <SellerWorkspace section="earnings" />;
}
