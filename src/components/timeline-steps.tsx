"use client";

import { useEffect, useRef } from "react";
import { animate, stagger } from "animejs";
import type { ReactNode } from "react";

interface Step {
  icon: ReactNode;
  step: number;
  title: string;
  text: string;
  visual: ReactNode;
}

export default function TimelineSteps({ steps }: { steps: Step[] }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const items = container.querySelectorAll<HTMLElement>(".tl-step");
    const line = container.querySelector<HTMLElement>(".tl-line-fill");
    const dots = container.querySelectorAll<HTMLElement>(".tl-dot");

    if (items.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          // Animate the connecting line
          if (line) {
            animate(line, {
              scaleY: [0, 1],
              ease: "outExpo",
              duration: 1200,
              delay: 200,
            });
          }

          // Stagger the dots
          if (dots.length > 0) {
            animate(dots, {
              scale: [0, 1],
              opacity: [0, 1],
              ease: "outExpo",
              duration: 500,
              delay: stagger(250, { start: 400 }),
            });
          }

          // Stagger the step content
          animate(items, {
            opacity: [0, 1],
            translateX: [-30, 0],
            ease: "outExpo",
            duration: 800,
            delay: stagger(250, { start: 600 }),
          });

          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} className="relative">
      {/* Vertical connecting line */}
      <div className="absolute left-[27px] top-0 bottom-0 hidden w-px md:block">
        <div className="h-full w-full bg-stone-soft" />
        <div
          className="tl-line-fill absolute inset-0 w-full bg-gradient-to-b from-gold to-emerald-light"
          style={{ transform: "scaleY(0)", transformOrigin: "top" }}
        />
      </div>

      <div className="space-y-12 md:space-y-0">
        {steps.map((s, i) => (
          <div
            key={s.step}
            className="tl-step relative flex flex-col gap-6 md:flex-row md:items-start md:gap-10"
            style={{ opacity: 0 }}
          >
            {/* Step number dot */}
            <div className="relative z-10 flex shrink-0 items-start md:w-[55px]">
              <div
                className="tl-dot flex h-[55px] w-[55px] items-center justify-center rounded-2xl bg-gradient-to-br from-gold to-gold-strong text-white shadow-lg shadow-gold/30"
                style={{ opacity: 0 }}
              >
                {s.icon}
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 pb-12 md:pb-16">
              <div className="rounded-2xl border border-stone-soft bg-white p-6 shadow-sm transition-all duration-300 hover:shadow-lg hover:shadow-gold/10 hover:border-gold/30">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-gold-strong">
                    Step {s.step}
                  </span>
                  {i < steps.length - 1 && (
                    <div className="hidden flex-1 items-center gap-2 md:flex">
                      <div className="h-px flex-1 bg-gradient-to-r from-gold/30 to-transparent" />
                      <svg width="12" height="12" viewBox="0 0 12 12" className="text-gold/40">
                        <path d="M2 6h8M7 3l3 3-3 3" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                  )}
                </div>
                <h3 className="mt-3 text-xl font-semibold text-ink">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-taupe">{s.text}</p>

                {/* Visual preview */}
                <div className="mt-4 h-32 overflow-hidden rounded-xl bg-cream/80 border border-stone-soft/50">
                  {s.visual}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
