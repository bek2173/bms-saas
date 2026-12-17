"use client";

import { useEffect, useRef } from "react";
import { animate, stagger } from "animejs";

interface ComparisonRow {
  label: string;
  oldWay: string;
  newWay: string;
  oldGood?: boolean;
  newGood?: boolean;
}

const rows: ComparisonRow[] = [
  {
    label: "Tenant reports an issue",
    oldWay: "Sends a WhatsApp message that gets buried in 200 unread chats",
    newWay: "Submits via a web form with photos and gets a reference number instantly",
  },
  {
    label: "Tracking status",
    oldWay: "Asks around the office: 'Did anyone fix that leak in 4B?'",
    newWay: "Dashboard shows every inquiry's status, assignee, and timeline",
  },
  {
    label: "Assigning work",
    oldWay: "Forwards the message to whoever is nearby",
    newWay: "Routes to the right department with one click — workload visible",
  },
  {
    label: "Inspection after fix",
    oldWay: "A handwritten note on a clipboard, if anything",
    newWay: "Digital checklist: pass/fail per department, photos on failures",
  },
  {
    label: "Monthly billing",
    oldWay: "Excel spreadsheet emailed to each tenant individually",
    newWay: "Collection dashboard with charts, payment tracking, CSV export",
  },
  {
    label: "Data security",
    oldWay: "Passwords in plaintext, no access control, who knows where data goes",
    newWay: "HMAC sessions, scrypt hashing, rate limiting, zero tracking",
  },
];

export default function ComparisonSection() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const rows = el.querySelectorAll<HTMLElement>(".cmp-row");
    const header = el.querySelector<HTMLElement>(".cmp-header");

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          if (header) {
            animate(header, {
              opacity: [0, 1],
              translateY: [20, 0],
              ease: "outExpo",
              duration: 700,
            });
          }
          animate(rows, {
            opacity: [0, 1],
            translateX: [-20, 0],
            ease: "outExpo",
            duration: 600,
            delay: stagger(80, { start: 200 }),
          });
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="overflow-x-auto">
      <div className="cmp-header mb-6" style={{ opacity: 0 }}>
        <div className="flex items-center gap-4 text-sm font-semibold">
          <div className="flex-1" />
          <div className="w-[45%] text-center text-rose-500/80">The old way</div>
          <div className="w-[45%] text-center text-emerald-deep">Building OS</div>
        </div>
      </div>

      <div className="space-y-3">
        {rows.map((r, i) => (
          <div
            key={i}
            className="cmp-row flex items-stretch gap-4 rounded-xl border border-stone-soft bg-white p-4 transition-colors hover:shadow-md"
            style={{ opacity: 0 }}
          >
            {/* Label */}
            <div className="flex w-[10%] shrink-0 items-center">
              <span className="text-sm font-semibold text-ink">{r.label}</span>
            </div>

            {/* Old way */}
            <div className="flex w-[45%] items-center gap-3 rounded-lg bg-rose-50/60 px-4 py-3">
              <span className="shrink-0 text-lg opacity-60">✗</span>
              <p className="text-sm leading-relaxed text-taupe">{r.oldWay}</p>
            </div>

            {/* New way */}
            <div className="flex w-[45%] items-center gap-3 rounded-lg bg-emerald-50/60 px-4 py-3">
              <span className="shrink-0 text-lg text-emerald-deep">✓</span>
              <p className="text-sm leading-relaxed text-ink">{r.newWay}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
