"use client";

import { useEffect, useRef } from "react";
import { animate, stagger } from "animejs";
import type { ReactNode } from "react";
import FlipCard from "./flip-card";
import { ArrowRightIcon, CheckIcon } from "./icons";

interface FeatureItem {
  icon: ReactNode;
  title: string;
  text: string;
  accent: string;
  visual: ReactNode;
  details: string[];
}

export default function FeatureShowcase({ features }: { features: FeatureItem[] }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = ref.current;
    if (!container) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const cards = container.querySelectorAll<HTMLElement>(".f-card");
    if (cards.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          animate(cards, {
            opacity: [0, 1],
            translateY: [40, 0],
            scale: [0.95, 1],
            ease: "outExpo",
            duration: 800,
            delay: stagger(100),
          });
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {features.map((f) => (
        <div key={f.title} className="f-card" style={{ opacity: 0, height: "320px" }}>
          <FlipCard
            className="h-full"
            front={
              <div className="group relative h-full overflow-hidden rounded-2xl border border-stone-soft bg-white p-6 shadow-sm transition-shadow duration-300 hover:shadow-xl hover:shadow-gold/10">
                {/* Glow effect */}
                <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-gold/10 blur-3xl opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

                <div className="relative">
                  <span className={`inline-flex h-12 w-12 items-center justify-center rounded-xl ${f.accent} transition-transform duration-300 group-hover:scale-110`}>
                    {f.icon}
                  </span>
                  <h3 className="mt-4 text-lg font-semibold text-ink">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-taupe">{f.text}</p>

                  {/* Mini visual preview */}
                  <div className="mt-4 h-24 overflow-hidden rounded-xl bg-sand/60 transition-all duration-500">
                    {f.visual}
                  </div>

                  {/* Flip hint */}
                  <div className="absolute bottom-0 right-0 flex items-center gap-1 text-[10px] font-medium text-taupe/40 transition-colors group-hover:text-gold/60">
                    <span>Flip for details</span>
                    <svg width="12" height="12" viewBox="0 0 12 12" className="transition-transform group-hover:rotate-180">
                      <path d="M3 5h6M6 2l3 3-3 3" stroke="currentColor" strokeWidth="1.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                </div>
              </div>
            }
            back={
              <div className="flex h-full flex-col rounded-2xl border border-gold/30 bg-gradient-to-br from-ink to-ink-soft p-6 text-white shadow-xl shadow-ink/20">
                <span className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${f.accent} opacity-80`}>
                  {f.icon}
                </span>
                <h3 className="mt-3 text-lg font-bold">{f.title}</h3>
                <p className="mt-1 text-xs text-slate-400">How it works in Building OS</p>

                <ul className="mt-4 flex-1 space-y-2">
                  {f.details.map((detail, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-slate-200">
                      <CheckIcon width={14} height={14} className="mt-0.5 shrink-0 text-emerald-light" />
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-gold-light">
                  <span>Explore in demo</span>
                  <ArrowRightIcon width={12} height={12} />
                </div>
              </div>
            }
          />
        </div>
      ))}
    </div>
  );
}
