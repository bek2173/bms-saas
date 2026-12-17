"use client";

import { useEffect, useRef, useState } from "react";
import { animate, stagger } from "animejs";

/**
 * Animates a number from 0 to `target` when it scrolls into view.
 * Uses anime.js for smooth easing.
 */
export default function AnimatedCounter({
  target,
  prefix = "",
  suffix = "",
  duration = 1400,
  className = "",
  decimals = 0,
}: {
  target: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  className?: string;
  decimals?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState("0");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplay(
        target >= 1000 && decimals === 0
          ? `${prefix}${Math.round(target).toLocaleString()}${suffix}`
          : `${prefix}${target.toFixed(decimals)}${suffix}`
      );
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          const obj = { val: 0 };
          animate(obj, {
            val: target,
            ease: "outExpo",
            duration,
            onUpdate: () => {
              if (decimals > 0) {
                setDisplay(`${prefix}${obj.val.toFixed(decimals)}${suffix}`);
              } else {
                const rounded = Math.round(obj.val);
                setDisplay(
                  `${prefix}${rounded.toLocaleString()}${suffix}`
                );
              }
            },
          });
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [target, prefix, suffix, duration, decimals]);

  return (
    <span ref={ref} className={className}>
      {display}
    </span>
  );
}

/**
 * Stagger-animate multiple stat counters that appear when scrolling into view.
 * Returns an array of AnimatedCounter components.
 */
export function AnimatedStatBand({
  items,
  className = "",
}: {
  items: Array<{
    label: string;
    value: number;
    prefix?: string;
    suffix?: string;
    decimals?: number;
  }>;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          const counters = container.querySelectorAll(".stat-counter");
          counters.forEach((counter) => {
            const target = parseFloat(counter.getAttribute("data-target") || "0");
            const prefix = counter.getAttribute("data-prefix") || "";
            const suffix = counter.getAttribute("data-suffix") || "";
            const decimals = parseInt(counter.getAttribute("data-decimals") || "0");
            const obj = { val: 0 };

            animate(obj, {
              val: target,
              ease: "outExpo",
              duration: 1400,
              onUpdate: () => {
                if (decimals > 0) {
                  counter.textContent = `${prefix}${obj.val.toFixed(decimals)}${suffix}`;
                } else if (target >= 100) {
                  counter.textContent = `${prefix}${Math.round(obj.val).toLocaleString()}${suffix}`;
                } else {
                  counter.textContent = `${prefix}${Math.round(obj.val)}${suffix}`;
                }
              },
            });
          });

          // Stagger the fade-in of each stat column
          animate(".stat-item", {
            opacity: [0, 1],
            translateY: [20, 0],
            ease: "outExpo",
            duration: 600,
            delay: stagger(80),
          });

          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} className={className}>
      {items.map((item) => (
        <div key={item.label} className="stat-item text-center" style={{ opacity: 0 }}>
          <span
            className="stat-counter text-3xl font-bold tabular-nums tracking-tight text-ink"
            data-target={item.value}
            data-prefix={item.prefix || ""}
            data-suffix={item.suffix || ""}
            data-decimals={item.decimals || 0}
          >
            0
          </span>
          <p className="mt-1 text-sm text-taupe">{item.label}</p>
        </div>
      ))}
    </div>
  );
}
