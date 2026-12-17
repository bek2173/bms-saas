"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { MaintenanceRequest, MaintenanceStatus } from "@/lib/types";
import DataToolbar, { selectCls } from "@/components/data-toolbar";
import MaintenanceActions from "@/features/maintenance/maintenance-actions";
import { Card, StatusBadge, formatDate } from "@/components/ui";
import { BarChart, DonutChart } from "@/components/charts";
import DetailModal, { DetailRow } from "@/components/detail-modal";
import { downloadCsv } from "@/lib/csv";
import {
  useDepartments,
  useMaintenanceRequests,
  useResidents,
  useUsers,
} from "@/lib/queries";
import { ArrowRightIcon, EyeIcon } from "@/components/icons";
import DateRangeFilter, { type DateRange, getPresetRange, isDateInRange } from "@/components/date-range-filter";
import type { Session } from "@/lib/auth";

const STATUS_CHIPS: Array<MaintenanceStatus | "all"> = [
  "all",
  "open",
  "in_progress",
  "awaiting_department",
  "awaiting_approval",
  "resolved",
  "closed",
];

const STATUS_COLORS: Record<MaintenanceStatus, string> = {
  open: "#d97706",
  in_progress: "#0e7490",
  awaiting_department: "#0891b2",
  awaiting_approval: "#b4532a",
  resolved: "#15803d",
  closed: "#8a9a94",
};

export default function MaintenanceList({ user }: { user: Session }) {
  const { data: requests = [], isLoading } = useMaintenanceRequests();
  const { data: residents = [] } = useResidents();
  const { data: departments = [] } = useDepartments();
  const { data: teamUsers = [] } = useUsers(user.department ?? undefined);

  const residentNames = useMemo(() => {
    const map: Record<string, string> = {};
    for (const r of residents) map[r.id] = `${r.firstName} ${r.lastName}`;
    return map;
  }, [residents]);

  const workerNames = useMemo(() => {
    const map: Record<string, string> = {};
    for (const u of teamUsers) map[u.id] = u.name;
    return map;
  }, [teamUsers]);

  const isSuperAdmin = user.role === "super_admin";
  const isManager = user.role === "department_manager";

  const searchParams = useSearchParams();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<MaintenanceStatus | "all">(
    searchParams.get("pending") ? "awaiting_approval" : "all"
  );
  const [assignedFilter, setAssignedFilter] = useState("all");
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [dateRange, setDateRange] = useState<DateRange>(() => getPresetRange("today"));
  const [viewing, setViewing] = useState<MaintenanceRequest | null>(null);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: requests.length };
    for (const r of requests) c[r.status] = (c[r.status] ?? 0) + 1;
    return c;
  }, [requests]);

  const awaitingDept = useMemo(
    () => requests.filter((r) => r.status === "awaiting_department"),
    [requests]
  );
  const awaitingAdmin = useMemo(
    () => requests.filter((r) => r.status === "awaiting_approval"),
    [requests]
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const sorted = [...requests].sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    );
    const byStatus =
      filter === "all" ? sorted : sorted.filter((r) => r.status === filter);
    const byDept = byStatus.filter((r) => {
      if (!isSuperAdmin) return true;
      if (departmentFilter === "all") return true;
      return r.department === departmentFilter;
    });
    const byAssigned = byDept.filter((r) => {
      if (assignedFilter === "assigned") return r.assigneeId !== null;
      if (assignedFilter === "unassigned") return r.assigneeId === null;
      return true;
    });
    const byDate = byAssigned.filter((r) => isDateInRange(r.createdAt, dateRange));
    if (!q) return byDate;
    const assigneeLabel = (r: MaintenanceRequest) =>
      r.assigneeId ? workerNames[r.assigneeId] ?? r.assignedTo : r.assignedTo;
    return byAssigned.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        assigneeLabel(r).toLowerCase().includes(q) ||
        r.department.toLowerCase().includes(q) ||
        (residentNames[r.residentId] ?? "").toLowerCase().includes(q)
    );
  }, [requests, filter, assignedFilter, departmentFilter, query, residentNames, workerNames, isSuperAdmin, dateRange]);

  const resetFilters = () => {
    setQuery("");
    setFilter("all");
    setAssignedFilter("all");
    setDepartmentFilter("all");
    setDateRange(getPresetRange("today"));
  };

  function exportCsv() {
    downloadCsv(
      "maintenance-requests.csv",
      ["id", "title", "description", "resident", "department", "status", "assigned_to", "created_at"],
      visible.map((r) => [
        r.id,
        r.title,
        r.description,
        residentNames[r.residentId] ?? "Unknown",
        r.department,
        r.status,
        r.assigneeId ? workerNames[r.assigneeId] ?? r.assignedTo : r.assignedTo,
        r.createdAt,
      ])
    );
  }

  const statusDonut = useMemo(
    () =>
      STATUS_CHIPS.filter((s) => s !== "all").map((s) => ({
        label: s.replace("_", " "),
        value: counts[s] ?? 0,
        color: STATUS_COLORS[s],
      })).filter((d) => d.value > 0),
    [counts]
  );

  const deptWorkload = useMemo(() => {
    if (!isSuperAdmin) return [];
    return departments.map((d) => ({
      label: d.name.length > 12 ? `${d.name.slice(0, 11)}…` : d.name,
      values: [
        requests.filter((r) => r.department === d.name && r.status !== "resolved" && r.status !== "closed").length,
        requests.filter((r) => r.department === d.name && r.status === "resolved").length,
      ],
    }));
  }, [departments, requests, isSuperAdmin]);

  const workerLoad = useMemo(() => {
    if (isSuperAdmin) return [];
    const workers = teamUsers.filter((u) => u.role === "department_worker");
    return workers.map((w) => ({
      label: w.name.split(" ")[0],
      values: [
        requests.filter(
          (r) =>
            r.assigneeId === w.id &&
            r.status !== "resolved" &&
            r.status !== "closed"
        ).length,
      ],
    }));
  }, [teamUsers, requests, isSuperAdmin]);

  if (isLoading) {
    return <p className="py-6 text-sm text-taupe/70">Loading requests…</p>;
  }

  return (
    <div>
      <div className="mb-6 grid gap-4 lg:grid-cols-2">
        <Card title="Status distribution">
          {statusDonut.length > 0 ? (
            <DonutChart
              data={statusDonut}
              centerLabel="requests"
              size={190}
              thickness={26}
            />
          ) : (
            <p className="text-sm text-taupe/70">No requests yet.</p>
          )}
        </Card>
        {isSuperAdmin ? (
          <Card title="Workload by department">
            {deptWorkload.length > 0 ? (
              <BarChart
                data={deptWorkload}
                series={[
                  { name: "Open", color: "#b4532a" },
                  { name: "Resolved", color: "#15803d" },
                ]}
              />
            ) : (
              <p className="text-sm text-taupe/70">No departments yet.</p>
            )}
          </Card>
        ) : (
          <Card title="Active tasks by worker">
            {workerLoad.length > 0 ? (
              <BarChart
                data={workerLoad}
                series={[{ name: "Active tasks", color: "#0e7490" }]}
              />
            ) : (
              <p className="text-sm text-taupe/70">No workers yet.</p>
            )}
          </Card>
        )}
      </div>

      {isSuperAdmin && awaitingAdmin.length > 0 && (
        <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-orange-200 bg-orange-50 px-4 py-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-orange-100 text-orange-600">
            <ArrowRightIcon width={15} height={15} className="rotate-90" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-orange-800">
              {awaitingAdmin.length}{" "}
              {awaitingAdmin.length === 1 ? "task" : "tasks"} approved by their
              department manager - awaiting your final approval
            </p>
            <p className="text-xs text-orange-600/80">
              Review the completion notes below and approve or reopen each one.
            </p>
          </div>
          <button
            onClick={() => setFilter("awaiting_approval")}
            className="rounded-lg border border-orange-300 bg-white px-3 py-1.5 text-xs font-medium text-orange-700 transition-colors hover:bg-orange-100"
          >
            Review now
          </button>
        </div>
      )}

      {isManager && awaitingDept.length > 0 && (
        <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-cyan-200 bg-cyan-50 px-4 py-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cyan-100 text-cyan-700">
            <ArrowRightIcon width={15} height={15} className="rotate-90" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-cyan-900">
              {awaitingDept.length}{" "}
              {awaitingDept.length === 1 ? "worker" : "workers"} finished work
              awaiting your approval
            </p>
            <p className="text-xs text-cyan-700/80">
              Approve to send to the super admin, or reopen if more work is needed.
            </p>
          </div>
          <button
            onClick={() => setFilter("awaiting_department")}
            className="rounded-lg border border-cyan-300 bg-white px-3 py-1.5 text-xs font-medium text-cyan-700 transition-colors hover:bg-cyan-100"
          >
            Review now
          </button>
        </div>
      )}

      <div className="mb-4 flex flex-wrap gap-2">
        {STATUS_CHIPS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-full px-3 py-1 text-xs font-medium capitalize transition-colors ${
              filter === f
                ? "bg-ink text-gold-light"
                : "bg-white text-taupe ring-1 ring-stone-soft hover:bg-sand/60"
            }`}
          >
            {f.replace("_", " ")} · {counts[f] ?? 0}
          </button>
        ))}
      </div>

      <div className="mb-4">
        <DateRangeFilter value={dateRange} onChange={setDateRange} />
      </div>

      <DataToolbar
        query={query}
        onQuery={setQuery}
        placeholder="Search requests, residents, technicians…"
        onExport={exportCsv}
        onReset={resetFilters}
        extra={
          <>
            {isSuperAdmin && (
              <select
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value)}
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
            <select
              value={assignedFilter}
              onChange={(e) => setAssignedFilter(e.target.value)}
              className={selectCls}
              aria-label="Filter by assignment"
            >
              <option value="all">All assignments</option>
              <option value="assigned">Assigned</option>
              <option value="unassigned">Unassigned</option>
            </select>
          </>
        }
      />

      {visible.length === 0 ? (
        <p className="text-sm text-taupe/70">No requests match your search.</p>
      ) : (
        <ul className="divide-y divide-sand">
          {visible.map((r) => (
            <li key={r.id} className="py-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-medium text-ink">{r.title}</h3>
                    <StatusBadge status={r.status} />
                    {r.department !== "unassigned" && (
                      <span className="rounded-full bg-cyan-50 px-2 py-0.5 text-[11px] font-medium text-cyan-700">
                        {r.department}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-taupe">{r.description}</p>
                  <p className="mt-1 text-xs text-taupe/70">
                    {residentNames[r.residentId] ?? "Unknown"} · filed{" "}
                    {formatDate(r.createdAt)}
                    {r.assigneeId
                      ? ` · assigned to ${workerNames[r.assigneeId] ?? r.assignedTo}`
                      : r.department !== "unassigned" && isManager
                        ? " · assign a worker"
                        : ""}
                  </p>
                  {r.status === "awaiting_department" && r.completionNote && (
                    <p className="mt-1 rounded-lg bg-cyan-50 px-2.5 py-1.5 text-xs text-cyan-800">
                      Completion note: {r.completionNote}
                    </p>
                  )}
                  {r.status === "awaiting_approval" && (
                    <p className="mt-1 rounded-lg bg-orange-50 px-2.5 py-1.5 text-xs text-orange-700">
                      Approved by {r.deptApprovedBy} (department manager) - awaiting
                      super admin
                    </p>
                  )}
                  {r.status === "resolved" && r.approvedBy && (
                    <p className="mt-1 text-xs text-emerald-700">
                      Final approval by {r.approvedBy} on {formatDate(r.approvedAt)}
                    </p>
                  )}
                </div>
                <div className="flex flex-col items-end gap-2">
                  <button
                    onClick={() => setViewing(r)}
                    className="inline-flex items-center gap-1 rounded-md border border-stone-soft px-2 py-1 text-xs font-medium text-taupe transition-colors hover:border-gold/50 hover:text-ink"
                  >
                    <EyeIcon width={12} height={12} />
                    View
                  </button>
                  <MaintenanceActions
                    id={r.id}
                    status={r.status}
                    assignedTo={r.assignedTo}
                    assigneeId={r.assigneeId}
                    department={r.department}
                    user={user}
                  />
                </div>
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
            <DetailRow label="Status">
              <StatusBadge status={viewing.status} />
            </DetailRow>
            <DetailRow label="Resident">
              {residentNames[viewing.residentId] ?? "Unknown"}
            </DetailRow>
            <DetailRow label="Department">
              {viewing.department === "unassigned"
                ? "Unassigned"
                : viewing.department}
            </DetailRow>
            <DetailRow label="Assigned to">
              {viewing.assigneeId
                ? workerNames[viewing.assigneeId] ?? viewing.assignedTo
                : viewing.assignedTo}
            </DetailRow>
            <DetailRow label="Filed on">{formatDate(viewing.createdAt)}</DetailRow>
            <DetailRow label="Reference">{viewing.id}</DetailRow>
          </div>
          <DetailRow label="Description">
            <p className="leading-relaxed text-taupe">{viewing.description}</p>
          </DetailRow>
          {viewing.completionNote && (
            <DetailRow label="Completion note">
              <p className="leading-relaxed text-taupe">{viewing.completionNote}</p>
              <p className="mt-1 text-xs text-taupe/70">
                Completed {formatDate(viewing.completedAt)}
              </p>
            </DetailRow>
          )}
          {viewing.deptApprovedBy && (
            <DetailRow label="Department approval">
              <p>
                Approved by {viewing.deptApprovedBy} on{" "}
                {formatDate(viewing.deptApprovedAt)}
              </p>
            </DetailRow>
          )}
          {viewing.approvedBy && (
            <DetailRow label="Final approval">
              <p>
                Approved by {viewing.approvedBy} on {formatDate(viewing.approvedAt)}
              </p>
            </DetailRow>
          )}
          {viewing.photos.length > 0 && (
            <DetailRow label="Photos">
              <div className="mt-1 grid grid-cols-4 gap-2">
                {viewing.photos.map((p, i) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={i}
                    src={p}
                    alt={`Photo ${i + 1}`}
                    className="h-16 w-full rounded-lg border border-stone-soft object-cover"
                  />
                ))}
              </div>
            </DetailRow>
          )}
        </DetailModal>
      )}
    </div>
  );
}
