import type { Metadata } from "next";
import SellerWorkspace from "@/components/seller/seller-workspace";

export const metadata: Metadata = { title: "Payout Management" };

export default function SellerPayoutsPage() {
  return <SellerWorkspace section="payouts" />;
}
