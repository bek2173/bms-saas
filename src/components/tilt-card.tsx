"use client";

import { useRef, useState, type MouseEvent, type ReactNode } from "react";

/*
 * 3D perspective tilt card. Follows the cursor with rotateX/rotateY under a
 * fixed perspective, adds a soft glare highlight, and springs back on leave.
 * Reduced-motion users get a static card (no effects or listeners needed).
 */
export default function TiltCard({
  children,
  className = "",
  max = 7,
}: {
  children: ReactNode;
  className?: string;
  max?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: 0.5, y: 0.5 });
  const [hover, setHover] = useState(false);

  const reducedMotion = () =>
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    if (reducedMotion()) return;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setPos({
      x: (e.clientX - r.left) / r.width,
      y: (e.clientY - r.top) / r.height,
    });
  };

  const rx = (0.5 - pos.y) * max * 2;
  const ry = (pos.x - 0.5) * max * 2;

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => {
        setHover(false);
        setPos({ x: 0.5, y: 0.5 });
      }}
      className={`relative ${className}`}
      style={{
        transform: `perspective(1000px) rotateX(${hover ? rx : 0}deg) rotateY(${hover ? ry : 0}deg) scale(${hover ? 1.015 : 1})`,
        transformStyle: "preserve-3d",
        transition: hover
          ? "transform 0.14s ease-out"
          : "transform 0.6s cubic-bezier(0.22,1,0.36,1)",
        willChange: "transform",
      }}
    >
      {children}
      {/* Glare highlight that follows the cursor */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[inherit]"
        style={{
          opacity: hover ? 1 : 0,
          transition: "opacity 0.4s ease-out",
          background: `radial-gradient(460px circle at ${pos.x * 100}% ${pos.y * 100}%, rgba(23,162,190,0.12), transparent 48%)`,
        }}
      />
    </div>
  );
}
