"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { animate, stagger } from "animejs";

/**
 * Scroll-triggered reveal wrapper powered by anime.js.
 * Replaces the CSS-transition-based Reveal component with anime.js
 * for smoother easing and stagger support.
 */
export default function AnimeReveal({
  children,
  delay = 0,
  className = "",
  distance = 24,
  duration = 800,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  distance?: number;
  duration?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Respect prefers-reduced-motion
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.opacity = "1";
      el.style.transform = "none";
      return;
    }

    // Start hidden
    el.style.opacity = "0";
    el.style.transform = `translateY(${distance}px)`;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          animate(el, {
            opacity: [0, 1],
            translateY: [distance, 0],
            ease: "outExpo",
            duration,
            delay,
          });
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [delay, distance, duration]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/**
 * Staggered reveal for lists of children.
 * Each child animates in sequence with a stagger delay.
 */
export function StaggerReveal({
  children,
  className = "",
  staggerDelay = 60,
  duration = 700,
  distance = 24,
  childSelector = ".stagger-item",
}: {
  children: ReactNode;
  className?: string;
  staggerDelay?: number;
  duration?: number;
  distance?: number;
  childSelector?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const items = container.querySelectorAll(childSelector);
      items.forEach((el) => {
        (el as HTMLElement).style.opacity = "1";
        (el as HTMLElement).style.transform = "none";
      });
      return;
    }

    // Set initial state
    const items = container.querySelectorAll(childSelector);
    items.forEach((el) => {
      (el as HTMLElement).style.opacity = "0";
      (el as HTMLElement).style.transform = `translateY(${distance}px)`;
    });

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          animate(childSelector, {
            opacity: [0, 1],
            translateY: [distance, 0],
            ease: "outExpo",
            duration,
            delay: stagger(staggerDelay),
          });
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(container);
    return () => observer.disconnect();
  }, [staggerDelay, duration, distance, childSelector]);

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  );
}
