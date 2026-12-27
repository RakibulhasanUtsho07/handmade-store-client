"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export default function ScrollReveal({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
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
        threshold: 0.12,
        rootMargin: "0px 0px -48px 0px",
      },
    );

    observer.observe(element);

    return () => {
      window.cancelAnimationFrame(observingFrame);
      observer.disconnect();
    };
  }, []);

  return (
    <div
      ref={elementRef}
      className={["home-scroll-reveal", className].filter(Boolean).join(" ")}
      data-observing={isObserving ? "true" : "false"}
      data-visible={isVisible ? "true" : "false"}
    >
      {children}
    </div>
  );
}
