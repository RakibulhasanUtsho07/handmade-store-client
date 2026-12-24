import Link from "next/link";
import type { ReactNode } from "react";

import styles from "./customer-shopping.module.css";

import styles from "./customer-shopping.module.css";

export function ShoppingBrand() {
  return (
    <Link className={styles.brand} href="/" aria-label="Kaaru home">
      <span className={styles.brandMark} aria-hidden="true"><span /></span>
      <span>kaaru</span>
    </Link>
  );
}

export function ShoppingChrome({
  children,
  note = "GOOD THINGS, MADE BY PEOPLE.",
}: {
  children: ReactNode;
  note?: string;
}) {
  return (
    <main className={styles.page}>
      <div className={styles.announcement}>
        <span>KAARU / A HOME FOR HANDMADE</span>
        <p>{note}</p>
        <span className={styles.announcementSide}>MADE TO BE LIVED WITH</span>
      </div>

      <header className={styles.header}>
        <ShoppingBrand />
        <nav className={styles.nav} aria-label="Main navigation">
          <Link href="/products">Shop all</Link>
          <Link href="/#our-approach">Why handmade</Link>
          <Link href="/orders">My orders</Link>
        </nav>
        <div className={styles.headerActions}>
          <Link className={styles.headerCart} href="/cart">Your bag <span aria-hidden="true">↗</span></Link>
          <Link className={styles.headerAccount} href="/login">Sign in</Link>
        </div>
      </header>

      {children}

      <footer className={styles.footer}>
        <div className={styles.footerMain}>
          <div>
            <ShoppingBrand />
            <p>Good things, made by hand.<br />For the everyday.</p>
          </div>
          <div className={styles.footerLinks}>
            <span>TAKE ANOTHER LOOK</span>
            <Link href="/products">Shop pieces</Link>
            <Link href="/cart">Your bag</Link>
            <Link href="/orders">My orders</Link>
          </div>
          <div className={styles.footerNote}>
            <span>A MARKETPLACE FOR HANDMADE</span>
            <p>For the makers<br />and the keepers.</p>
          </div>
        </div>
        <div className={styles.footerBottom}>
          <span>© 2026 KAARU</span>
          <span>MADE WITH CARE, NOT IN A HURRY.</span>
          <Link href="/">BACK TO THE STORE ↑</Link>
        </div>
      </footer>
    </main>
  );
}

export function ShoppingPageFallback({
  note,
  message,
}: {
  note: string;
  message: string;
}) {
  return (
    <ShoppingChrome note={note}>
      <section className={styles.content}>
        <div className={styles.loadingState} aria-live="polite">
          <span><span className={styles.loadingDot} /> {message}</span>
        </div>
      </section>
    </ShoppingChrome>
  );
}
