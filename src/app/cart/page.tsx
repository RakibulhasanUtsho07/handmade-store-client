import type { Metadata } from "next";

import CustomerCartPage from "@/components/storefront/customer-cart-page";

export const metadata: Metadata = {
  title: "Your Bag",
  description: "Review the handmade pieces in your Kaaru bag before checkout.",
};

export default function CartPage() {
  return <CustomerCartPage />;
}
