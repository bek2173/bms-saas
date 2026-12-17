"use client";

import { useState, useRef, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { MaintenanceRequest, MaintenanceStatus } from "@/lib/types";
import { useToast } from "@/components/toast";
import { apiSend } from "@/lib/api";
import { qk, useDepartments, useUsers } from "@/lib/queries";
import { TrashIcon } from "@/components/icons";
import type { Session } from "@/lib/auth";

const STATUS_CONFIG: Record<MaintenanceStatus, { label: string; dot: string; icon: string }> = {
  open:                { label: "Open",                  dot: "bg-amber-400",  icon: "○" },
  in_progress:         { label: "In Progress",           dot: "bg-sky-500",    icon: "◐" },
  awaiting_department: { label: "Awaiting Dept. Approval", dot: "bg-cyan-500", icon: "⏳" },
  awaiting_approval:   { label: "Awaiting Final Approval", dot: "bg-orange-400", icon: "⏳" },
  resolved:            { label: "Resolved",              dot: "bg-emerald-500", icon: "✓" },
  closed:              { label: "Closed",                dot: "bg-stone-400",  icon: "●" },
};

export default function MaintenanceActions({
  id,
  status,
  assignedTo,
  assigneeId,
  department,
  user,
}: {
  id: string;
  status: MaintenanceStatus;
  assignedTo: string;
  assigneeId: string | null;
  department: string;
  user: Session;
}) {
  const toast = useToast();
  const queryClient = useQueryClient();
  const { data: departments = [] } = useDepartments();
  const { data: teamUsers = [] } = useUsers(department !== "unassigned" ? department : undefined);
  const [open, setOpen] = useState(false);
  const [noting, setNoting] = useState(false);
  const [note, setNote] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);

  const isSuperAdmin = user.role === "super_admin";
  const isManager = user.role === "department_manager";
  const isWorker = user.role === "department_worker";

  const workers = teamUsers.filter((u) => u.role === "department_worker");
  const workerName =
    teamUsers.find((u) => u.id === assigneeId)?.name ?? (assigneeId ? assignedTo : null);

  // Close dropdown on outside click
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
        setNoting(false);
        setNote("");
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: qk.maintenance });
    queryClient.invalidateQueries({ queryKey: qk.units });
  };

  const update = useMutation({
    mutationFn: (patch: Record<string, unknown>) =>
      apiSend<MaintenanceRequest>("/api/maintenance", "PATCH", { id, ...patch }),
    onSuccess: () => {
      toast.success("Request updated.");
      invalidate();
      setOpen(false);
      setNoting(false);
      setNote("");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const remove = useMutation({
    mutationFn: () => apiSend<MaintenanceRequest>(`/api/maintenance/${id}`, "DELETE"),
    onSuccess: () => {
      toast.success("Request deleted.");
      invalidate();
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const busy = update.isPending || remove.isPending;
  const isAssignee = isWorker && assigneeId === user.id;

  /** Can the current user move this request to `target` status? */
  const canTransition = (target: MaintenanceStatus): boolean => {
    if (target === status) return false;
    switch (target) {
      case "open":
        return (
          (status === "in_progress" || status === "awaiting_department") &&
          (isSuperAdmin || isManager)
        );
      case "in_progress":
        return (
          (status === "open" && (isSuperAdmin || isManager || isAssignee)) ||
          ((status === "awaiting_department" || status === "awaiting_approval") &&
            (isSuperAdmin || isManager))
        );
      case "awaiting_department":
        return status === "in_progress" && (isSuperAdmin || isManager || isAssignee);
      case "awaiting_approval":
        return status === "awaiting_department" && (isSuperAdmin || isManager);
      case "resolved":
        return status === "awaiting_approval" && isSuperAdmin;
      case "closed":
        return status === "resolved" && isSuperAdmin;
      default:
        return false;
    }
  };

  /** Hint shown on disabled items */
  const disabledReason = (target: MaintenanceStatus): string => {
    if (target === status) return "Current status";
    switch (target) {
      case "open":        return "Only manager/admin can reopen";
      case "in_progress": return status === "open" ? "Assign a worker first" : "Requires manager/admin";
      case "awaiting_department": return "Requires your assignment";
      case "awaiting_approval":   return "Requires department manager";
      case "resolved":    return "Requires super admin";
      case "closed":      return "Requires super admin";
      default:            return "Not permitted";
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2" ref={dropdownRef}>
      {/* ─── Department selector (super admin only) ─── */}
      {isSuperAdmin && (
        <select
          value={department}
          onChange={(e) => update.mutate({ department: e.target.value })}
          disabled={busy}
          className="rounded-md border border-stone-soft bg-white px-2 py-1 text-xs text-ink/80 focus:border-gold focus:outline-none"
          aria-label="Department"
        >
          <option value="unassigned">Unassigned</option>
          {departments.map((d) => (
            <option key={d.id} value={d.name}>{d.name}</option>
          ))}
        </select>
      )}

      {/* ─── Worker selector (manager / admin, when dept is set & status is open/in_progress) ─── */}
      {(isSuperAdmin || isManager) &&
        department !== "unassigned" &&
        (status === "open" || status === "in_progress") &&
        workers.length > 0 && (
          <select
            value={assigneeId ?? ""}
            onChange={(e) => update.mutate({ assigneeId: e.target.value })}
            disabled={busy}
            className="rounded-md border border-stone-soft bg-white px-2 py-1 text-xs text-ink/80 focus:border-gold focus:outline-none"
            aria-label="Assign worker"
          >
            <option value="">{workerName ? `Worker: ${workerName}` : "Assign a worker…"}</option>
            {workers.map((w) => (
              <option key={w.id} value={w.id}>{w.name}</option>
            ))}
          </select>
        )}

      {/* ─── Status dropdown button ─── */}
      <div className="relative">
        <button
          onClick={() => { setOpen(!open); setNoting(false); setNote(""); }}
          disabled={busy}
          className="inline-flex items-center gap-1.5 rounded-md border border-stone-soft bg-white px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-gold/50 hover:bg-sand/50 disabled:opacity-50"
        >
          <span className={`inline-flex h-2 w-2 rounded-full ${STATUS_CONFIG[status].dot}`} />
          {STATUS_CONFIG[status].label}
          <svg
            className={`h-3 w-3 text-taupe transition-transform ${open ? "rotate-180" : ""}`}
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
              clipRule="evenodd"
            />
          </svg>
        </button>

        {/* ─── Dropdown panel ─── */}
        {open && !noting && (
          <div className="absolute right-0 z-30 mt-1 w-64 overflow-hidden rounded-xl border border-stone-soft bg-white shadow-xl shadow-ink/10">
            <div className="p-2">
              <p className="px-2.5 pb-1.5 pt-1 text-[10px] font-semibold uppercase tracking-wider text-taupe/50">
                Change status
              </p>

              {(Object.keys(STATUS_CONFIG) as MaintenanceStatus[]).map((target) => {
                const cfg = STATUS_CONFIG[target];
                const isCurrent = target === status;
                const allowed = canTransition(target);
                const disabled = !allowed && !isCurrent;

                return (
                  <button
                    key={target}
                    disabled={disabled || busy}
                    onClick={() => {
                      if (isCurrent) return;
                      // Show note prompt when marking done
                      if (target === "awaiting_department" && status === "in_progress") {
                        setNoting(true);
                      } else {
                        update.mutate({ status: target });
                      }
                    }}
                    className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                      isCurrent
                        ? "bg-sand/80 font-semibold text-ink ring-1 ring-stone-soft"
                        : disabled
                          ? "cursor-not-allowed text-taupe/30 opacity-40 blur-[0.3px] select-none"
                          : "text-ink hover:bg-sand/60"
                    }`}
                  >
                    {/* Icon badge */}
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[11px] ${
                        isCurrent
                          ? `ring-1 ring-current/20 ${cfg.dot} bg-opacity-15`
                          : disabled
                            ? "bg-stone-100 text-taupe/30"
                            : "bg-sand text-ink"
                      }`}
                    >
                      {cfg.icon}
                    </span>

                    <div className="flex-1 min-w-0">
                      <p className={`leading-tight ${isCurrent ? "font-semibold" : ""}`}>
                        {cfg.label}
                      </p>
                      {!isCurrent && disabled && (
                        <p className="mt-0.5 truncate text-[10px] text-taupe/45">
                          {disabledReason(target)}
                        </p>
                      )}
                    </div>

                    {isCurrent && (
                      <span className="shrink-0 rounded-full bg-stone-soft/70 px-1.5 py-0.5 text-[9px] font-semibold uppercase text-taupe/60">
                        now
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ─── Completion note popover (when marking done) ─── */}
        {open && noting && (
          <div className="absolute right-0 z-30 mt-1 w-72 rounded-xl border border-stone-soft bg-white p-3 shadow-xl shadow-ink/10">
            <p className="mb-2 text-xs font-semibold text-ink">Completion note</p>
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="What was done? (optional)"
              className="w-full rounded-md border border-stone-soft px-2.5 py-1.5 text-xs focus:border-gold focus:outline-none"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  update.mutate({ status: "awaiting_department", completionNote: note });
                }
              }}
            />
            <div className="mt-2.5 flex items-center gap-2">
              <button
                onClick={() =>
                  update.mutate({ status: "awaiting_department", completionNote: note })
                }
                disabled={busy}
                className="rounded-md bg-emerald-deep px-3 py-1 text-xs font-medium text-white hover:bg-emerald-light disabled:opacity-50"
              >
                {busy ? "Saving…" : "Confirm done"}
              </button>
              <button
                onClick={() => { setNoting(false); setNote(""); }}
                disabled={busy}
                className="rounded-md border border-stone-soft px-3 py-1 text-xs font-medium text-taupe hover:bg-sand/60 disabled:opacity-50"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ─── Inline status badges (for read-only roles) ─── */}
      {(status === "awaiting_department" || status === "awaiting_approval") &&
        !canTransition(status) && (
          <span className="rounded-md bg-orange-100 px-2.5 py-1 text-xs font-medium text-orange-700">
            Awaiting {status === "awaiting_department" ? "manager" : "super admin"} approval
          </span>
        )}

      {isWorker && !isAssignee && status !== "closed" && (
        <span className="rounded-md bg-sand px-2.5 py-1 text-xs font-medium text-taupe">
          {assigneeId ? "Assigned to another worker" : "Unassigned"}
        </span>
      )}

      {/* ─── Delete ─── */}
      {isSuperAdmin && (
        <button
          onClick={() => {
            if (window.confirm("Delete this maintenance request?")) {
              remove.mutate();
            }
          }}
          disabled={busy}
          className="inline-flex items-center gap-1 rounded-md border border-stone-soft px-2 py-1 text-xs font-medium text-taupe transition-colors hover:border-rose-300 hover:text-rose-600 disabled:opacity-50"
          aria-label="Delete request"
        >
          <TrashIcon width={12} height={12} />
          Delete
        </button>
      )}
    </div>
  );
}
