import type { Metadata } from "next";
import CustomerOrdersPage from "@/components/storefront/customer-orders-page";

export const metadata: Metadata = {
  title: "My Orders",
  description:
    "Follow your Kaaru orders, payment status, and delivery updates in one place.",
};

export default function OrdersPage() {
  return <CustomerOrdersPage />;
}
