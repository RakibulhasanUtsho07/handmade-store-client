"use client";

import Link from "next/link";
import { useState } from "react";
import type { FormEvent } from "react";
import {
  loginCustomer,
  registerCustomer,
} from "../../lib/auth-api";
import type { AuthUser } from "../../lib/auth-api";

type AuthMode = "login" | "register";

interface AuthScreenProps {
  mode: AuthMode;
  redirectTo?: string;
}

function BrandMark({ light = false }: { light?: boolean }) {
  return (
    <Link
      className={"brand-mark" + (light ? " brand-mark--light" : "")}
      href="/"
      aria-label="Kaaru home"
    >
      <span className="brand-symbol" aria-hidden="true">
        <span />
      </span>
      <span className="brand-word">kaaru</span>
    </Link>
  );
}

function EyeIcon({ visible }: { visible: boolean }) {
  return visible ? (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M2.5 12s3.4-6 9.5-6 9.5 6 9.5 6-3.4 6-9.5 6-9.5-6-9.5-6Z" />
      <circle cx="12" cy="12" r="2.7" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 3 21 21M10.6 6.2A10.8 10.8 0 0 1 12 6c6.1 0 9.5 6 9.5 6a17 17 0 0 1-3.1 3.7M6.2 6.8C3.8 8.3 2.5 12 2.5 12s3.4 6 9.5 6c1.4 0 2.6-.3 3.7-.8" />
      <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
    </svg>
  );
}

function passwordByteLength(value: string): number {
  return new TextEncoder().encode(value).length;
}

export default function AuthScreen({ mode, redirectTo = "/" }: AuthScreenProps) {
  const isRegister = mode === "register";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [registered, setRegistered] = useState(false);
  const [activeUser, setActiveUser] = useState<AuthUser | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const cleanEmail = email.trim().toLowerCase();
    const passwordBytes = passwordByteLength(password);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError("Enter a valid email address to continue.");
      return;
    }

    if (passwordBytes < 8 || passwordBytes > 72) {
      setError("Your password must be between 8 and 72 bytes.");
      return;
    }

    if (isRegister) {
      if (name.trim().length < 2) {
        setError("Please enter your name.");
        return;
      }

      if (password !== confirmPassword) {
        setError("Those passwords don't match yet.");
        return;
      }
    }

    setIsSubmitting(true);

    try {
      if (isRegister) {
        await registerCustomer({
          name: name.trim(),
          email: cleanEmail,
          password,
        });
        setRegistered(true);
      } else {
        const user = await loginCustomer({
          email: cleanEmail,
          password,
        });
        setActiveUser(user);
      }
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const firstName = activeUser?.name.trim().split(/\s+/)[0] || "there";

  return (
    <main className={"auth-page " + (isRegister ? "auth-page--register" : "auth-page--login")}>
      <div className="auth-frame">
        <aside className="auth-visual" aria-label="A craftsperson shaping a clay vessel">
          <div className="visual-topline">
            <BrandMark light />
            <span className="visual-edition">THE MAKER&apos;S EDITION&nbsp; / &nbsp;NO. 01</span>
          </div>

          <div className="visual-copy">
            <span className="visual-kicker">MADE SLOWLY. KEPT CLOSE.</span>
            <p className="visual-title">
              {isRegister ? (
                <>
                  A little more
                  <br />
                  <em>human</em> in
                  <br />
                  every day.
                </>
              ) : (
                <>
                  Good things
                  <br />
                  find their way
                  <br />
                  <em>back.</em>
                </>
              )}
            </p>
            <p className="visual-description">
              Pieces with a point of view, made by people who care how things are made.
            </p>
          </div>

          <div className="visual-bottomline">
            <span>OBJECTS WITH ORIGIN</span>
            <span className="visual-location">A MARKETPLACE FOR THE MADE-BY-HAND</span>
          </div>
        </aside>

        <section className="auth-content">
          <div className="auth-mobile-brand">
            <BrandMark />
            <span>OBJECTS WITH ORIGIN</span>
          </div>

          <div className="auth-content-inner">
            <div className="auth-form-heading">
              <p className="eyebrow">{isRegister ? "AN OPEN INVITATION" : "YOUR PLACE IS HERE"}</p>
              <nav className="auth-switch" aria-label="Account">
                <Link
                  href={redirectTo === "/" ? "/login" : "/login?next=" + encodeURIComponent(redirectTo)}
                  className={!isRegister ? "auth-switch-link is-active" : "auth-switch-link"}
                  aria-current={!isRegister ? "page" : undefined}
                >
                  Sign in
                </Link>
                <Link
                  href={redirectTo === "/" ? "/register" : "/register?next=" + encodeURIComponent(redirectTo)}
                  className={isRegister ? "auth-switch-link is-active" : "auth-switch-link"}
                  aria-current={isRegister ? "page" : undefined}
                >
                  Create account
                </Link>
              </nav>
            </div>

            {registered ? (
              <div className="auth-result" role="status">
                <span className="result-seal" aria-hidden="true">✓</span>
                <p className="eyebrow">YOU&apos;RE ON THE LIST</p>
                <h1>Welcome to <em>kaaru.</em></h1>
                <p className="result-copy">
                  Your account has been created. Sign in with your new details to start your journey.
                </p>
                <Link className="primary-button" href={redirectTo === "/" ? "/login" : "/login?next=" + encodeURIComponent(redirectTo)}>
                  Continue to sign in <span aria-hidden="true">↗</span>
                </Link>
              </div>
            ) : activeUser ? (
              <div className="auth-result" role="status">
                <span className="result-seal" aria-hidden="true">✓</span>
                <p className="eyebrow">SESSION SECURELY ESTABLISHED</p>
                <h1>Good to see you, <em>{firstName}.</em></h1>
                <p className="result-copy">
                  You&apos;re signed in. Your account is ready for the next part of the journey.
                </p>
                <Link
                  className="primary-button"
                  href={activeUser.role === "admin" ? "/admin" : activeUser.role === "seller" ? "/seller" : activeUser.role === "customer" ? redirectTo : "/"}
                >
                  {activeUser.role === "admin" ? "Open marketplace office" : activeUser.role === "seller" ? "Open your seller studio" : activeUser.role === "customer" && redirectTo === "/cart" ? "Return to your bag" : activeUser.role === "customer" && redirectTo === "/checkout" ? "Continue to checkout" : "Return to kaaru"} <span aria-hidden="true">↗</span>
                </Link>
              </div>
            ) : (
              <>
                <div className="auth-title-block">
                  <h1>{isRegister ? <>Make yourself<br /><em>at home.</em></> : <>Welcome<br /><em>back.</em></>}</h1>
                  <p>
                    {isRegister
                      ? "Create an account for considered pieces and the people behind them."
                      : "Pick up where you left off. Your next favourite thing is out there."}
                  </p>
                </div>

                <form className="auth-form" onSubmit={handleSubmit} noValidate>
                  {isRegister && (
                    <label className="field">
                      <span className="field-label">YOUR NAME</span>
                      <input
                        type="text"
                        name="name"
                        autoComplete="name"
                        placeholder="How should we call you?"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        minLength={2}
                        maxLength={80}
                        required
                      />
                    </label>
                  )}

                  <label className="field">
                    <span className="field-label">EMAIL ADDRESS</span>
                    <input
                      type="email"
                      name="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      maxLength={254}
                      required
                    />
                  </label>

                  <label className="field">
                    <span className="field-label">PASSWORD</span>
                    <span className="password-control">
                      <input
                        type={showPassword ? "text" : "password"}
                        name="password"
                        autoComplete={isRegister ? "new-password" : "current-password"}
                        placeholder={isRegister ? "At least 8 characters" : "Enter your password"}
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        minLength={8}
                        maxLength={72}
                        required
                      />
                      <button
                        className="password-toggle"
                        type="button"
                        onClick={() => setShowPassword((visible) => !visible)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        aria-pressed={showPassword}
                      >
                        <EyeIcon visible={showPassword} />
                      </button>
                    </span>
                  </label>

                  {isRegister && (
                    <label className="field">
                      <span className="field-label">CONFIRM PASSWORD</span>
                      <span className="password-control">
                        <input
                          type={showConfirmation ? "text" : "password"}
                          name="confirmPassword"
                          autoComplete="new-password"
                          placeholder="Enter your password once more"
                          value={confirmPassword}
                          onChange={(event) => setConfirmPassword(event.target.value)}
                          minLength={8}
                          maxLength={72}
                          required
                        />
                        <button
                          className="password-toggle"
                          type="button"
                          onClick={() => setShowConfirmation((visible) => !visible)}
                          aria-label={showConfirmation ? "Hide confirmation password" : "Show confirmation password"}
                          aria-pressed={showConfirmation}
                        >
                          <EyeIcon visible={showConfirmation} />
                        </button>
                      </span>
                    </label>
                  )}

                  {error && (
                    <p className="form-message form-message--error" role="alert">
                      <span aria-hidden="true">!</span> {error}
                    </p>
                  )}

                  <button className="primary-button" type="submit" disabled={isSubmitting}>
                    {isSubmitting ? (
                      <>
                        <span className="button-spinner" aria-hidden="true" />
                        {isRegister ? "Creating your account" : "Signing you in"}
                      </>
                    ) : (
                      <>
                        {isRegister ? "Create your account" : "Sign in to kaaru"}
                        <span aria-hidden="true">↗</span>
                      </>
                    )}
                  </button>

                  {isRegister && (
                    <p className="password-note">
                      Keep it personal: use a password you don&apos;t use elsewhere.
                    </p>
                  )}
                </form>

                <div className="auth-footnote">
                  <span className="footnote-rule" />
                  <p>
                    {isRegister
                      ? "By joining, you make room for independent makers."
                      : "A good thing is always worth coming back to."}
                  </p>
                </div>
              </>
            )}
          </div>

          <footer className="auth-footer">
            <span>© 2026 KAARU</span>
            <span>MADE WITH CARE, NOT IN A HURRY.</span>
          </footer>
        </section>
      </div>
    </main>
  );
}
