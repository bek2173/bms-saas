"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { ArrowRightIcon, ShieldIcon } from "@/components/icons";
import { AreaChart, DonutChart } from "@/components/charts";
import { FloatingBadge } from "@/components/building-art";
import type { FinanceRecord } from "@/lib/types";

export interface HeroMockStats {
  units: number;
  residents: number;
  openIssues: number;
  collected: number;
  occupied: number;
  vacant: number;
}

/*
 * Live dashboard mock with a subtle 3D stance: it rests tilted under a
 * perspective, straightens as the cursor moves over it, drifts with scroll
 * (parallax), and has floating badges hovering in front at an angle.
 */
export default function HeroMock({
  stats,
  finance,
}: {
  stats: HeroMockStats;
  finance: FinanceRecord[];
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [parallax, setParallax] = useState(0);
  const [tilt, setTilt] = useState({ rx: 8, ry: -4, hover: false });

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        setParallax(Math.min(window.scrollY * 0.07, 70));
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const reducedMotion = () =>
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    if (reducedMotion()) return;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    setTilt({ rx: 4 - py * 8, ry: -4 + px * 8, hover: true });
  };

  const onLeave = () => {
    setTilt({ rx: 8, ry: -4, hover: false });
  };

  const collections = [...finance]
    .sort((a, b) => a.month.localeCompare(b.month))
    .slice(-6)
    .map((m) => ({
      label: new Date(`${m.month}-01`).toLocaleDateString("en-US", {
        month: "short",
      }),
      paid: m.paidAmount,
      due: m.totalDue,
    }));

  const steps = [
    { label: "Inquiry received", sub: "Water leak, unit 101", color: "bg-gold-light" },
    { label: "Assigned to", sub: "Facilities team", color: "bg-emerald-light" },
    { label: "Inspector report", sub: "Repaired on site", color: "bg-amber-400" },
  ];

  return (
    <div className="animate-tilt-in relative mx-auto mt-16 max-w-4xl text-left">
      {/* Parallax wrapper: drifts with scroll, separate from the entrance
          animation so the two transforms never fight. */}
      <div style={{ transform: `translateY(${parallax}px)` }}>
      <div
        ref={ref}
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        style={{ perspective: "1600px" }}
      >
        <div
          style={{
            transform: `rotateX(${tilt.hover ? tilt.rx : 8}deg) rotateY(${tilt.hover ? tilt.ry : -4}deg)`,
            transformStyle: "preserve-3d",
            transition: tilt.hover
              ? "transform 0.16s ease-out"
              : "transform 0.8s cubic-bezier(0.22,1,0.36,1)",
            willChange: "transform",
          }}
        >
          <div className="rounded-2xl border border-white/10 bg-[#0b2e38] p-5 shadow-2xl shadow-black/60">
            {/* Browser chrome */}
            <div className="mb-4 flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
              <span className="ml-3 flex items-center gap-1.5 rounded-md bg-white/5 px-2 py-0.5 text-[11px] text-slate-400">
                <ShieldIcon width={11} height={11} className="text-emerald-light" />
                building-os.app/app
              </span>
              <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-emerald-400/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-light">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-light" />
                Live
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {[
                { label: "Units", value: String(stats.units) },
                { label: "Residents", value: String(stats.residents) },
                { label: "Open issues", value: String(stats.openIssues) },
                {
                  label: "Collected",
                  value: `$${Math.round(stats.collected / 1000)}k`,
                },
              ].map((s) => (
                <div
                  key={s.label}
                  className="rounded-xl border border-white/5 bg-white/[0.04] p-3 transition-colors hover:bg-white/[0.07]"
                >
                  <p className="text-[11px] text-slate-400">{s.label}</p>
                  <p className="mt-0.5 text-lg font-semibold tabular-nums text-white">
                    {s.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-3 grid gap-3 md:grid-cols-3">
              <div className="rounded-xl border border-white/5 bg-white/[0.04] p-4 md:col-span-2">
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-[11px] font-medium text-slate-400">
                    Collections over time
                  </p>
                  <span className="text-[10px] text-slate-500">Last 6 months</span>
                </div>
                <AreaChart
                  data={collections}
                  series={[
                    { key: "paid", name: "Collected", color: "#22c55e" },
                    { key: "due", name: "Billed", color: "#0e7490" },
                  ]}
                  formatValue={(n) => `$${(n / 1000).toFixed(1)}k`}
                />
              </div>
              <div className="flex flex-col justify-between rounded-xl border border-white/5 bg-white/[0.04] p-4">
                <p className="mb-1 text-[11px] font-medium text-slate-400">
                  Occupancy
                </p>
                <DonutChart
                  data={[
                    { label: "Occupied", value: stats.occupied, color: "#22c55e" },
                    { label: "Vacant", value: stats.vacant, color: "#12303a" },
                  ]}
                  size={120}
                  thickness={18}
                  centerLabel="units"
                />
              </div>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
              {steps.map((c, i) => (
                <div
                  key={c.label}
                  className="relative rounded-xl border border-white/5 bg-white/[0.04] p-3"
                >
                  {i < steps.length - 1 && (
                    <ArrowRightIcon
                      width={14}
                      height={14}
                      className="absolute -right-2 top-1/2 z-10 hidden -translate-y-1/2 text-slate-500 sm:block"
                    />
                  )}
                  <span className={`inline-block h-1 w-7 rounded-full ${c.color}`} />
                  <p className="mt-2 text-xs font-semibold text-white">{c.label}</p>
                  <p className="text-[11px] text-slate-400">{c.sub}</p>
                </div>
              ))}
            </div>
          </div>
          {/* Soft ground shadow under the tilted mock */}
          <div
            aria-hidden
            className="mx-auto mt-6 h-5 w-3/4 rounded-[100%] bg-black/50 blur-xl transition-all duration-700"
            style={{ transform: `scaleX(${tilt.hover ? 1.06 : 0.92})` }}
          />
        </div>
      </div>

      <div className="absolute -left-2 top-14 hidden rotate-y-[18deg] sm:block md:-left-8">
        <div className="animate-float-3d">
          <FloatingBadge
            title="Inquiry #1041"
            sub="Routed to Facilities"
            icon="routed"
          />
        </div>
      </div>
      <div className="absolute -right-2 bottom-24 hidden rotate-y-[-14deg] sm:block md:-right-8">
        <div className="animate-float-3d [animation-delay:1.4s]">
          <FloatingBadge
            title="Inspection report"
            sub="Filed and resolved"
            icon="report"
          />
        </div>
      </div>
      </div>
    </div>
  );
}
