import type { SVGProps } from "react";

/*
 * Custom illustration assets for the landing page, drawn in the petrol/teal
 * brand palette (no stock photography). All are server-safe pure SVG.
 */

type ArtProps = SVGProps<SVGSVGElement>;

/* A 2.5D residential tower: front face, extruded right side, roof, lit windows. */
export function FacadeTower(props: ArtProps) {
  return (
    <svg
      viewBox="0 0 260 260"
      fill="none"
      aria-hidden
      {...props}
    >
      {/* Ground shadow */}
      <ellipse cx="130" cy="238" rx="104" ry="14" fill="rgba(2,18,24,0.5)" />
      {/* Roof slab */}
      <polygon points="42,26 68,12 228,12 202,26" fill="#1a5a68" />
      <polygon points="46,24 70,11 224,11 200,24" fill="#0e7490" opacity="0.35" />
      {/* Right extruded side */}
      <polygon points="202,26 228,12 228,214 202,228" fill="#0a2c34" />
      {/* Front face */}
      <rect x="42" y="26" width="160" height="202" rx="4" fill="#103b46" />
      {/* Side windows (slanted to follow the extrusion) */}
      {[52, 80, 108, 136, 164, 192].map((y) => (
        <polygon
          key={y}
          points={`202,${y} 210,${y - 6} 210,${y + 10} 202,${y + 16}`}
          fill={y % 56 === 52 ? "#17a2be" : "rgba(148,163,184,0.14)"}
        />
      ))}
      {/* Front windows */}
      {Array.from({ length: 7 }).map((_, r) =>
        Array.from({ length: 8 }).map((_, c) => {
          const x = 54 + c * 19;
          const y = 44 + r * 24;
          const lit = (r * 3 + c) % 5 === 0;
          const green = (r + c * 2) % 9 === 0;
          return (
            <rect
              key={`${r}-${c}`}
              x={x}
              y={y}
              width="11"
              height="15"
              rx="2"
              fill={
                green
                  ? "#22c55e"
                  : lit
                    ? "#17a2be"
                    : "rgba(148,163,184,0.13)"
              }
              opacity={green || lit ? 0.95 : 1}
            />
          );
        }),
      )}
      {/* Door + awning */}
      <rect x="104" y="182" width="52" height="4" rx="2" fill="#17a2be" />
      <rect x="112" y="186" width="36" height="42" rx="3" fill="#0a2c34" stroke="rgba(255,255,255,0.14)" />
      <rect x="104" y="228" width="52" height="6" rx="2" fill="rgba(255,255,255,0.08)" />
      {/* Roof antenna */}
      <rect x="128" y="2" width="4" height="12" fill="#0a2c34" />
      <circle cx="130" cy="4" r="2.5" fill="#22c55e" className="animate-glow-pulse" />
    </svg>
  );
}

/* Slimmer corner tower, mirrored extrusion (side on the left) for variety. */
export function CornerTower(props: ArtProps) {
  return (
    <svg
      viewBox="0 0 240 280"
      fill="none"
      aria-hidden
      {...props}
    >
      <ellipse cx="120" cy="258" rx="92" ry="12" fill="rgba(2,18,24,0.5)" />
      {/* Left extruded side */}
      <polygon points="38,40 12,26 12,236 38,250" fill="#0a2c34" />
      {/* Roof slab */}
      <polygon points="38,40 12,26 198,26 172,40" fill="#1a5a68" />
      <polygon points="42,37 18,24 194,24 170,37" fill="#0e7490" opacity="0.3" />
      {/* Front face */}
      <rect x="38" y="40" width="134" height="210" rx="4" fill="#123a46" />
      {/* Side windows */}
      {[64, 94, 124, 154, 184, 214].map((y) => (
        <polygon
          key={y}
          points={`38,${y} 30,${y - 6} 30,${y + 10} 38,${y + 16}`}
          fill={y % 60 === 64 ? "#22c55e" : "rgba(148,163,184,0.13)"}
        />
      ))}
      {/* Front windows */}
      {Array.from({ length: 6 }).map((_, r) =>
        Array.from({ length: 6 }).map((_, c) => {
          const x = 50 + c * 21;
          const y = 58 + r * 26;
          const lit = (r * 5 + c) % 6 === 0;
          return (
            <rect
              key={`${r}-${c}`}
              x={x}
              y={y}
              width="12"
              height="16"
              rx="2"
              fill={lit ? "#17a2be" : "rgba(148,163,184,0.13)"}
              opacity={lit ? 0.95 : 1}
            />
          );
        }),
      )}
      <rect x="96" y="196" width="48" height="4" rx="2" fill="#17a2be" />
      <rect x="104" y="200" width="32" height="50" rx="3" fill="#0a2c34" stroke="rgba(255,255,255,0.14)" />
      {/* Rooftop box */}
      <rect x="52" y="28" width="34" height="12" rx="2" fill="#0e7490" />
      <circle cx="60" cy="34" r="2" fill="#22c55e" />
    </svg>
  );
}

/* Wireframe isometric cube for hero background decoration. */
export function WireCube(props: ArtProps) {
  return (
    <svg viewBox="0 0 100 100" fill="none" aria-hidden {...props}>
      <g stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round">
        {/* Top face */}
        <path d="M50 28 72 39 50 50 28 39Z" />
        {/* Vertical edges */}
        <path d="M50 28 50 50M72 39 72 61M28 39 28 61" />
        {/* Bottom face */}
        <path d="M50 72 72 61M50 72 28 61" />
      </g>
    </svg>
  );
}

/* Wireframe isometric pyramid for hero background decoration. */
export function WirePyramid(props: ArtProps) {
  return (
    <svg viewBox="0 0 100 100" fill="none" aria-hidden {...props}>
      <g stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round">
        <path d="M50 16 78 34 50 52 22 34Z" />
        <path d="M50 16 50 52" strokeDasharray="3 3" />
        <path d="M50 16 78 34M50 16 22 34" />
      </g>
    </svg>
  );
}

/* Wireframe ring (torus illusion) for hero background decoration. */
export function WireRing(props: ArtProps) {
  return (
    <svg viewBox="0 0 100 100" fill="none" aria-hidden {...props}>
      <g stroke="currentColor" strokeWidth="1.4">
        <ellipse cx="50" cy="50" rx="30" ry="15" />
        <ellipse cx="50" cy="40" rx="30" ry="15" />
        <path d="M20 40v10M80 40v10" />
      </g>
    </svg>
  );
}

/* Floating badge card used around the hero mock. */
export function FloatingBadge({
  title,
  sub,
  icon,
  className = "",
}: {
  title: string;
  sub: string;
  icon: "routed" | "report";
  className?: string;
}) {
  const isRouted = icon === "routed";
  return (
    <div
      className={`pointer-events-none z-20 flex items-center gap-2.5 rounded-xl border border-white/10 bg-[#0d3541]/95 px-3.5 py-2.5 shadow-2xl shadow-black/50 backdrop-blur ${className}`}
    >
      <span
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
          isRouted ? "bg-cyan-400/15 text-gold-light" : "bg-emerald-400/15 text-emerald-light"
        }`}
      >
        {isRouted ? (
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M5 12h14" />
            <path d="m12 5 7 7-7 7" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M20 6 9 17l-5-5" />
          </svg>
        )}
      </span>
      <span>
        <span className="block text-[11px] font-semibold text-white">{title}</span>
        <span className="block text-[10px] text-slate-400">{sub}</span>
      </span>
    </div>
  );
}
