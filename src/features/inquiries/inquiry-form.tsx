"use client";

import Link from "next/link";
import { useState } from "react";
import type { Unit } from "@/lib/types";
import { CheckIcon } from "@/components/icons";
import { btnPrimary, inputCls } from "@/components/ui";
import PhotoUpload from "@/components/photo-upload";
import { useToast } from "@/components/toast";

export default function InquiryForm({
  units,
  departments,
  onDone,
}: {
  units: Unit[];
  departments: string[];
  onDone?: () => void;
}) {
  const toast = useToast();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [referenceId, setReferenceId] = useState<string | null>(null);
  const [photos, setPhotos] = useState<string[]>([]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const form = new FormData(e.currentTarget);
    const body = {
      tenantName: form.get("tenantName"),
      tenantEmail: form.get("tenantEmail"),
      unitLabel: form.get("unitLabel"),
      title: form.get("title"),
      description: form.get("description"),
      suggestedDepartment: form.get("suggestedDepartment") || null,
      photos,
    };

    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "Failed to submit your inquiry.");
        setSaving(false);
        return;
      }

      const created = await res.json();
      setReferenceId(created.id);
      toast.success("Inquiry submitted - management has been notified.");
    } catch {
      setError("Network error - please try again.");
      setSaving(false);
    }
  }

  if (referenceId) {
    return (
      <div className="py-8 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
          <CheckIcon width={26} height={26} />
        </span>
        <h2 className="mt-4 text-xl font-semibold text-ink">
          Inquiry submitted
        </h2>
        <p className="mx-auto mt-2 max-w-sm text-sm text-taupe">
          Thanks! Management has received your inquiry. Keep this reference in
          case you need to follow up:
        </p>
        <p className="mt-4 inline-block rounded-lg bg-sand px-4 py-2 font-mono text-sm font-semibold text-ink">
          {referenceId}
        </p>
        <p className="mt-4 text-xs text-taupe">
          You&apos;ll be notified by email at the address you provided once a
          department is assigned.
        </p>
        <div className="mt-5 flex justify-center">
          {onDone ? (
            <button onClick={onDone} className={btnPrimary}>
              Done
            </button>
          ) : (
            <Link
              href="/"
              className="inline-flex items-center justify-center rounded-lg border border-stone-soft bg-white px-5 py-2 text-sm font-medium text-taupe transition-colors hover:border-gold/50 hover:text-ink"
            >
              Back to home
            </Link>
          )}
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <label className="block text-sm font-medium text-ink/80">
          Full name
          <input
            name="tenantName"
            required
            placeholder="Jane Smith"
            className={`mt-1 ${inputCls}`}
          />
        </label>
        <label className="block text-sm font-medium text-ink/80">
          Email
          <input
            name="tenantEmail"
            type="email"
            required
            placeholder="jane@example.com"
            className={`mt-1 ${inputCls}`}
          />
        </label>
        <label className="block text-sm font-medium text-ink/80 sm:col-span-2">
          Your unit
          <select name="unitLabel" required className={`mt-1 ${inputCls}`}>
            <option value="">Select your unit…</option>
            {units.map((u) => (
              <option key={u.id} value={u.number}>
                Unit {u.number} · Building {u.building} ({u.type})
              </option>
            ))}
            <option value="Other">Other / Common area</option>
          </select>
        </label>
      </div>
      <label className="block text-sm font-medium text-ink/80 sm:col-span-2">
        Department (optional)
        <select
          name="suggestedDepartment"
          defaultValue=""
          className={`mt-1 ${inputCls}`}
        >
          <option value="">Not sure - let management decide</option>
          {departments.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
        <span className="mt-1 block text-xs text-taupe/60">
          A suggestion only - management routes it to the right team.
        </span>
      </label>
      <label className="block text-sm font-medium text-ink/80 sm:col-span-2">
        What&apos;s the problem?
        <input
          name="title"
          required
          placeholder="e.g. Water leaking from the bathroom ceiling"
          className={`mt-1 ${inputCls}`}
        />
      </label>
      <label className="block text-sm font-medium text-ink/80">
        Describe the issue
        <textarea
          name="description"
          required
          rows={4}
          placeholder="When did it start? How severe is it? Anything management should know before sending someone over?"
          className={`mt-1 ${inputCls}`}
        />
      </label>
      <div>
        <span className="block text-sm font-medium text-ink/80">Photos</span>
        <div className="mt-1">
          <PhotoUpload photos={photos} onChange={setPhotos} />
        </div>
      </div>
      {error && <p className="text-sm text-rose-600">{error}</p>}
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={saving} className={btnPrimary}>
          {saving ? "Submitting…" : "Send inquiry"}
        </button>
        <p className="text-xs text-taupe/70">
          Management typically responds within one business day.
        </p>
      </div>
    </form>
  );
}
