import type { Metadata } from "next";
import SellerWorkspace from "@/components/seller/seller-workspace";

export const metadata: Metadata = { title: "Shipment Management" };

export default function SellerShipmentsPage() {
  return <SellerWorkspace section="shipments" />;
}
