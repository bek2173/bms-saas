"use client";

import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  INSPECTION_CATEGORIES,
  INSPECTION_RESULTS,
  type RoutineInspection,
} from "@/lib/types";
import {
  Card,
  btnGhost,
  btnPrimary,
  formatDate,
  inputCls,
} from "@/components/ui";
import { selectCls } from "@/components/data-toolbar";
import DetailModal, { DetailRow } from "@/components/detail-modal";
import { downloadCsv } from "@/lib/csv";
import { apiSend } from "@/lib/api";
import { qk, useDepartments, useInspections } from "@/lib/queries";
import { EyeIcon, TrashIcon, CameraIcon } from "@/components/icons";
import { useDropzone } from "react-dropzone";
import DateRangeFilter, { type DateRange, getPresetRange, isDateInRange } from "@/components/date-range-filter";
import { useToast } from "@/components/toast";
import type { Session } from "@/lib/auth";

const RESULT_STYLES: Record<RoutineInspection["outcome"], string> = {
  passed: "bg-emerald-100 text-emerald-800",
  needs_attention: "bg-amber-100 text-amber-800",
  failed: "bg-rose-100 text-rose-700",
};

type ResultFilter = RoutineInspection["outcome"] | "all";

export default function InspectionsView({ user }: { user: Session }) {
  const toast = useToast();
  const queryClient = useQueryClient();
  const { data: allRecords = [], isLoading } = useInspections();
  const { data: departments = [] } = useDepartments();

  const isSuperAdmin = user.role === "super_admin";
  const canDelete = isSuperAdmin || user.role === "department_manager";

  const records = useMemo(() => {
    if (isSuperAdmin) return allRecords;
    return allRecords.filter((r) => r.department === user.department);
  }, [allRecords, isSuperAdmin, user.department]);

  const [query, setQuery] = useState("");
  const [resultFilter, setResultFilter] = useState<ResultFilter>("all");
  const [deptFilter, setDeptFilter] = useState("all");
  const [dateRange, setDateRange] = useState<DateRange>(() => getPresetRange("today"));
  const [showForm, setShowForm] = useState(false);
  const [viewing, setViewing] = useState<RoutineInspection | null>(null);

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: qk.inspections });

  const remove = useMutation({
    mutationFn: (id: string) =>
      apiSend<RoutineInspection>(`/api/inspections/${id}`, "DELETE"),
    onSuccess: () => {
      toast.success("Inspection report deleted.");
      invalidate();
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const sorted = [...records].sort((a, b) => b.date.localeCompare(a.date));
    const byResult =
      resultFilter === "all"
        ? sorted
        : sorted.filter((r) => r.outcome === resultFilter);
    const byDept =
      deptFilter === "all"
        ? byResult
        : byResult.filter((r) => r.department === deptFilter);
    const byDate = byDept.filter((r) => isDateInRange(r.date, dateRange));
    if (!q) return byDate;
    return byDate.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.findings.toLowerCase().includes(q) ||
        r.inspector.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q) ||
        r.department.toLowerCase().includes(q)
    );
  }, [records, query, resultFilter, deptFilter, dateRange]);

  const resetFilters = () => {
    setQuery("");
    setResultFilter("all");
    setDeptFilter("all");
    setDateRange(getPresetRange("today"));
  };

  function exportCsv() {
    downloadCsv(
      "inspection-reports.csv",
      ["id", "department", "title", "category", "date", "inspector", "outcome", "findings"],
      visible.map((r) => [
        r.id,
        r.department,
        r.title,
        r.category,
        r.date,
        r.inspector,
        r.outcome,
        r.findings,
      ])
    );
  }

  if (isLoading) {
    return <p className="py-8 text-center text-sm text-taupe/70">Loading inspections…</p>;
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            Inspection reports
          </h1>
          <p className="mt-1 text-sm text-taupe">
            Routine checks each department logs - fire safety, elevators, plumbing, electrical…
          </p>
        </div>
        <button onClick={() => setShowForm((v) => !v)} className={btnPrimary}>
          {showForm ? "Close" : "File inspection"}
        </button>
      </div>

      {showForm && (
        <AddInspectionForm
          user={user}
          departments={departments.map((d) => d.name)}
          onClose={() => setShowForm(false)}
        />
      )}

      <div className="mb-4 flex flex-wrap gap-2">
        {(["all", ...INSPECTION_RESULTS] as ResultFilter[]).map((f) => (
          <button
            key={f}
            onClick={() => setResultFilter(f)}
            className={`rounded-full px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
              resultFilter === f
                ? "bg-ink text-gold-light"
                : "bg-white text-taupe ring-1 ring-stone-soft hover:bg-sand/60"
            }`}
          >
            {f.replace("_", " ")}
          </button>
        ))}
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search inspections, inspectors, findings…"
          className={`${inputCls} max-w-xs`}
        />
        {isSuperAdmin && (
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className={selectCls}
            aria-label="Filter by department"
          >
            <option value="all">All departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.name}>
                {d.name}
              </option>
            ))}
          </select>
        )}
        <button onClick={exportCsv} className={btnGhost}>
          Export CSV
        </button>
        <button
          onClick={resetFilters}
          className="rounded-lg border border-rose-200 bg-white px-3 py-2 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-50"
        >
          Reset filters
        </button>
      </div>

      <div className="mb-4">
        <DateRangeFilter value={dateRange} onChange={setDateRange} />
      </div>

      {visible.length === 0 ? (
        <Card>
          <p className="py-6 text-center text-sm text-taupe/70">
            No inspection reports match. File your first routine inspection above.
          </p>
        </Card>
      ) : (
        <ul className="divide-y divide-sand rounded-2xl border border-stone-soft bg-white shadow-sm">
          {visible.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center gap-3 px-5 py-4">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium text-ink">{r.title}</span>
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${RESULT_STYLES[r.outcome]}`}
                  >
                    {r.outcome.replace("_", " ")}
                  </span>
                  <span className="rounded-full bg-sand px-2 py-0.5 text-[11px] font-medium text-taupe">
                    {r.department}
                  </span>
                </div>
                <p className="mt-1 text-xs text-taupe/70">
                  {r.category} · {r.inspector} · {formatDate(r.date)}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setViewing(r)}
                  className="inline-flex items-center gap-1 rounded-md border border-stone-soft px-2 py-1 text-xs font-medium text-taupe transition-colors hover:border-gold/50 hover:text-ink"
                >
                  <EyeIcon width={12} height={12} />
                  View
                </button>
                {canDelete && (
                  <button
                    onClick={() => {
                      if (window.confirm(`Delete inspection "${r.title}"?`)) {
                        remove.mutate(r.id);
                      }
                    }}
                    className="inline-flex items-center gap-1 rounded-md border border-stone-soft px-2 py-1 text-xs font-medium text-taupe transition-colors hover:border-rose-300 hover:text-rose-600"
                    aria-label={`Delete ${r.title}`}
                  >
                    <TrashIcon width={12} height={12} />
                    Delete
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {viewing && (
        <DetailModal
          title={viewing.title}
          subtitle={`${viewing.id} · ${viewing.department}`}
          onClose={() => setViewing(null)}
        >
          <div className="grid grid-cols-2 gap-x-6">
            <DetailRow label="Category">{viewing.category}</DetailRow>
            <DetailRow label="Date">{formatDate(viewing.date)}</DetailRow>
            <DetailRow label="Inspector">{viewing.inspector}</DetailRow>
            <DetailRow label="Outcome">
              <span
                className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${RESULT_STYLES[viewing.outcome]}`}
              >
                {viewing.outcome.replace("_", " ")}
              </span>
            </DetailRow>
          </div>
          <DetailRow label="Findings">
            <p className="leading-relaxed text-taupe">{viewing.findings}</p>
          </DetailRow>
          {viewing.photos && viewing.photos.length > 0 && (
            <DetailRow label="Photos">
              <div className="flex flex-wrap gap-2">
                {viewing.photos.map((src, i) => (
                  <a key={i} href={src} target="_blank" rel="noopener noreferrer" className="block h-20 w-20 overflow-hidden rounded-lg border border-stone-soft">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt="Inspection photo" className="h-full w-full object-cover" />
                  </a>
                ))}
              </div>
            </DetailRow>
          )}
        </DetailModal>
      )}
    </div>
  );
}

function AddInspectionForm({
  user,
  departments,
  onClose,
}: {
  user: Session;
  departments: string[];
  onClose: () => void;
}) {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const [photos, setPhotos] = useState<string[]>([]);
  const isSuperAdmin = user.role === "super_admin";

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { "image/*": [".jpeg", ".jpg", ".png", ".webp"] },
    maxFiles: 4,
    maxSize: 3 * 1024 * 1024,
    onDrop: (accepted) => {
      for (const file of accepted) {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === "string") {
            setPhotos((prev) => [...prev, String(reader.result)].slice(0, 4));
          }
        };
        reader.readAsDataURL(file);
      }
    },
  });

  const create = useMutation({
    mutationFn: (body: Record<string, unknown>) =>
      apiSend<RoutineInspection>("/api/inspections", "POST", body),
    onSuccess: () => {
      toast.success("Inspection report filed.");
      queryClient.invalidateQueries({ queryKey: qk.inspections });
      onClose();
    },
    onError: (err: Error) => setError(err.message),
  });

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = new FormData(e.currentTarget);
    create.mutate({
      department: isSuperAdmin ? form.get("department") : user.department,
      title: form.get("title"),
      category: form.get("category"),
      date: form.get("date"),
      inspector: form.get("inspector"),
      outcome: form.get("outcome"),
      findings: form.get("findings"),
      photos,
    });
  }

  return (
    <form
      onSubmit={submit}
      className="mb-6 rounded-2xl border border-gold/30 bg-sand/50 p-5"
    >
      <h3 className="mb-4 text-sm font-semibold text-ink">File an inspection report</h3>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {isSuperAdmin && (
          <label className="text-xs font-medium text-taupe">
            Department
            <select name="department" required className={inputCls} defaultValue="">
              <option value="" disabled>
                Select department…
              </option>
              {departments.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </label>
        )}
        <label className="text-xs font-medium text-taupe">
          Title
          <input
            name="title"
            required
            className={inputCls}
            placeholder="Monthly fire safety check"
          />
        </label>
        <label className="text-xs font-medium text-taupe">
          Category
          <select name="category" required className={inputCls} defaultValue="">
            <option value="" disabled>
              Select category…
            </option>
            {INSPECTION_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs font-medium text-taupe">
          Date
          <input name="date" type="date" required className={inputCls} defaultValue={new Date().toISOString().slice(0, 10)} />
        </label>
        <label className="text-xs font-medium text-taupe">
          Inspector
          <input name="inspector" required className={inputCls} defaultValue={user.name} />
        </label>
        <label className="text-xs font-medium text-taupe">
          Outcome
          <select name="outcome" required className={inputCls} defaultValue="">
            <option value="" disabled>
              Select outcome…
            </option>
            {INSPECTION_RESULTS.map((o) => (
              <option key={o} value={o}>
                {o.replace("_", " ").replace(/^\w/, (c) => c.toUpperCase())}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className="mt-3 block text-xs font-medium text-taupe">
        Findings
        <textarea
          name="findings"
          required
          rows={3}
          className={`mt-1 ${inputCls}`}
          placeholder="What was checked, what was found, and what was done…"
        />
      </label>

      {/* Photo upload */}
      <div className="mt-3">
        <p className="mb-1 text-xs font-medium text-taupe">Photos (optional)</p>
        <div
          {...getRootProps()}
          className={`cursor-pointer rounded-lg border-2 border-dashed p-4 text-center transition-colors ${
            isDragActive ? "border-emerald-400 bg-emerald-50" : "border-stone-soft hover:border-gold/50"
          }`}
        >
          <input {...getInputProps()} />
          <CameraIcon className="mx-auto h-6 w-6 text-taupe/50" />
          <p className="mt-1 text-xs text-taupe/70">
            {isDragActive ? "Drop photos here…" : "Drag & drop or click to attach photos (max 4, 3MB each)"}
          </p>
        </div>
        {photos.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-2">
            {photos.map((src, i) => (
              <div key={i} className="relative h-16 w-16 overflow-hidden rounded-lg border border-stone-soft">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" className="h-full w-full object-cover" />
                <button
                  type="button"
                  onClick={() => setPhotos((prev) => prev.filter((_, j) => j !== i))}
                  className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] text-white"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {error && <p className="mt-3 text-sm text-rose-600">{error}</p>}
      <div className="mt-4 flex gap-2">
        <button type="submit" disabled={create.isPending} className={btnPrimary}>
          {create.isPending ? "Filing…" : "File report"}
        </button>
        <button type="button" onClick={onClose} className={btnGhost}>
          Cancel
        </button>
      </div>
    </form>
  );
}
