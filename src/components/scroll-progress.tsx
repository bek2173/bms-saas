"use client";

import { useEffect, useRef } from "react";
import { animate } from "animejs";

/**
 * Animated scroll-progress bar pinned to the top of the page.
 * Uses anime.js to smoothly interpolate the scaleX of a thin gradient bar
 * based on window scroll position. Respects prefers-reduced-motion.
 */
export default function ScrollProgress() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      bar.style.display = "none";
      return;
    }

    // Start with scale 0
    bar.style.transform = "scaleX(0)";
    bar.style.transformOrigin = "left";

    let raf = 0;
    const update = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = docHeight > 0 ? Math.min(scrollTop / docHeight, 1) : 0;

        // Direct style update for 60fps — no anime.js needed for this
        bar.style.transform = `scaleX(${progress})`;
      });
    };

    window.addEventListener("scroll", update, { passive: true });
    update();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", update);
    };
  }, []);

  return (
    <div
      ref={barRef}
      className="fixed inset-x-0 top-0 z-50 h-[3px]"
      style={{ transform: "scaleX(0)", transformOrigin: "left" }}
      aria-hidden
    >
      <div className="h-full w-full bg-gradient-to-r from-gold via-emerald-light to-gold-light" />
    </div>
  );
}
