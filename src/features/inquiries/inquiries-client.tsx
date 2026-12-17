"use client";

import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  INQUIRY_STATUSES,
  INSPECTION_OUTCOMES,
  type Inquiry,
  type InquiryStatus,
} from "@/lib/types";
import { InquiryStatusBadge, btnGhost, btnPrimary, inputCls } from "@/components/ui";
import { CameraIcon, DownloadIcon, SearchIcon, TrashIcon } from "@/components/icons";
import DateRangeFilter, { type DateRange, getPresetRange, isDateInRange } from "@/components/date-range-filter";
import { useToast } from "@/components/toast";
import { downloadCsv } from "@/lib/csv";
import { apiSend } from "@/lib/api";
import { qk, useDepartments, useInquiries, useUsers } from "@/lib/queries";
import type { Session } from "@/lib/auth";

type Filter = InquiryStatus | "all";

export default function InquiriesClient({
  user,
}: {
  user: Session;
}) {
  const toast = useToast();
  const queryClient = useQueryClient();
  const { data: allInquiries = [], isLoading } = useInquiries();
  const { data: departmentRecords = [] } = useDepartments();

  const departments = useMemo(
    () => departmentRecords.map((d) => d.name),
    [departmentRecords]
  );

  const isSuperAdmin = user.role === "super_admin";
  const isManager = user.role === "department_manager";
  const isWorker = user.role === "department_worker";

  const inquiries = useMemo(() => {
    if (user.role !== "super_admin") {
      return allInquiries.filter((i) => i.department === user.department);
    }
    return allInquiries;
  }, [allInquiries, user]);

  const [filter, setFilter] = useState<Filter>("all");
  const [deptFilter, setDeptFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [dateRange, setDateRange] = useState<DateRange>(() => getPresetRange("today"));
  const [reportFor, setReportFor] = useState<string | null>(null);

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: qk.inquiries });
    queryClient.invalidateQueries({ queryKey: qk.departments });
  };

  const patch = useMutation({
    mutationFn: (body: object) => apiSend<Inquiry>("/api/inquiries", "PATCH", body),
    onSuccess: () => {
      toast.success("Inquiry updated.");
      invalidate();
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const remove = useMutation({
    mutationFn: (id: string) => apiSend<Inquiry>(`/api/inquiries/${id}`, "DELETE"),
    onSuccess: () => {
      toast.success("Inquiry deleted.");
      invalidate();
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: inquiries.length };
    for (const i of inquiries) c[i.status] = (c[i.status] ?? 0) + 1;
    return c;
  }, [inquiries]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const sorted = [...inquiries].sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    );
    const byDept =
      deptFilter === "all"
        ? sorted
        : sorted.filter((i) => i.department === deptFilter);
    const byStatus =
      filter === "all" ? byDept : byDept.filter((i) => i.status === filter);
    const byDate = byStatus.filter((i) => isDateInRange(i.createdAt, dateRange));
    if (!q) return byDate;
    return byDate.filter(
      (i) =>
        i.title.toLowerCase().includes(q) ||
        i.description.toLowerCase().includes(q) ||
        i.tenantName.toLowerCase().includes(q) ||
        i.tenantEmail.toLowerCase().includes(q) ||
        i.unitLabel.toLowerCase().includes(q) ||
        i.department.toLowerCase().includes(q) ||
        (i.suggestedDepartment ?? "").toLowerCase().includes(q)
    );
  }, [inquiries, filter, deptFilter, query, dateRange]);

  const resetFilters = () => {
    setQuery("");
    setFilter("all");
    setDeptFilter("all");
    setDateRange(getPresetRange("today"));
  };

  function exportCsv() {
    const header = ["id", "tenant", "email", "unit", "title", "status", "department", "created"];
    const rows = visible.map((i) => [
      i.id,
      i.tenantName,
      i.tenantEmail,
      i.unitLabel,
      i.title,
      i.status,
      i.department,
      i.createdAt,
    ]);
    downloadCsv("inquiries.csv", header, rows);
  }

  if (isLoading) {
    return <p className="py-6 text-sm text-taupe/70">Loading inquiries…</p>;
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative min-w-52 flex-1">
          <SearchIcon
            width={15}
            height={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-taupe/60"
          />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search inquiries, tenants, units…"
            className={`${inputCls} pl-9`}
          />
        </div>
        {isSuperAdmin && (
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="rounded-lg border border-stone-soft bg-white px-3 py-2 text-sm text-ink focus:border-gold focus:outline-none"
            aria-label="Filter by department"
          >
            <option value="all">All departments</option>
            {departments.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
            <option value="unassigned">Unassigned</option>
          </select>
        )}
        <button onClick={exportCsv} className={btnGhost}>
          <DownloadIcon width={15} height={15} />
          Export CSV
        </button>
        <button
          onClick={resetFilters}
          className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-4 py-2 text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" width={14} height={14} aria-hidden>
            <path d="M3 12a9 9 0 1 0 3-6.7" />
            <path d="M3 4v5h5" />
          </svg>
          Reset filters
        </button>
      </div>

      <div className="mb-4">
        <DateRangeFilter value={dateRange} onChange={setDateRange} />
      </div>

      <div className="mb-5 flex flex-wrap gap-2">
        {(["all", ...INQUIRY_STATUSES] as Filter[]).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-full px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
              filter === f
                ? "bg-ink text-gold-light"
                : "bg-white text-taupe ring-1 ring-stone-soft hover:bg-sand/60"
            }`}
          >
            {f.replace("_", " ")} · {counts[f] ?? 0}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <p className="py-8 text-center text-sm text-taupe/70">
          No inquiries here yet.
        </p>
      ) : (
        <div className="space-y-4">
          {visible.map((inquiry) => (
            <InquiryCard
              key={inquiry.id}
              inquiry={inquiry}
              departments={departments}
              user={user}
              isSuperAdmin={isSuperAdmin}
              isManager={isManager}
              isWorker={isWorker}
              reportOpen={reportFor === inquiry.id}
              onToggleReport={() =>
                setReportFor((cur) => (cur === inquiry.id ? null : inquiry.id))
              }
              onPatch={(body) => patch.mutate(body)}
              patching={patch.isPending}
              onDelete={() => {
                if (window.confirm(`Delete inquiry "${inquiry.title}"?`)) {
                  remove.mutate(inquiry.id);
                }
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function InquiryCard({
  inquiry,
  departments,
  user,
  isSuperAdmin,
  isManager,
  isWorker,
  reportOpen,
  onToggleReport,
  onPatch,
  patching,
  onDelete,
}: {
  inquiry: Inquiry;
  departments: string[];
  user: Session;
  isSuperAdmin: boolean;
  isManager: boolean;
  isWorker: boolean;
  reportOpen: boolean;
  onToggleReport: () => void;
  onPatch: (body: object) => void;
  patching: boolean;
  onDelete: () => void;
}) {
  const { id, status, department, report } = inquiry;
  const [departmentVal, setDepartmentVal] = useState(
    department === "unassigned" ? "" : department
  );
  const { data: teamUsers = [] } = useUsers(user.department ?? undefined);

  const workers = useMemo(
    () => teamUsers.filter((u) => u.role === "department_worker"),
    [teamUsers]
  );
  const workerName = useMemo(() => {
    const w = teamUsers.find((u) => u.id === inquiry.assigneeId);
    return w?.name ?? null;
  }, [teamUsers, inquiry.assigneeId]);

  const isAssignedWorker = isWorker && inquiry.assigneeId === user.id;
  const canAssignDept = isSuperAdmin && status === "submitted";
  const canAssignWorker =
    (isManager || isSuperAdmin) &&
    department !== "unassigned" &&
    (status === "assigned" || status === "inspecting") &&
    workers.length > 0;
  const canDispatch =
    status === "assigned" &&
    ((isManager && department === user.department) ||
      isSuperAdmin ||
      isAssignedWorker);
  const canReport =
    (status === "assigned" || status === "inspecting") &&
    ((isManager && department === user.department) || isSuperAdmin || isAssignedWorker);
  const canDeptApprove =
    status === "report_submitted" && isManager && department === user.department;
  const canFinalApprove =
    status === "awaiting_approval" && isSuperAdmin;
  const canReopen =
    status === "report_submitted" && isManager && department === user.department;

  return (
    <div className="rounded-xl border border-stone-soft bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-semibold text-ink">{inquiry.title}</h3>
            <InquiryStatusBadge status={status} />
            {inquiry.suggestedDepartment &&
              inquiry.department === "unassigned" && (
                <span
                  className="rounded-full bg-gold/15 px-2 py-0.5 text-[11px] font-medium text-gold-strong"
                  title="Suggested by the tenant when reporting"
                >
                  Suggested: {inquiry.suggestedDepartment}
                </span>
              )}
          </div>
          <p className="mt-1 text-sm text-taupe">{inquiry.description}</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-taupe/70">
            <span className="font-medium text-taupe">
              {inquiry.tenantName}
            </span>
            <span>Unit {inquiry.unitLabel}</span>
            <span>{inquiry.tenantEmail}</span>
            <span>
              {new Date(inquiry.createdAt).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
              })}
            </span>
            {department !== "unassigned" && (
              <span className="rounded-full bg-sand px-2 py-0.5 font-medium text-taupe">
                {department}
              </span>
            )}
            {workerName && (
              <span className="rounded-full bg-cyan-50 px-2 py-0.5 font-medium text-cyan-700">
                Worker: {workerName}
              </span>
            )}
            {inquiry.photos.length > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2 py-0.5 font-medium text-sky-700">
                <CameraIcon width={12} height={12} />
                {inquiry.photos.length} photo{inquiry.photos.length > 1 ? "s" : ""}
              </span>
            )}
          </div>

          {inquiry.photos.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {inquiry.photos.map((src, i) => (
                <a
                  key={i}
                  href={src}
                  target="_blank"
                  rel="noreferrer"
                  className="group relative"
                  title="Open photo"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={src}
                    alt={`${inquiry.title} photo ${i + 1}`}
                    className="h-16 w-16 rounded-lg border border-stone-soft object-cover transition-transform group-hover:scale-105"
                  />
                </a>
              ))}
            </div>
          )}
        </div>

        {isSuperAdmin && !canAssignDept && department !== "unassigned" && (
          <select
            value={departmentVal}
            onChange={(e) => {
              setDepartmentVal(e.target.value);
              onPatch({ id, department: e.target.value });
            }}
            disabled={patching}
            className="rounded-md border border-stone-soft bg-white px-2 py-1 text-xs text-ink/80 focus:border-gold focus:outline-none"
          >
            <option value="">Reassign…</option>
            {departments.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        )}
      </div>

      {canAssignDept && (
        <div className="mt-4 flex flex-wrap items-center gap-2 rounded-lg bg-sand/60 p-3">
          <select
            value={departmentVal}
            onChange={(e) => setDepartmentVal(e.target.value)}
            className="rounded-md border border-gold/40 bg-white px-3 py-1.5 text-sm text-ink focus:border-gold focus:outline-none"
          >
            <option value="">Select department…</option>
            {departments.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
          <button
            onClick={() => onPatch({ id, department: departmentVal })}
            disabled={patching || !departmentVal}
            className={btnPrimary}
          >
            Assign department
          </button>
          {inquiry.suggestedDepartment && (
            <span className="text-xs text-emerald-deep">
              Tenant suggested {inquiry.suggestedDepartment}
            </span>
          )}
          <span className="text-xs text-taupe">
            Super admin routes this to the right team.
          </span>
        </div>
      )}

      {canAssignWorker && (
        <div className="mt-4 flex flex-wrap items-center gap-2 rounded-lg bg-cyan-50/60 p-3">
          <select
            defaultValue={inquiry.assigneeId ?? ""}
            onChange={(e) => {
              if (e.target.value) {
                onPatch({ id, assigneeId: e.target.value });
              }
            }}
            disabled={patching}
            className="rounded-md border border-cyan-200 bg-white px-3 py-1.5 text-sm text-ink focus:border-gold focus:outline-none"
            aria-label="Assign worker"
          >
            <option value="">
              {inquiry.assigneeId ? workerName ?? "Assigned worker" : "Assign a worker…"}
            </option>
            {workers.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name}
              </option>
            ))}
          </select>
          <span className="text-xs text-cyan-800">
            {isManager ? "Department manager" : "Super admin"} assigns the worker who will handle this.
          </span>
        </div>
      )}

      {canDispatch && (
        <div className="mt-4 flex items-center gap-2">
          <button
            onClick={() => onPatch({ id, status: "inspecting" })}
            disabled={patching}
            className={btnPrimary}
          >
            Start inspection
          </button>
          <span className="text-xs text-taupe">
            {isAssignedWorker ? "You're the assigned worker." : "Begin work on this inquiry."}
          </span>
        </div>
      )}

      {canReport && (
        <div className="mt-4 flex items-center gap-2">
          <button onClick={onToggleReport} className={btnGhost}>
            {reportOpen ? "Close" : "Submit inspection report"}
          </button>
        </div>
      )}

      {reportOpen && canReport && (
        <ReportForm
          inquiryId={id}
          defaultInspector={user.name}
          onPatch={onPatch}
          patching={patching}
          onDone={() => onToggleReport()}
        />
      )}

      {report && (
        <div className="mt-4 rounded-lg border border-gold/30 bg-sand/50 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-gold-strong">
              Inspection report
            </p>
            <span className="text-xs text-taupe">
              {report.inspectedBy} ·{" "}
              {new Date(report.date).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </span>
          </div>
          <p className="mt-2 text-sm text-ink/80">{report.text}</p>
          <span className="mt-2 inline-block rounded-full bg-[#f7f0dc] px-2.5 py-0.5 text-xs font-medium text-[#8a6d2f]">
            {report.outcome}
          </span>

          {(canDeptApprove || canReopen) && (
            <div className="mt-3 flex flex-wrap gap-2 border-t border-sand pt-3">
              <button
                onClick={() => onPatch({ id, status: "awaiting_approval" })}
                disabled={patching}
                className={btnPrimary}
              >
                Approve - send to super admin
              </button>
              <button
                onClick={() => onPatch({ id, status: "inspecting" })}
                disabled={patching}
                className={btnGhost}
              >
                Send back for rework
              </button>
            </div>
          )}
          {canFinalApprove && (
            <div className="mt-3 flex flex-wrap gap-2 border-t border-sand pt-3">
              <button
                onClick={() => onPatch({ id, status: "resolved" })}
                disabled={patching}
                className={btnPrimary}
              >
                Final approval - resolve
              </button>
              <button
                onClick={() => onPatch({ id, status: "inspecting" })}
                disabled={patching}
                className={btnGhost}
              >
                Reopen
              </button>
            </div>
          )}
        </div>
      )}

      {isSuperAdmin && (
        <div className="mt-4 flex justify-end border-t border-sand pt-3">
          <button
            onClick={onDelete}
            className="inline-flex items-center gap-1 rounded-md border border-stone-soft px-2 py-1 text-xs font-medium text-taupe transition-colors hover:border-rose-300 hover:text-rose-600"
            aria-label={`Delete inquiry ${inquiry.title}`}
          >
            <TrashIcon width={12} height={12} />
            Delete inquiry
          </button>
        </div>
      )}
    </div>
  );
}

function ReportForm({
  inquiryId,
  defaultInspector,
  onPatch,
  patching,
  onDone,
}: {
  inquiryId: string;
  defaultInspector: string;
  onPatch: (body: object) => void;
  patching: boolean;
  onDone: () => void;
}) {
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = new FormData(e.currentTarget);
    onPatch({
      id: inquiryId,
      report: {
        inspectedBy: form.get("inspectedBy"),
        outcome: form.get("outcome"),
        text: form.get("text"),
      },
    });
    onDone();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-4 space-y-3 rounded-lg border border-stone-soft bg-sand/40 p-4"
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="text-xs font-medium text-taupe">
          Inspector name
          <input
            name="inspectedBy"
            required
            defaultValue={defaultInspector}
            className={inputCls}
          />
        </label>
        <label className="text-xs font-medium text-taupe">
          Outcome
          <select name="outcome" required className={inputCls} defaultValue="">
            <option value="" disabled>
              Select outcome…
            </option>
            {INSPECTION_OUTCOMES.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className="block text-xs font-medium text-taupe">
        Report
        <textarea
          name="text"
          required
          rows={3}
          className={inputCls}
          placeholder="What did the inspection find and what was done?"
        />
      </label>
      {error && <p className="text-sm text-rose-600">{error}</p>}
      <div className="flex gap-2">
        <button type="submit" disabled={patching} className={btnPrimary}>
          {patching ? "Submitting…" : "Send report to department manager"}
        </button>
        <button type="button" onClick={onDone} className={btnGhost}>
          Cancel
        </button>
      </div>
    </form>
  );
}
