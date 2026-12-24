import type { Metadata } from "next";
import { Suspense } from "react";
import AuthScreen from "../../components/auth/auth-screen";

export const metadata: Metadata = {
  title: "Create an account | Kaaru",
  description: "Join Kaaru, a marketplace for thoughtful handmade pieces and independent makers.",
};

function safeReturnPath(value?: string): string {
  return value === "/cart" || value === "/checkout" ? value : "/";
}

function AuthFallback() {
  return (
    <main className="auth-page auth-page--register">
      <div className="auth-frame">
        <section className="auth-content">
          <div className="auth-content-inner">
            <p className="eyebrow">KAARU / AN OPEN INVITATION</p>
            <div className="auth-title-block">
              <h1>Make yourself<br /><em>at home.</em></h1>
              <p>Preparing your place at Kaaru…</p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

async function RegisterPageContent({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  return <AuthScreen mode="register" redirectTo={safeReturnPath(params.next)} />;
}

export default function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  return (
    <Suspense fallback={<AuthFallback />}>
      <RegisterPageContent searchParams={searchParams} />
    </Suspense>
  );
}
