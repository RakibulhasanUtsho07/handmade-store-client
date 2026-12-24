import type { Metadata } from "next";
import { Suspense } from "react";
import AuthScreen from "../../components/auth/auth-screen";

export const metadata: Metadata = {
  title: "Sign in | Kaaru",
  description: "Sign in to your Kaaru account and return to the pieces made with care.",
};

function safeReturnPath(value?: string): string {
  if (value === "/cart" || value === "/orders") return value;
  if (!value) return "/";

  try {
    const target = new URL(value, "https://kaaru.invalid");
    if (target.origin !== "https://kaaru.invalid") return "/";
    if (target.pathname === "/checkout") {
      const orderId = target.searchParams.get("orderId");
      return orderId && /^[0-9a-fA-F]{24}$/.test(orderId) ? "/checkout?orderId=" + orderId : "/checkout";
    }
  } catch {
    return "/";
  }
  return "/";
}

function AuthFallback() {
  return (
    <main className="auth-page">
      <div className="auth-frame">
        <section className="auth-content">
          <div className="auth-content-inner">
            <p className="eyebrow">KAARU / YOUR PLACE IS HERE</p>
            <div className="auth-title-block">
              <h1>Welcome<br /><em>back.</em></h1>
              <p>Preparing your place at Kaaru…</p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

async function LoginPageContent({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  return <AuthScreen mode="login" redirectTo={safeReturnPath(params.next)} />;
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  return (
    <Suspense fallback={<AuthFallback />}>
      <LoginPageContent searchParams={searchParams} />
    </Suspense>
  );
}
