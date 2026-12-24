import type { Metadata } from "next";
import SellerWorkspace from "@/components/seller/seller-workspace";

export const metadata: Metadata = { title: "Store Settings" };

export default function SellerStorePage() {
  return <SellerWorkspace section="store" />;
}
