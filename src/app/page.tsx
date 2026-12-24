import Link from "next/link";

function Brand() {
  return (
    <Link className="brand-mark home-brand" href="/" aria-label="Kaaru home">
      <span className="brand-symbol" aria-hidden="true"><span /></span>
      <span className="brand-word">kaaru</span>
    </Link>
  );
}

export default function Home() {
  return (
    <main className="home-page">
      <header className="home-header">
        <Brand />
        <div className="home-header-note">OBJECTS WITH ORIGIN</div>
        <nav className="home-nav" aria-label="Main navigation">
          <Link href="/login">Sign in</Link>
          <Link className="home-nav-join" href="/register">Join kaaru <span aria-hidden="true">↗</span></Link>
        </nav>
      </header>

      <section className="home-hero">
        <div className="home-copy">
          <p className="eyebrow">A MARKETPLACE FOR THE MADE-BY-HAND</p>
          <h1>Keep a little<br /><em>handmade.</em></h1>
          <p className="home-intro">
            Thoughtful pieces. Independent makers. Everyday objects with a story worth keeping.
          </p>
          <div className="home-actions">
            <Link className="home-primary" href="/register">
              Find your place <span aria-hidden="true">↗</span>
            </Link>
            <Link className="home-secondary" href="/login">I already have an account</Link>
          </div>
          <div className="home-note">
            <span className="home-note-mark" aria-hidden="true">✳</span>
            <p>Made by hand, never quite the same twice.</p>
          </div>
        </div>

        <div className="home-artwork" role="img" aria-label="A potter shaping a vessel by hand">
          <div className="artwork-caption">
            <span>THE BEAUTY OF THE PROCESS</span>
            <span>01 / 03</span>
          </div>
          <div className="artwork-stamp">
            <span>MADE</span>
            <span>WITH</span>
            <strong>CARE</strong>
          </div>
        </div>
      </section>

      <footer className="home-footer">
        <span>KAARU — OBJECTS WITH ORIGIN</span>
        <span>FOR THE MAKERS & THE KEEPERS.</span>
      </footer>
    </main>
  );
}
