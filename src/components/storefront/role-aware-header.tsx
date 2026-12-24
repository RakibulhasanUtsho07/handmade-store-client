"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AuthApiError, getCurrentUser, logoutCurrentUser, type AuthUser } from "@/lib/auth-api";
import styles from "./customer-shopping.module.css";

type HeaderVariant = "storefront" | "shopping";
type AuthStatus = "checking" | "guest" | "signed-in" | "unavailable";
type HeaderProps = { variant?: HeaderVariant; active?: "shop" };

function StorefrontBrand() {
  return <Link className="brand-mark" href="/" aria-label="Kaaru home"><span className="brand-symbol" aria-hidden="true"><span /></span><span className="brand-word">kaaru</span></Link>;
}
function ShoppingHeaderBrand() {
  return <Link className={styles.brand} href="/" aria-label="Kaaru home"><span className={styles.brandMark} aria-hidden="true"><span /></span><span>kaaru</span></Link>;
}

export default function RoleAwareHeader({ variant = "storefront", active }: HeaderProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authStatus, setAuthStatus] = useState<AuthStatus>("checking");
  const [authError, setAuthError] = useState("");
  const [signingOut, setSigningOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const isShopping = variant === "shopping";

  useEffect(() => {
    let current = true;
    getCurrentUser().then((currentUser) => {
      if (!current) return;
      setUser(currentUser);
      setAuthStatus("signed-in");
    }).catch((error: unknown) => {
      if (!current) return;
      if (error instanceof AuthApiError && (error.status === 401 || error.status === 403)) {
        setUser(null);
        setAuthStatus("guest");
        return;
      }
      setAuthError(error instanceof Error ? error.message : "We could not verify your account. Please refresh and try again.");
      setAuthStatus("unavailable");
    });
    return () => { current = false; };
  }, []);

  async function handleSignOut() {
    if (signingOut) return;
    setSigningOut(true);
    setLogoutError("");
    try {
      await logoutCurrentUser();
      window.location.assign("/");
    } catch (error) {
      setLogoutError(error instanceof Error ? error.message : "We could not sign you out. Please try again.");
      setSigningOut(false);
    }
  }

  const navItems = user?.role === "customer"
    ? [
        { href: "/products", label: "Shop all" },
        { href: "/orders", label: "My orders" },
        { href: "/#our-approach", label: "Why handmade" },
      ]
    : user?.role === "seller"
      ? [
          { href: "/products", label: "Shop all" },
          { href: "/seller", label: "Seller studio" },
          { href: "/seller/orders", label: "Manage orders" },
        ]
      : user?.role === "admin"
        ? [
            { href: "/products", label: "Shop all" },
            { href: "/admin", label: "Marketplace office" },
            { href: "/#our-approach", label: "Our approach" },
          ]
        : [
            { href: "/products", label: "Shop all" },
            { href: "/#our-approach", label: "Why handmade" },
            { href: "/#our-note", label: "Our note" },
          ];

  const firstName = user?.name.trim().split(/\s+/)[0] || "Account";
  const isChecking = authStatus === "checking" || authStatus === "unavailable";
  const brand = isShopping ? <ShoppingHeaderBrand /> : <StorefrontBrand />;
  const nav = isShopping ? (
    <nav className={styles.nav} aria-label="Main navigation">
      {navItems.map((item) => <Link key={item.href} href={item.href}>{item.label}</Link>)}
    </nav>
  ) : (
    <nav className="storefront-nav" aria-label="Main navigation">
      {navItems.map((item) => <Link key={item.href} href={item.href} className={active === "shop" && item.href === "/products" ? "catalog-nav-active" : undefined} aria-current={active === "shop" && item.href === "/products" ? "page" : undefined}>{item.label}</Link>)}
    </nav>
  );

  const actions = isShopping ? (
    <div className={styles.headerActions}>
      {isChecking ? <span className={styles.headerAuthChecking} aria-label="Checking account status" /> : user ? (
        <>
          {user.role === "customer"
            ? <Link className={styles.headerCart} href="/cart">Your bag <span aria-hidden="true">↗</span></Link>
            : <Link className={styles.headerAccount} href={user.role === "seller" ? "/seller" : "/admin"}>{user.role === "seller" ? "Seller studio" : "Marketplace office"}</Link>}
          <span className={styles.headerIdentity} title={user.email}>{firstName}</span>
          <button className={styles.headerSignOut} type="button" onClick={() => void handleSignOut()} disabled={signingOut}>{signingOut ? "Signing out…" : "Sign out"}</button>
        </>
      ) : (
        <>
          <Link className={styles.headerCart} href="/cart">Your bag <span aria-hidden="true">↗</span></Link>
          <Link className={styles.headerAccount} href="/login">Sign in</Link>
        </>
      )}
    </div>
  ) : (
    <div className="header-account-links">
      {isChecking ? <span className="header-auth-checking" aria-label="Checking account status" /> : user ? (
        <>
          {user.role === "customer"
            ? <Link className="header-signin" href="/cart">Your bag</Link>
            : <Link className="header-join" href={user.role === "seller" ? "/seller" : "/admin"}>{user.role === "seller" ? "Seller studio" : "Marketplace office"} <span aria-hidden="true">↗</span></Link>}
          <span className="header-user-name" title={user.email}>{firstName}</span>
          <button className="header-signout" type="button" onClick={() => void handleSignOut()} disabled={signingOut}>{signingOut ? "Signing out…" : "Sign out"}</button>
        </>
      ) : (
        <>
          <Link className="header-signin" href="/cart">Your bag</Link>
          <Link className="header-signin" href="/login">Sign in</Link>
          <Link className="header-join" href="/register">Join Kaaru <span aria-hidden="true">↗</span></Link>
        </>
      )}
    </div>
  );

  return <>
    {isShopping ? <header className={styles.header}>{brand}{nav}{actions}</header> : <header className="storefront-header">{brand}{nav}{actions}</header>}
    {authStatus === "unavailable" ? <p className={isShopping ? styles.headerLogoutError : "header-logout-error"} role="alert">{authError}</p> : null}
    {logoutError ? <p className={isShopping ? styles.headerLogoutError : "header-logout-error"} role="alert">{logoutError}</p> : null}
  </>;
}
