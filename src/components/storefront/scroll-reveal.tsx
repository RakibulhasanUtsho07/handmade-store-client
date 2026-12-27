"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type RevealDirection = "up" | "left" | "right" | "zoom";

const hiddenRevealClasses: Record<RevealDirection, string> = {
  up: "translate-y-8 scale-[0.985] opacity-0",
  left: "-translate-x-8 opacity-0",
  right: "translate-x-8 opacity-0",
  zoom: "scale-[0.96] opacity-0",
};

export default function ScrollReveal({
  children,
  className = "",
  direction = "up",
  threshold = 0.12,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  direction?: RevealDirection;
  threshold?: number;
  delay?: number;
}) {
  const elementRef = useRef<HTMLDivElement>(null);
  const [isObserving, setIsObserving] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const element = elementRef.current;

    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const observingFrame = window.requestAnimationFrame(() => {
      setIsObserving(true);
    });

    if (typeof IntersectionObserver === "undefined") {
      const visibleFrame = window.requestAnimationFrame(() => {
        setIsVisible(true);
      });

      return () => {
        window.cancelAnimationFrame(observingFrame);
        window.cancelAnimationFrame(visibleFrame);
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];

        if (entry?.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(element);
        }
      },
      {
        threshold,
        rootMargin: "0px 0px -56px 0px",
      },
    );

    observer.observe(element);

    return () => {
      window.cancelAnimationFrame(observingFrame);
      observer.disconnect();
    };
  }, [threshold]);

  const revealClasses =
    !isObserving || isVisible
      ? "translate-x-0 translate-y-0 scale-100 opacity-100"
      : hiddenRevealClasses[direction];

  return (
    <div
      ref={elementRef}
      style={{ transitionDelay: isVisible ? `${delay}ms` : "0ms" }}
      className={[
        "will-change-[opacity,transform]",
        "transition-[opacity,transform]",
        "duration-[900ms]",
        "ease-[cubic-bezier(0.22,1,0.36,1)]",
        "motion-reduce:transition-none",
        revealClasses,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </div>
  );
}
