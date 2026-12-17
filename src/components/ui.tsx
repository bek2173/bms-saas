import type { ReactNode } from "react";
import type { InquiryStatus, MaintenanceStatus } from "@/lib/types";

// Shared design tokens used across pages (management palette)
export const inputCls =
  "w-full rounded-lg border border-stone-soft bg-white px-3 py-2 text-sm text-ink placeholder:text-taupe/50 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/25";

export const btnPrimary =
  "inline-flex items-center justify-center gap-1.5 rounded-lg bg-gradient-to-b from-gold to-gold-strong px-4 py-2 text-sm font-semibold text-[#ffffff] shadow-sm shadow-gold-strong/30 transition-all hover:brightness-110 disabled:opacity-50 disabled:shadow-none";

export const btnGhost =
  "inline-flex items-center justify-center gap-1.5 rounded-lg border border-stone-soft bg-white px-4 py-2 text-sm font-medium text-taupe transition-colors hover:border-gold/50 hover:text-ink";

export const btnSmall =
  "rounded-md px-3 py-1 text-xs font-medium transition-colors disabled:opacity-50";

export function Card({
  title,
  children,
  action,
}: {
  title?: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-stone-soft bg-white shadow-sm">
      {(title || action) && (
        <header className="flex items-center justify-between border-b border-sand px-5 py-4">
          {title && <h2 className="text-sm font-semibold text-ink">{title}</h2>}
          {action}
        </header>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}

export function StatCard({
  label,
  value,
  hint,
  accent = "bg-gold",
}: {
  label: string;
  value: string | number;
  hint?: string;
  accent?: string;
}) {
  return (
    <div className="rounded-2xl border border-stone-soft bg-white p-5 shadow-sm">
      <p className="text-sm text-taupe">{label}</p>
      <p className="mt-1 text-2xl font-semibold tracking-tight text-ink">{value}</p>
      {hint && <p className="mt-1 text-xs text-taupe/70">{hint}</p>}
      <div className={`mt-3 h-1 w-8 rounded-full ${accent}`} />
    </div>
  );
}

const statusStyles: Record<MaintenanceStatus, string> = {
  open: "bg-amber-100 text-amber-800",
  in_progress: "bg-sky-100 text-sky-800",
  awaiting_department: "bg-cyan-100 text-cyan-800",
  awaiting_approval: "bg-orange-100 text-orange-700",
  resolved: "bg-emerald-100 text-emerald-800",
  closed: "bg-sand text-taupe",
};

export function StatusBadge({ status }: { status: MaintenanceStatus }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${statusStyles[status]}`}
    >
      {status.replace("_", " ")}
    </span>
  );
}

const inquiryStatusStyles: Record<InquiryStatus, string> = {
  submitted: "bg-amber-50 text-amber-700",
  assigned: "bg-cyan-50 text-cyan-700",
  inspecting: "bg-sky-50 text-sky-700",
  report_submitted: "bg-teal-50 text-teal-700",
  awaiting_approval: "bg-orange-50 text-orange-700",
  resolved: "bg-emerald-50 text-emerald-700",
};

export function InquiryStatusBadge({ status }: { status: InquiryStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${inquiryStatusStyles[status]}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {status.replace("_", " ")}
    </span>
  );
}

export function formatMoney(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(iso: string | null): string {
  if (!iso) return "-";
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
