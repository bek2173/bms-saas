import Link from "next/link";
import { getDepartments, getUnits } from "@/lib/db";
import InquiryForm from "@/features/inquiries/inquiry-form";
import { BuildingIcon } from "@/components/icons";

export const dynamic = "force-dynamic";

export default function InquiryPage() {
  const units = getUnits();
  const departments = getDepartments().map((d) => d.name);

  return (
    <div className="min-h-screen bg-gradient-to-b from-sand via-cream to-cream">
      <header className="mx-auto flex max-w-3xl items-center justify-between px-6 py-6">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-deep to-emerald-light text-gold-light">
            <BuildingIcon width={16} height={16} />
          </span>
          <span className="text-sm font-semibold text-ink">Building OS</span>
        </Link>
        <Link
          href="/"
          className="text-sm font-medium text-taupe hover:text-ink"
        >
          ← Back to home
        </Link>
      </header>

      <main className="mx-auto max-w-3xl px-6 pb-20">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-gold/15 px-3 py-1 text-xs font-semibold text-gold-strong">
            Tenant support
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-ink">
            Report an issue to management
          </h1>
          <p className="mx-auto mt-2 max-w-lg text-sm text-taupe">
            Describe the problem you&apos;re facing in your unit or the building.
            Management will assign the right department, and an inspector will
            follow up with a report.
          </p>
        </div>

        <div className="mt-8 rounded-2xl border border-gold/20 bg-white p-6 shadow-xl shadow-gold/10 sm:p-8">
          <InquiryForm units={units} departments={departments} />
        </div>
      </main>
    </div>
  );
}
