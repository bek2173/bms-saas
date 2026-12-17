"use client";

import { useEffect, useRef } from "react";
import { animate, stagger } from "animejs";

const PARTICLE_COUNT = 18;

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  shape: "circle" | "diamond" | "ring" | "dot";
  color: string;
  duration: number;
  delay: number;
}

function generateParticles(): Particle[] {
  const colors = [
    "rgba(23,162,190,0.18)",   // gold-light
    "rgba(34,197,94,0.14)",    // emerald-light
    "rgba(14,116,144,0.22)",   // gold
    "rgba(255,255,255,0.07)",  // white faint
    "rgba(21,128,61,0.12)",    // emerald-deep
  ];
  const shapes: Particle["shape"][] = ["circle", "diamond", "ring", "dot"];

  return Array.from({ length: PARTICLE_COUNT }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: 4 + Math.random() * 24,
    shape: shapes[i % shapes.length],
    color: colors[i % colors.length],
    duration: 6 + Math.random() * 10,
    delay: Math.random() * 3,
  }));
}

export default function HeroParticles() {
  const containerRef = useRef<HTMLDivElement>(null);
  const particles = useRef<Particle[]>(generateParticles());

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const els = container.querySelectorAll<HTMLElement>(".h-particle");
    if (els.length === 0) return;

    // Initial fade in
    animate(els, {
      opacity: [0, 1],
      scale: [0.3, 1],
      ease: "outExpo",
      duration: 1200,
      delay: stagger(60),
    });

    // Continuous floating animation for each particle
    particles.current.forEach((p, i) => {
      const el = els[i];
      if (!el) return;

      // Gentle drift upward + sideways
      animate(el, {
        translateY: [0, -(10 + Math.random() * 30), 0],
        translateX: [0, (Math.random() - 0.5) * 20, 0],
        rotate: [0, p.shape === "diamond" ? 180 : 360],
        ease: "inOutSine",
        duration: p.duration * 1000,
        delay: p.delay * 1000,
        loop: true,
      });
    });
  }, []);

  return (
    <div
      ref={containerRef}
      className="pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden
    >
      {particles.current.map((p) => {
        const shapeClass =
          p.shape === "circle"
            ? "rounded-full"
            : p.shape === "diamond"
              ? "rotate-45 rounded-sm"
              : p.shape === "ring"
                ? "rounded-full border"
                : "rounded-full";

        return (
          <div
            key={p.id}
            className={`h-particle absolute ${shapeClass}`}
            style={{
              left: `${p.x}%`,
              top: `${p.y}%`,
              width: `${p.size}px`,
              height: `${p.size}px`,
              backgroundColor: p.shape === "ring" ? "transparent" : p.color,
              borderColor: p.shape === "ring" ? p.color : undefined,
              opacity: 0,
            }}
          />
        );
      })}
    </div>
  );
}
