"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AuthApiError, getCurrentUser, logoutCurrentUser, type AuthUser } from "@/lib/auth-api";
import styles from "./customer-shopping.module.css";

type HeaderVariant = "storefront" | "shopping";
type AuthStatus = "checking" | "guest" | "signed-in" | "unavailable";
type HeaderProps = { variant?: HeaderVariant; active?: "shop" };

function StorefrontBrand() {
  return (
    <Link className="brand-mark" href="/" aria-label="Kaaru home">
      <span className="brand-symbol" aria-hidden="true"><span /></span>
      <span className="brand-word">kaaru</span>
    </Link>
  );
}

function ShoppingHeaderBrand() {
  return (
    <Link className={styles.brand} href="/" aria-label="Kaaru home">
      <span className={styles.brandMark} aria-hidden="true"><span /></span>
      <span>kaaru</span>
    </Link>
  );
}

export default function RoleAwareHeader({ variant = "storefront", active }: HeaderProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authStatus, setAuthStatus] = useState<AuthStatus>("checking");
  const [authError, setAuthError] = useState("");
  const [signingOut, setSigningOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const isShopping = variant === "shopping";

  useEffect(() => {
    let current = true;
    getCurrentUser().then((currentUser) => {
      if (!current) return;
      setUser(currentUser);
      setAuthStatus("signed-in");
    }).catch((error: unknown) => {
      if (!current) return;
      if (error instanceof AuthApiError && error.status === 401) {
        setUser(null);
        setAuthStatus("guest");
        return;
      }
      setAuthError(error instanceof Error ? error.message : "We could not verify your account. Please refresh and try again.");
      setAuthStatus("unavailable");
    });
    return () => { current = false; };
  }, []);

  useEffect(() => {
    if (!isMenuOpen) return;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setIsMenuOpen(false);
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [isMenuOpen]);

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
    ? [{ href: "/products", label: "Shop all" }, { href: "/orders", label: "My orders" }, { href: "/#our-approach", label: "Why handmade" }]
    : user?.role === "seller"
      ? [{ href: "/products", label: "Shop all" }, { href: "/seller", label: "Seller studio" }, { href: "/seller/orders", label: "Manage orders" }]
      : user?.role === "admin"
        ? [{ href: "/products", label: "Shop all" }, { href: "/admin", label: "Marketplace office" }, { href: "/#our-approach", label: "Our approach" }]
        : [{ href: "/products", label: "Shop all" }, { href: "/#our-approach", label: "Why handmade" }, { href: "/#our-note", label: "Our note" }];

  const isChecking = authStatus === "checking" || authStatus === "unavailable";
  const brand = isShopping ? <ShoppingHeaderBrand /> : <StorefrontBrand />;
  const nav = isShopping ? (
    <nav className={styles.nav} aria-label="Main navigation">
      {navItems.map((item) => <Link key={item.href} href={item.href}>{item.label}</Link>)}
    </nav>
  ) : (
    <nav className="storefront-nav" aria-label="Main navigation">
      {navItems.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={active === "shop" && item.href === "/products" ? "catalog-nav-active" : undefined}
          aria-current={active === "shop" && item.href === "/products" ? "page" : undefined}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );

  const signOutButton = (
    <button
      className={isShopping ? `${styles.headerCart} kaaru-header-signout` : "header-join kaaru-header-signout"}
      type="button"
      onClick={() => void handleSignOut()}
      disabled={signingOut}
    >
      {signingOut ? "Signing out…" : "Sign out"}
    </button>
  );

  const actions = isShopping ? (
    <div className={`${styles.headerActions} kaaru-desktop-header-actions`}>
      {isChecking ? (
        <span className="kaaru-auth-placeholder" aria-label="Checking account status" />
      ) : user ? (
        <>
          {user.role === "customer"
            ? <Link className={styles.headerCart} href="/cart">Your bag <span aria-hidden="true">↗</span></Link>
            : <Link className={styles.headerAccount} href={user.role === "seller" ? "/seller" : "/admin"}>{user.role === "seller" ? "Seller studio" : "Marketplace office"}</Link>}
          {signOutButton}
        </>
      ) : (
        <>
          <Link className={styles.headerCart} href="/cart">Your bag <span aria-hidden="true">↗</span></Link>
          <Link className={styles.headerAccount} href="/login">Sign in</Link>
          <Link className={styles.headerAccount} href="/register">Join Kaaru</Link>
        </>
      )}
    </div>
  ) : (
    <div className="header-account-links">
      {isChecking ? (
        <span className="kaaru-auth-placeholder" aria-label="Checking account status" />
      ) : user ? (
        <>
          {user.role === "customer"
            ? <Link className="header-signin" href="/cart">Your bag</Link>
            : <Link className="header-join" href={user.role === "seller" ? "/seller" : "/admin"}>{user.role === "seller" ? "Seller studio" : "Marketplace office"} <span aria-hidden="true">↗</span></Link>}
          {signOutButton}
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

  const mobileNav = (
    <nav
      className="kaaru-mobile-nav"
      id="kaaru-mobile-navigation"
      aria-label="Mobile navigation"
      hidden={!isMenuOpen}
    >
      {navItems.map((item) => (
        <Link key={item.href} href={item.href} onClick={() => setIsMenuOpen(false)}>
          {item.label}<span aria-hidden="true">↗</span>
        </Link>
      ))}
      <div className="kaaru-mobile-nav-actions">
        {(!user || user.role === "customer") ? <Link href="/cart" onClick={() => setIsMenuOpen(false)}>Your bag</Link> : null}
        {user ? signOutButton : (
          <>
            <Link href="/login" onClick={() => setIsMenuOpen(false)}>Sign in</Link>
            <Link href="/register" onClick={() => setIsMenuOpen(false)}>Join Kaaru</Link>
          </>
        )}
      </div>
    </nav>
  );

  const menuToggle = (
    <button
      className="kaaru-menu-toggle"
      type="button"
      aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
      aria-controls="kaaru-mobile-navigation"
      aria-expanded={isMenuOpen}
      onClick={() => setIsMenuOpen((open) => !open)}
    >
      <span className="kaaru-menu-glyph" aria-hidden="true">{isMenuOpen ? "×" : "☰"}</span>
      <span>{isMenuOpen ? "Close" : "Menu"}</span>
    </button>
  );

  const alertStyle = {
    margin: 0,
    padding: "9px 5vw",
    background: "#f6ece7",
    color: "#8a4239",
    fontSize: 12,
    textAlign: "right" as const,
  };

  return (
    <>
      <header className={isShopping ? styles.header : "storefront-header"}>
        {brand}
        {nav}
        <div className="kaaru-header-actions">
          {actions}
          {menuToggle}
        </div>
      </header>
      {mobileNav}
      {authStatus === "unavailable" ? <p style={alertStyle} role="alert">{authError}</p> : null}
      {logoutError ? <p style={alertStyle} role="alert">{logoutError}</p> : null}
    </>
  );
}
