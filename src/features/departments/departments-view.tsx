"use client";

import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { PublicUser } from "@/lib/types";
import { InquiryStatusBadge, Card, btnGhost, btnPrimary, inputCls } from "@/components/ui";
import { BarChart, DonutChart } from "@/components/charts";
import {
  ArrowRightIcon,
  InboxIcon,
  PencilIcon,
  TrashIcon,
  UserPlusIcon,
} from "@/components/icons";
import Link from "next/link";
import { useToast } from "@/components/toast";
import { apiGet, apiSend } from "@/lib/api";
import { qk, useDepartments, useInquiries, useUsers } from "@/lib/queries";
import AddDepartmentForm from "@/features/departments/add-department-form";
import PasswordInput from "@/components/password-input";
import DetailModal, { DetailRow } from "@/components/detail-modal";
import AvatarUpload from "@/components/avatar-upload";
import { EyeIcon } from "@/components/icons";

const ACCENTS: Record<string, string> = {
  Plumbing: "bg-[#e6f4ee] text-emerald-deep",
  Electrical: "bg-[#e0f2f6] text-gold-strong",
  HVAC: "bg-[#fdf1d9] text-[#b47a1e]",
  Security: "bg-[#fdeee6] text-[#b4532a]",
  Cleaning: "bg-[#e6f4ee] text-[#15803d]",
  Landscaping: "bg-[#e6f4ee] text-[#15803d]",
  "General Maintenance": "bg-[#f7f0dc] text-[#8a6d2f]",
  IT: "bg-[#e8ecf4] text-[#3a4a6b]",
};

export default function DepartmentsView({
  isAdmin,
  department,
}: {
  isAdmin: boolean;
  department: string | null;
}) {
  const toast = useToast();
  const queryClient = useQueryClient();
  const { data: departments = [], isLoading } = useDepartments();
  const { data: allInquiries = [] } = useInquiries();
  const { data: allUsers = [] } = useUsers();
  const [viewingDept, setViewingDept] = useState<string | null>(null);

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: qk.departments });
    queryClient.invalidateQueries({ queryKey: qk.inquiries });
    queryClient.invalidateQueries({ queryKey: qk.users() });
  };

  const deleteDept = useMutation({
    mutationFn: (id: string) => apiSend(`/api/departments/${id}`, "DELETE"),
    onSuccess: () => {
      toast.success("Department deleted. Its members were removed and its open inquiries returned to the queue.");
      invalidate();
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const visibleDepartments = useMemo(() => {
    if (isAdmin) return departments;
    return departments.filter((d) => d.name === department);
  }, [departments, isAdmin, department]);

  const byDepartment = visibleDepartments.map((d) => {
    const assigned = allInquiries.filter((i) => i.department === d.name);
    const open = assigned.filter((i) => i.status !== "resolved");
    const resolved = assigned.filter((i) => i.status === "resolved");
    const members = allUsers.filter((u) => u.department === d.name);
    return { id: d.id, name: d.name, description: d.description, lead: d.lead, assigned, open, resolved, members };
  });

  const unassigned = isAdmin
    ? allInquiries.filter((i) => i.department === "unassigned")
    : [];
  const totalOpen = byDepartment.reduce((sum, d) => sum + d.open.length, 0);

  const workloadData = byDepartment.map((d) => ({
    label: d.name.length > 12 ? `${d.name.slice(0, 11)}…` : d.name,
    values: [d.open.length, d.resolved.length],
  }));
  const pipelineColors: Record<string, string> = {
    submitted: "#b4532a",
    assigned: "#0e7490",
    inspecting: "#d9a03e",
    report_submitted: "#15803d",
    awaiting_approval: "#d97706",
    resolved: "#94a3b8",
  };
  const pipelineData = Object.entries(pipelineColors)
    .map(([status, color]) => ({
      label: status.replace("_", " "),
      value: allInquiries.filter((i) => i.status === status).length,
      color,
    }))
    .filter((d) => d.value > 0);

  if (isLoading) {
    return <p className="py-8 text-center text-sm text-taupe/70">Loading departments…</p>;
  }

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            {isAdmin ? "Departments" : `${department ?? "My team"} department`}
          </h1>
          <p className="mt-1 text-sm text-taupe">
            {isAdmin
              ? `${totalOpen} open inquiries across ${departments.length} teams`
              : `Your team handles ${totalOpen} open ${totalOpen === 1 ? "inquiry" : "inquiries"} right now`}
          </p>
        </div>
        {isAdmin && <AddDepartmentForm />}
      </div>

      {isAdmin && (
        <div className="mb-6 grid gap-4 lg:grid-cols-2">
          <Card title="Open vs resolved by team">
            {workloadData.length > 0 ? (
              <BarChart
                data={workloadData}
                series={[
                  { name: "Open", color: "#b4532a" },
                  { name: "Resolved", color: "#15803d" },
                ]}
              />
            ) : (
              <p className="text-sm text-taupe/70">No departments yet.</p>
            )}
          </Card>
          <Card title="Inquiry pipeline">
            {pipelineData.length > 0 ? (
              <DonutChart
                data={pipelineData}
                centerLabel="inquiries"
                size={190}
                thickness={26}
              />
            ) : (
              <p className="text-sm text-taupe/70">No inquiries yet.</p>
            )}
          </Card>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {byDepartment.map((d) => {
          const pct = d.assigned.length
            ? Math.round((d.resolved.length / d.assigned.length) * 100)
            : 0;
          return (
            <Card key={d.name}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-lg text-sm font-semibold ${
                        ACCENTS[d.name] ?? "bg-sand text-taupe"
                      }`}
                    >
                      {d.name.charAt(0)}
                    </span>
                    <h2 className="font-semibold text-ink">{d.name}</h2>
                  </div>
                  {(d.description || d.lead) && (
                    <p className="mt-1.5 text-xs text-taupe/80">
                      {d.description}
                      {d.lead ? ` Lead: ${d.lead}` : ""}
                    </p>
                  )}
                  <div className="mt-3 flex items-center gap-4 text-sm">
                    <span className="text-taupe">
                      <span className="font-semibold text-ink">
                        {d.assigned.length}
                      </span>{" "}
                      total
                    </span>
                    <span className="text-taupe">
                      <span className="font-semibold text-[#b4532a]">
                        {d.open.length}
                      </span>{" "}
                      open
                    </span>
                    <span className="text-taupe">
                      <span className="font-semibold text-emerald-deep">
                        {d.resolved.length}
                      </span>{" "}
                      resolved
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full rounded-full bg-sand">
                    <div
                      className="h-1.5 rounded-full bg-gradient-to-r from-gold to-emerald-deep"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    onClick={() => setViewingDept(d.name)}
                    className="inline-flex items-center gap-1 rounded-md border border-stone-soft px-2 py-1 text-xs font-medium text-taupe transition-colors hover:border-gold/50 hover:text-ink"
                  >
                    <EyeIcon width={12} height={12} />
                    View
                  </button>
                  {isAdmin && (
                    <button
                      onClick={() => {
                        if (
                          window.confirm(
                            `Delete ${d.name}? This also removes its ${d.members.length} member${d.members.length === 1 ? "" : "s"} and returns its open inquiries to the unassigned queue.`
                          )
                        ) {
                          deleteDept.mutate(d.id);
                        }
                      }}
                      disabled={deleteDept.isPending}
                      className="inline-flex items-center gap-1 rounded-md border border-stone-soft px-2 py-1 text-xs font-medium text-taupe transition-colors hover:border-rose-300 hover:text-rose-600"
                      aria-label={`Delete ${d.name}`}
                    >
                      <TrashIcon width={12} height={12} />
                      Delete
                    </button>
                  )}
                </div>
              </div>

              {d.open.length > 0 && (
                <ul className="mt-4 space-y-2 border-t border-sand pt-3">
                  {d.open.slice(0, 3).map((i) => (
                    <li key={i.id} className="flex items-center justify-between gap-2 text-sm">
                      <span className="min-w-0 truncate text-taupe">
                        {i.title}
                        <span className="text-taupe/60"> · Unit {i.unitLabel}</span>
                      </span>
                      <InquiryStatusBadge status={i.status} />
                    </li>
                  ))}
                  {d.open.length > 3 && (
                    <li className="text-xs text-taupe/70">
                      +{d.open.length - 3} more open
                    </li>
                  )}
                </ul>
              )}

              {isAdmin && (
                <div className="mt-4 border-t border-sand pt-3">
                  <div className="mb-2 flex items-center justify-between">
                    <p className="text-xs font-semibold uppercase tracking-wide text-taupe/70">
                      Members · {d.members.length}
                    </p>
                    <MemberAddForm department={d.name} invalidate={invalidate} />
                  </div>
                  {d.members.length === 0 ? (
                    <p className="text-xs text-taupe/60">
                      No members yet. Add your first team member.
                    </p>
                  ) : (
                    <ul className="space-y-1.5">
                      {d.members.map((m) => (
                        <MemberRow key={m.id} member={m} invalidate={invalidate} />
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </Card>
          );
        })}
      </div>

      {!isAdmin && (
        <div className="mt-6 flex justify-center">
          <Link
            href="/app/inquiries"
            className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-b from-gold to-gold-strong px-5 py-2.5 text-sm font-semibold text-[#ffffff] shadow-md shadow-gold-strong/30 transition-all hover:brightness-110"
          >
            Update my queue
            <ArrowRightIcon width={15} height={15} />
          </Link>
        </div>
      )}

      {isAdmin && (
        <div className="mt-6">
          <Card title="Awaiting assignment">
            {unassigned.length === 0 ? (
              <p className="text-sm text-taupe/70">
                All inquiries are assigned to a department.
              </p>
            ) : (
              <ul className="divide-y divide-sand">
                {unassigned.map((i) => (
                  <li key={i.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-ink">
                        {i.title}
                      </p>
                      <p className="text-xs text-taupe/70">
                        {i.tenantName} · Unit {i.unitLabel}
                      </p>
                    </div>
                    <Link
                      href="/app/inquiries"
                      className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-emerald-deep hover:text-emerald-light"
                    >
                      Assign now
                      <ArrowRightIcon width={13} height={13} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      )}

      <p className="mt-6 flex items-center gap-1.5 text-xs text-taupe/70">
        <InboxIcon width={13} height={13} />
        Workload updates automatically as inquiries are assigned and resolved.
      </p>

      {viewingDept &&
        (() => {
          const d = byDepartment.find((x) => x.name === viewingDept);
          if (!d) return null;
          return (
            <DetailModal
              title={d.name}
              subtitle="Department details"
              onClose={() => setViewingDept(null)}
              wide
            >
              <div className="grid grid-cols-2 gap-x-6">
                <DetailRow label="Team lead">
                  {d.lead || "Not set"}
                </DetailRow>
                <DetailRow label="Members">{d.members.length}</DetailRow>
                <DetailRow label="Open inquiries">{d.open.length}</DetailRow>
                <DetailRow label="Resolved">{d.resolved.length}</DetailRow>
              </div>
              {d.description && (
                <DetailRow label="About">
                  <p className="leading-relaxed text-taupe">{d.description}</p>
                </DetailRow>
              )}
              <DetailRow label="Team members">
                {d.members.length === 0 ? (
                  <span className="text-taupe">No members yet</span>
                ) : (
                  <ul className="space-y-1.5">
                    {d.members.map((m) => (
                      <li
                        key={m.id}
                        className="flex items-center justify-between rounded-lg bg-sand/60 px-3 py-2"
                      >
                        <span className="font-medium">{m.name}</span>
                        <span className="text-xs text-taupe">{m.email}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </DetailRow>
              <DetailRow label="Open inquiries">
                {d.open.length === 0 ? (
                  <span className="text-taupe">No open inquiries</span>
                ) : (
                  <ul className="space-y-1.5">
                    {d.open.map((i) => (
                      <li key={i.id} className="flex items-center justify-between gap-2 text-sm">
                        <span className="min-w-0 truncate">{i.title}</span>
                        <span className="shrink-0 text-xs text-taupe/70">
                          Unit {i.unitLabel} · {i.status.replace("_", " ")}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </DetailRow>
            </DetailModal>
          );
        })()}
    </div>
  );
}

function MemberRow({
  member,
  invalidate,
}: {
  member: PublicUser;
  invalidate: () => void;
}) {
  const toast = useToast();
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Revealed current password (fetched from the admin-only endpoint).
  const [currentPw, setCurrentPw] = useState<string | null>(null);
  const [loadingPw, setLoadingPw] = useState(false);
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [pwError, setPwError] = useState<string | null>(null);
  const [photo, setPhoto] = useState<string | null>(member.photo);
  const [showPw, setShowPw] = useState(false);
  const [role, setRole] = useState<string>(member.role);

  const update = useMutation({
    mutationFn: (body: Record<string, unknown>) =>
      apiSend<PublicUser>(`/api/users/${member.id}`, "PATCH", body),
    onSuccess: () => {
      toast.success("Member updated.");
      invalidate();
      setEditing(false);
    },
    onError: (err: Error) => setError(err.message),
  });

  const remove = useMutation({
    mutationFn: () => apiSend<PublicUser>(`/api/users/${member.id}`, "DELETE"),
    onSuccess: () => {
      toast.success("Member removed.");
      invalidate();
    },
    onError: (err: Error) => toast.error(err.message),
  });

  function openEdit() {
    setEditing(true);
    setError(null);
    setPwError(null);
    setNewPw("");
    setConfirmPw("");
    setPhoto(member.photo);
    // Fetch the recoverable password so the admin can see it on edit.
    setLoadingPw(true);
    apiGet<{ password: string | null }>(`/api/users/${member.id}`)
      .then((r) => setCurrentPw(r.password))
      .catch(() => setCurrentPw(null))
      .finally(() => setLoadingPw(false));
  }

  function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setPwError(null);
    const wantsChange = newPw !== "" || confirmPw !== "";
    if (wantsChange) {
      if (newPw.length < 6 || confirmPw.length < 6) {
        setPwError("Password must be at least 6 characters.");
        return;
      }
      if (newPw !== confirmPw) {
        setPwError("The two passwords do not match.");
        return;
      }
    }
    const form = new FormData(e.currentTarget);
    const body: Record<string, unknown> = {
      name: form.get("name"),
      email: form.get("email"),
    };
    if (role !== member.role) body.role = role;
    if (photo !== member.photo) body.photo = photo;
    if (wantsChange) body.password = newPw;
    update.mutate(body);
  }

  if (editing) {
    return (
      <li className="rounded-lg border border-gold/30 bg-sand/40 p-3">
        <form onSubmit={save} className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <label className="text-xs font-medium text-taupe sm:col-span-2">
            Photo
            <div className="mt-1">
              <AvatarUpload value={photo} onChange={setPhoto} />
            </div>
          </label>
          <label className="text-xs font-medium text-taupe">
            Name
            <input name="name" required defaultValue={member.name} className={inputCls} />
          </label>
          <label className="text-xs font-medium text-taupe">
            Email
            <input name="email" type="email" required defaultValue={member.email} className={inputCls} />
          </label>
          <label className="text-xs font-medium text-taupe">
            Role
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className={inputCls}
            >
              <option value="department_manager">Department manager</option>
              <option value="department_worker">Worker</option>
            </select>
            <span className="mt-0.5 block text-[11px] text-taupe/60">
              Managers assign workers and approve their work; workers do the assigned jobs.
            </span>
          </label>
          <div className="rounded-lg border border-stone-soft bg-white/70 p-3 sm:col-span-2">
            <p className="text-xs font-semibold text-ink">Current password</p>
            <div className="mt-1 flex items-center gap-2">
              <input
                readOnly
                value={
                  loadingPw
                    ? "Loading…"
                    : currentPw
                      ? showPw
                        ? currentPw
                        : "•".repeat(Math.min(currentPw.length, 12))
                      : "Not stored - set a new password below"
                }
                className={`${inputCls} bg-sand/40`}
                aria-label="Current password"
              />
              {currentPw && (
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  className="shrink-0 rounded-lg border border-stone-soft bg-white px-2.5 py-2 text-xs font-medium text-taupe hover:text-ink"
                  aria-label={showPw ? "Hide password" : "Show password"}
                >
                  {showPw ? "Hide" : "Show"}
                </button>
              )}
            </div>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <label className="text-xs font-medium text-taupe">
                New password
                <PasswordInput
                  name="password"
                  minLength={6}
                  placeholder="Leave blank to keep current"
                  className="mt-1"
                  value={newPw}
                  onValueChange={setNewPw}
                />
              </label>
              <label className="text-xs font-medium text-taupe">
                Confirm new password
                <PasswordInput
                  name="confirmPassword"
                  minLength={6}
                  placeholder="Type the new password again"
                  className="mt-1"
                  value={confirmPw}
                  onValueChange={setConfirmPw}
                />
              </label>
            </div>
            {pwError && <p className="mt-2 text-xs text-rose-600">{pwError}</p>}
          </div>
          {error && <p className="text-xs text-rose-600 sm:col-span-2">{error}</p>}
          <div className="flex gap-2 sm:col-span-2">
            <button type="submit" disabled={update.isPending} className={btnPrimary}>
              {update.isPending ? "Saving…" : "Save changes"}
            </button>
            <button type="button" onClick={() => setEditing(false)} className={btnGhost}>
              Cancel
            </button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li className="flex items-center justify-between gap-2 rounded-lg bg-white/60 px-3 py-2">
      <div className="flex min-w-0 items-center gap-2.5">
        {member.photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={member.photo}
            alt=""
            className="h-8 w-8 shrink-0 rounded-full border border-stone-soft object-cover"
          />
        ) : (
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold/15 text-xs font-bold text-gold-strong">
            {member.name.charAt(0)}
          </span>
        )}
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 truncate text-sm font-medium text-ink">
            {member.name}
            <span
              className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                member.role === "department_manager"
                  ? "bg-gold/15 text-gold-strong"
                  : "bg-sand text-taupe"
              }`}
            >
              {member.role === "department_manager" ? "Manager" : "Worker"}
            </span>
          </p>
          <p className="truncate text-xs text-taupe/70">{member.email}</p>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <button
          onClick={openEdit}
          className="inline-flex items-center gap-1 rounded-md border border-stone-soft px-2 py-1 text-xs font-medium text-taupe transition-colors hover:border-gold/50 hover:text-ink"
        >
          <PencilIcon width={11} height={11} />
          Edit
        </button>
        <button
          onClick={() => {
            if (window.confirm(`Remove ${member.name} from the team?`)) {
              remove.mutate();
            }
          }}
          className="inline-flex items-center gap-1 rounded-md border border-stone-soft px-2 py-1 text-xs font-medium text-taupe transition-colors hover:border-rose-300 hover:text-rose-600"
          aria-label={`Remove ${member.name}`}
        >
          <TrashIcon width={11} height={11} />
          Delete
        </button>
      </div>
    </li>
  );
}

function MemberAddForm({
  department,
  invalidate,
}: {
  department: string;
  invalidate: () => void;
}) {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [pwError, setPwError] = useState<string | null>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const [role, setRole] = useState<string>("department_manager");

  const create = useMutation({
    mutationFn: (body: Record<string, unknown>) =>
      apiSend<PublicUser>("/api/users", "POST", body),
    onSuccess: () => {
      toast.success("Member added.");
      invalidate();
      setOpen(false);
    },
    onError: (err: Error) => setError(err.message),
  });

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setPwError(null);
    if (password.length < 6 || confirm.length < 6) {
      setPwError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirm) {
      setPwError("The two passwords do not match.");
      return;
    }
    const form = new FormData(e.currentTarget);
    create.mutate({
      name: form.get("name"),
      email: form.get("email"),
      password,
      photo,
      department,
      role,
    });
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1 rounded-md bg-ink px-2 py-1 text-xs font-medium text-gold-light hover:bg-ink-soft"
      >
        <UserPlusIcon width={12} height={12} />
        Add member
      </button>
    );
  }

  return (
    <form
      onSubmit={submit}
      className="rounded-lg border border-gold/30 bg-sand/40 p-3"
    >
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <label className="text-xs font-medium text-taupe sm:col-span-2">
          Photo
          <div className="mt-1">
            <AvatarUpload value={photo} onChange={setPhoto} />
          </div>
        </label>
        <label className="text-xs font-medium text-taupe">
          Name
          <input name="name" required className={inputCls} placeholder="Jane Smith" />
        </label>
        <label className="text-xs font-medium text-taupe">
          Email
          <input name="email" type="email" required className={inputCls} placeholder="jane@buildingos.app" />
        </label>
        <label className="text-xs font-medium text-taupe">
          Role
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className={inputCls}
          >
            <option value="department_manager">Department manager</option>
            <option value="department_worker">Worker</option>
          </select>
        </label>
        <label className="text-xs font-medium text-taupe">
          Password
          <PasswordInput
            name="password"
            required
            minLength={6}
            placeholder="At least 6 characters"
            className="mt-1"
            value={password}
            onValueChange={setPassword}
          />
        </label>
        <label className="text-xs font-medium text-taupe">
          Confirm password
          <PasswordInput
            name="confirmPassword"
            required
            minLength={6}
            placeholder="Type it again"
            className="mt-1"
            value={confirm}
            onValueChange={setConfirm}
          />
        </label>
        {pwError && <p className="text-xs text-rose-600 sm:col-span-2">{pwError}</p>}
        {error && <p className="text-xs text-rose-600 sm:col-span-2">{error}</p>}
        <div className="flex gap-2 sm:col-span-2">
          <button type="submit" disabled={create.isPending} className={btnPrimary}>
            {create.isPending ? "Adding…" : "Add member"}
          </button>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              setError(null);
            }}
            className={btnGhost}
          >
            Cancel
          </button>
        </div>
      </div>
    </form>
  );
}
