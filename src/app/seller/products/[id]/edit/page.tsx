import type { Metadata } from "next";
import { Suspense } from "react";

import SellerWorkspace from "@/components/seller/seller-workspace";

export const metadata: Metadata = { title: "Edit Product" };

type SellerEditProductPageProps = {
  params: Promise<{ id: string }>;
};

async function SellerEditProductContent({
  params,
}: SellerEditProductPageProps) {
  const { id } = await params;
  return <SellerWorkspace section="product-edit" productId={id} />;
}

function SellerEditProductFallback() {
  return (
    <main className="seller-shell" aria-busy="true">
      <aside className="seller-sidebar" aria-hidden="true">
        <div className="seller-brand">
          <span className="seller-brand-symbol"><i /></span>
          <span className="seller-brand-word">kaaru</span>
          <span className="seller-brand-caption">SELLER STUDIO</span>
        </div>
        <div className="seller-sidebar-rule" />
        <div className="seller-nav">
          <span className="seller-nav-label">YOUR WORKSPACE</span>
          <span className="seller-nav-link is-active">Products</span>
          <span className="seller-nav-link">Orders</span>
          <span className="seller-nav-link">Store</span>
        </div>
      </aside>
      <section className="seller-main">
        <header className="seller-topbar">
          <div>
            <span className="seller-topbar-overline">YOUR STUDIO / PRODUCTS</span>
            <span className="seller-topbar-breadcrumb">Preparing product details</span>
          </div>
          <span className="seller-topbar-user">
            <span className="seller-avatar">K</span>
          </span>
        </header>
        <div className="seller-content">
          <span className="seller-kicker">PRODUCTS / EDIT</span>
          <div className="seller-panel">
            <div className="seller-empty">
              <span className="seller-empty-mark">✳</span>
              <h3>Opening this piece.</h3>
              <p>Gathering the product details from your studio.</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default function SellerEditProductPage({
  params,
}: SellerEditProductPageProps) {
  return (
    <Suspense fallback={<SellerEditProductFallback />}>
      <SellerEditProductContent params={params} />
    </Suspense>
  );
}
