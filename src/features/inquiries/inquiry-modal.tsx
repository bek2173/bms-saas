"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import type { Unit } from "@/lib/types";
import InquiryForm from "@/features/inquiries/inquiry-form";
import { BuildingIcon } from "@/components/icons";

export default function InquiryModal({
  units,
  departments,
}: {
  units: Unit[];
  departments: string[];
}) {
  const router = useRouter();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") router.back();
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [router]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/70 p-4 backdrop-blur-sm sm:items-center sm:p-6"
      onClick={() => router.back()}
      role="dialog"
      aria-modal="true"
      aria-label="Report an issue"
    >
      <div
        className="animate-modal-in relative my-8 w-full max-w-xl rounded-3xl border border-gold/30 bg-white shadow-2xl shadow-ink/40"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-sand px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-deep to-emerald-light text-gold-light">
              <BuildingIcon width={15} height={15} />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-ink">Report an issue</h2>
              <p className="text-xs text-taupe">Tenant support</p>
            </div>
          </div>
          <button
            onClick={() => router.back()}
            className="flex h-8 w-8 items-center justify-center rounded-full text-taupe transition-colors hover:bg-sand hover:text-ink"
            aria-label="Close"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" width={16} height={16} aria-hidden>
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="px-6 py-5">
          <InquiryForm
            units={units}
            departments={departments}
            onDone={() => router.back()}
          />
        </div>
      </div>
    </div>
  );
}
