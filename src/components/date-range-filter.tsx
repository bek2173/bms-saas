"use client";

import { inputCls } from "@/components/ui";

export type DatePreset = "today" | "week" | "month" | "all" | "custom";

export interface DateRange {
  preset: DatePreset;
  from: string | null; // YYYY-MM-DD or null for all
  to: string | null;   // YYYY-MM-DD or null for all
}

const PRESETS: Array<{ value: DatePreset; label: string }> = [
  { value: "today", label: "Today" },
  { value: "week", label: "This week" },
  { value: "month", label: "This month" },
  { value: "all", label: "All time" },
];

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

function startOfWeek(): string {
  const d = new Date();
  const day = d.getDay();
  d.setDate(d.getDate() - day);
  return d.toISOString().slice(0, 10);
}

function startOfMonth(): string {
  return new Date(new Date().getFullYear(), new Date().getMonth(), 1)
    .toISOString()
    .slice(0, 10);
}

export function getPresetRange(preset: DatePreset): DateRange {
  switch (preset) {
    case "today":
      return { preset, from: todayStr(), to: todayStr() };
    case "week":
      return { preset, from: startOfWeek(), to: todayStr() };
    case "month":
      return { preset, from: startOfMonth(), to: todayStr() };
    case "custom":
      return { preset, from: null, to: null };
    default:
      return { preset: "all" as DatePreset, from: null, to: null };
  }
}

/** Returns true if the given date string (ISO or YYYY-MM-DD) falls within the range. */
export function isDateInRange(dateStr: string, range: DateRange): boolean {
  if (range.preset === "all") return true;
  const day = dateStr.slice(0, 10); // extract YYYY-MM-DD
  if (range.from && day < range.from) return false;
  if (range.to && day > range.to) return false;
  return true;
}

export default function DateRangeFilter({
  value,
  onChange,
}: {
  value: DateRange;
  onChange: (range: DateRange) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs font-medium text-taupe">Date:</span>
      {PRESETS.map((p) => (
        <button
          key={p.value}
          onClick={() => {
            const r = getPresetRange(p.value);
            onChange(r);
          }}
          className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
            value.preset === p.value
              ? "bg-ink text-gold-light"
              : "bg-white text-taupe ring-1 ring-stone-soft hover:bg-sand/60"
          }`}
        >
          {p.label}
        </button>
      ))}
      <div className="flex items-center gap-1.5">
        <input
          type="date"
          value={value.from ?? ""}
          onChange={(e) => {
            const from = e.target.value || null;
            onChange({
              preset: "custom",
              from,
              to: value.to,
            });
          }}
          className={`${inputCls} !w-auto !py-1 !text-xs`}
          aria-label="From date"
        />
        <span className="text-xs text-taupe">–</span>
        <input
          type="date"
          value={value.to ?? ""}
          onChange={(e) => {
            const to = e.target.value || null;
            onChange({
              preset: "custom",
              from: value.from,
              to,
            });
          }}
          className={`${inputCls} !w-auto !py-1 !text-xs`}
          aria-label="To date"
        />
      </div>
    </div>
  );
}
