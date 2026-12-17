"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { animate, stagger } from "animejs";

/**
 * Wraps the hero section and orchestrates a staggered entrance sequence
 * using anime.js. Each direct child with the class `hero-reveal` animates
 * in sequence. The dashboard mock (which has its own tilt animation)
 * gets a separate delayed reveal.
 */
export default function HeroEntrance({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = ref.current;
    if (!container) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // Show everything immediately for reduced motion
      container.querySelectorAll<HTMLElement>(".hero-reveal, .hero-mock").forEach((el) => {
        el.style.opacity = "1";
        el.style.transform = "none";
      });
      return;
    }

    // Hide elements initially (server renders them visible, we hide on mount)
    const reveals = container.querySelectorAll<HTMLElement>(".hero-reveal");
    const mock = container.querySelector<HTMLElement>(".hero-mock");

    reveals.forEach((el) => {
      el.style.opacity = "0";
      el.style.transform = "translateY(24px)";
    });

    if (mock) {
      mock.style.opacity = "0";
      mock.style.transform = "translateY(40px) scale(0.97)";
    }

    // Stagger the text elements in
    reveals.forEach((el, i) => {
      animate(el, {
        opacity: [0, 1],
        translateY: [24, 0],
        ease: "outExpo",
        duration: 800,
        delay: i === 0 ? 200 : 200 + i * 100,
      });
    });

    // The dashboard mock comes in after the text
    if (mock) {
      animate(mock, {
        opacity: [0, 1],
        translateY: [40, 0],
        scale: [0.97, 1],
        ease: "outExpo",
        duration: 900,
        delay: 500,
      });
    }
  }, []);

  return (
    <div ref={ref}>
      {children}
    </div>
  );
}
