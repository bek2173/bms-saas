"use client";

import { useMemo, useState, useRef } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  INSPECTION_FREQUENCIES,
  CHECKLIST_ITEM_STATUSES,
  type RoomInspection,
  type ChecklistItemStatus,
} from "@/lib/types";
import { Card, btnGhost, btnPrimary, inputCls } from "@/components/ui";
import { selectCls } from "@/components/data-toolbar";
import DetailModal, { DetailRow } from "@/components/detail-modal";
import { downloadCsv } from "@/lib/csv";
import { apiSend } from "@/lib/api";
import { roomInspections, useRoomInspections, useUnits } from "@/lib/queries";
import { EyeIcon, TrashIcon, CameraIcon, CheckIcon } from "@/components/icons";
import { useToast } from "@/components/toast";
import { useDropzone } from "react-dropzone";

const STATUS_STYLES: Record<RoomInspection["status"], string> = {
  pending: "bg-slate-100 text-slate-700",
  in_progress: "bg-amber-100 text-amber-800",
  completed: "bg-emerald-100 text-emerald-800",
};

const ITEM_STATUS_STYLES: Record<ChecklistItemStatus, string> = {
  pending: "bg-slate-100 text-slate-600",
  pass: "bg-emerald-100 text-emerald-700",
  fail: "bg-rose-100 text-rose-700",
  na: "bg-blue-50 text-blue-600",
};

const ITEM_STATUS_ICONS: Record<ChecklistItemStatus, string> = {
  pending: "—",
  pass: "✓",
  fail: "✗",
  na: "N/A",
};

export default function ChecklistView({ user }: { user: { id: string; name: string; role: string; department: string | null } }) {
  const toast = useToast();
  const queryClient = useQueryClient();
  const { data: inspections = [], isLoading } = useRoomInspections();
  const { data: units = [] } = useUnits();

  const isSuperAdmin = user.role === "super_admin";
  const isManager = user.role === "department_manager";

  const [frequencyFilter, setFrequencyFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [viewing, setViewing] = useState<RoomInspection | null>(null);

  const invalidate = () => queryClient.invalidateQueries({ queryKey: roomInspections });

  const remove = useMutation({
    mutationFn: (id: string) => apiSend<RoomInspection>(`/api/inspections/rooms/${id}`, "DELETE"),
    onSuccess: () => { toast.success("Checklist deleted."); invalidate(); },
    onError: (err: Error) => toast.error(err.message),
  });

  const unitMap = useMemo(() => {
    const m: Record<string, { number: string; building: string }> = {};
    for (const u of units) m[u.id] = { number: u.number, building: u.building };
    return m;
  }, [units]);

  const visible = useMemo(() => {
    let list = [...inspections].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    if (frequencyFilter !== "all") list = list.filter((i) => i.frequency === frequencyFilter);
    if (statusFilter !== "all") list = list.filter((i) => i.status === statusFilter);
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter((i) => {
        const unit = unitMap[i.unitId];
        return (
          (unit?.number ?? "").toLowerCase().includes(q) ||
          i.building.toLowerCase().includes(q) ||
          i.createdBy.toLowerCase().includes(q) ||
          i.notes.toLowerCase().includes(q) ||
          i.items.some((it) => it.department.toLowerCase().includes(q))
        );
      });
    }
    if (!isSuperAdmin) {
      list = list.filter((i) =>
        i.items.some((it) => it.department === user.department) || i.createdBy === user.name
      );
    }
    return list;
  }, [inspections, frequencyFilter, statusFilter, query, unitMap, isSuperAdmin, user]);

  function exportCsv() {
    downloadCsv(
      "room-inspections.csv",
      ["id", "building", "unit", "frequency", "status", "created_by", "completed_at"],
      visible.map((i) => {
        const unit = unitMap[i.unitId];
        return [i.id, i.building, unit?.number ?? i.unitId, i.frequency, i.status, i.createdBy, i.completedAt ?? ""];
      })
    );
  }

  function getProgress(item: RoomInspection) {
    const done = item.items.filter((i) => i.status !== "pending").length;
    return { done, total: item.items.length, pct: item.items.length ? Math.round((done / item.items.length) * 100) : 0 };
  }

  if (isLoading) return <p className="py-8 text-center text-sm text-taupe/70">Loading checklists…</p>;

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">Room Inspections</h1>
          <p className="mt-1 text-sm text-taupe">
            Go through a checklist of departments for each room — plumbing, electrical, HVAC, security, IT…
          </p>
        </div>
        <button onClick={() => setShowForm((v) => !v)} className={btnPrimary}>
          {showForm ? "Close" : "New checklist"}
        </button>
      </div>

      {showForm && (
        <NewChecklistForm
          user={user}
          units={units}
          unitMap={unitMap}
          onClose={() => setShowForm(false)}
        />
      )}

      <div className="mb-4 flex flex-wrap gap-2">
        {(["all", ...INSPECTION_FREQUENCIES] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFrequencyFilter(f)}
            className={`rounded-full px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
              frequencyFilter === f
                ? "bg-ink text-gold-light"
                : "bg-white text-taupe ring-1 ring-stone-soft hover:bg-sand/60"
            }`}
          >
            {f}
          </button>
        ))}
        <span className="mx-1 w-px bg-stone-soft" />
        {(["all", "in_progress", "completed", "pending"] as const).map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`rounded-full px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
              statusFilter === s
                ? "bg-ink text-gold-light"
                : "bg-white text-taupe ring-1 ring-stone-soft hover:bg-sand/60"
            }`}
          >
            {s.replace("_", " ")}
          </button>
        ))}
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search buildings, units, departments…"
          className={`${inputCls} max-w-xs`}
        />
        <button onClick={exportCsv} className={btnGhost}>Export CSV</button>
      </div>

      {visible.length === 0 ? (
        <Card>
          <p className="py-6 text-center text-sm text-taupe/70">No room inspection checklists yet. Create one above.</p>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {visible.map((inspection) => {
            const unit = unitMap[inspection.unitId];
            const prog = getProgress(inspection);
            const failedCount = inspection.items.filter((i) => i.status === "fail").length;
            return (
              <div
                key={inspection.id}
                className="group rounded-2xl border border-stone-soft bg-white p-5 transition-all hover:shadow-lg hover:shadow-gold/10"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-semibold text-ink">
                      {inspection.building} / Unit {unit?.number ?? inspection.unitId}
                    </p>
                    <div className="mt-1 flex items-center gap-2">
                      <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium capitalize ${STATUS_STYLES[inspection.status]}`}>
                        {inspection.status.replace("_", " ")}
                      </span>
                      <span className="rounded-full bg-sand px-2 py-0.5 text-xs font-medium text-taupe capitalize">
                        {inspection.frequency}
                      </span>
                      {failedCount > 0 && (
                        <span className="rounded-full bg-rose-100 px-2 py-0.5 text-xs font-medium text-rose-600">
                          {failedCount} failed
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setViewing(inspection)}
                      className="inline-flex items-center gap-1 rounded-md border border-stone-soft px-2 py-1 text-xs font-medium text-taupe transition-colors hover:border-gold/50 hover:text-ink"
                    >
                      <EyeIcon width={12} height={12} /> View
                    </button>
                    {(isSuperAdmin || isManager) && (
                      <button
                        onClick={() => {
                          if (window.confirm("Delete this checklist?")) remove.mutate(inspection.id);
                        }}
                        className="inline-flex items-center gap-1 rounded-md border border-stone-soft px-2 py-1 text-xs font-medium text-taupe transition-colors hover:border-rose-300 hover:text-rose-600"
                      >
                        <TrashIcon width={12} height={12} />
                      </button>
                    )}
                  </div>
                </div>

                {/* Progress bar */}
                <div className="mt-3">
                  <div className="mb-1 flex justify-between text-xs text-taupe">
                    <span>{prog.done}/{prog.total} departments checked</span>
                    <span>{prog.pct}%</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-sand">
                    <div
                      className="h-1.5 rounded-full bg-gradient-to-r from-emerald-deep to-emerald-light transition-all"
                      style={{ width: `${prog.pct}%` }}
                    />
                  </div>
                </div>

                {/* Mini status chips */}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {inspection.items.map((item) => (
                    <span
                      key={item.id}
                      className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-medium ${ITEM_STATUS_STYLES[item.status]}`}
                      title={item.department}
                    >
                      <span className="text-[10px]">{ITEM_STATUS_ICONS[item.status]}</span>
                      {item.department}
                    </span>
                  ))}
                </div>

                <p className="mt-2 text-[11px] text-taupe/60">
                  Created by {inspection.createdBy}
                  {inspection.completedAt && ` · Completed ${new Date(inspection.completedAt).toLocaleDateString()}`}
                </p>
              </div>
            );
          })}
        </div>
      )}

      {viewing && (
        <ChecklistDetail
          inspection={viewing}
          user={user}
          unitMap={unitMap}
          onClose={() => setViewing(null)}
        />
      )}
    </div>
  );
}

/* ─── New Checklist Form ─── */

function NewChecklistForm({
  user,
  units,
  unitMap,
  onClose,
}: {
  user: { id: string; name: string; role: string };
  units: { id: string; number: string; building: string }[];
  unitMap: Record<string, { number: string; building: string }>;
  onClose: () => void;
}) {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const [photos, setPhotos] = useState<string[]>([]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { "image/*": [".jpeg", ".jpg", ".png", ".webp"] },
    maxFiles: 6,
    maxSize: 3 * 1024 * 1024,
    onDrop: (accepted) => {
      for (const file of accepted) {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === "string") {
            setPhotos((prev) => [...prev, String(reader.result)].slice(0, 6));
          }
        };
        reader.readAsDataURL(file);
      }
    },
  });

  const create = useMutation({
    mutationFn: (body: Record<string, unknown>) =>
      apiSend<RoomInspection>("/api/inspections/rooms", "POST", body),
    onSuccess: () => {
      toast.success("Checklist created!");
      queryClient.invalidateQueries({ queryKey: roomInspections });
      onClose();
    },
    onError: (err: Error) => setError(err.message),
  });

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = new FormData(e.currentTarget);
    const unitId = String(form.get("unitId"));
    const unit = unitMap[unitId];
    create.mutate({
      unitId,
      building: unit?.building ?? "",
      frequency: form.get("frequency"),
      notes: form.get("notes") || "",
      photos,
    });
  }

  return (
    <form onSubmit={submit} className="mb-6 rounded-2xl border border-gold/30 bg-sand/50 p-5">
      <h3 className="mb-4 text-sm font-semibold text-ink">New room inspection checklist</h3>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="text-xs font-medium text-taupe">
          Unit
          <select name="unitId" required className={inputCls}>
            <option value="">Select unit…</option>
            {units.map((u) => (
              <option key={u.id} value={u.id}>Unit {u.number} (Building {u.building})</option>
            ))}
          </select>
        </label>
        <label className="text-xs font-medium text-taupe">
          Inspection frequency
          <select name="frequency" required className={inputCls}>
            {INSPECTION_FREQUENCIES.map((f) => (
              <option key={f} value={f}>{f.charAt(0).toUpperCase() + f.slice(1)}</option>
            ))}
          </select>
        </label>
      </div>
      <label className="mt-3 block text-xs font-medium text-taupe">
        Notes (optional)
        <textarea name="notes" rows={2} className={`mt-1 ${inputCls}`} placeholder="Any general notes for this inspection…" />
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
            {isDragActive ? "Drop photos here…" : "Drag & drop or click to attach photos (max 6, 3MB each)"}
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
          {create.isPending ? "Creating…" : "Create checklist"}
        </button>
        <button type="button" onClick={onClose} className={btnGhost}>Cancel</button>
      </div>
    </form>
  );
}

/* ─── Checklist Detail / Edit Modal ─── */

function ChecklistDetail({
  inspection: initial,
  user,
  unitMap,
  onClose,
}: {
  inspection: RoomInspection;
  user: { id: string; name: string; role: string; department: string | null };
  unitMap: Record<string, { number: string; building: string }>;
  onClose: () => void;
}) {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [inspection, setInspection] = useState(initial);
  const [failPhotos, setFailPhotos] = useState<Record<string, string[]>>({});
  const isSuperAdmin = user.role === "super_admin";
  const isManager = user.role === "department_manager";

  const invalidate = () => queryClient.invalidateQueries({ queryKey: roomInspections });

  const updateItem = useMutation({
    mutationFn: (body: Record<string, unknown>) =>
      apiSend<RoomInspection>(`/api/inspections/rooms/${inspection.id}`, "PATCH", body),
    onSuccess: (updated) => {
      setInspection(updated);
      invalidate();
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const unit = unitMap[inspection.unitId];

  return (
    <DetailModal
      title={`${inspection.building} / Unit ${unit?.number ?? inspection.unitId}`}
      subtitle={`${inspection.frequency} inspection · ${inspection.status.replace("_", " ")}`}
      onClose={onClose}
    >
      <DetailRow label="Created by">{inspection.createdBy}</DetailRow>
      <DetailRow label="Created at">{new Date(inspection.createdAt).toLocaleString()}</DetailRow>
      {inspection.completedAt && (
        <DetailRow label="Completed">{new Date(inspection.completedAt).toLocaleString()}</DetailRow>
      )}
      {inspection.notes && <DetailRow label="Notes">{inspection.notes}</DetailRow>}

      <div className="mt-6">
        <h4 className="mb-3 text-sm font-semibold text-ink">Department Checklist</h4>
        <div className="space-y-3">
          {inspection.items.map((item) => {
            const canEdit = isSuperAdmin || isManager || item.department === user.department;
            return (
              <div
                key={item.id}
                className="rounded-xl border border-stone-soft bg-white p-4"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-ink">{item.department}</p>
                    {item.inspectedBy && (
                      <p className="text-xs text-taupe/60">
                        Checked by {item.inspectedBy} {item.inspectedAt && `· ${new Date(item.inspectedAt).toLocaleString()}`}
                      </p>
                    )}
                  </div>
                  <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${ITEM_STATUS_STYLES[item.status]}`}>
                    {ITEM_STATUS_ICONS[item.status]} {item.status === "na" ? "N/A" : item.status}
                  </span>
                </div>

                {canEdit && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {CHECKLIST_ITEM_STATUSES.map((s) => (
                      <button
                        key={s}
                        onClick={() => {
                          const update: Record<string, unknown> = {
                            itemId: item.id,
                            status: s,
                            inspectedBy: user.name,
                          };
                          // Attach photos if marking as failed
                          if (s === "fail" && failPhotos[item.id]?.length) {
                            update.itemPhotos = failPhotos[item.id];
                          }
                          updateItem.mutate(update);
                          if (s === "fail") setFailPhotos((p) => ({ ...p, [item.id]: [] }));
                        }}
                        disabled={updateItem.isPending || item.status === s}
                        className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                          item.status === s
                            ? `${ITEM_STATUS_STYLES[s]} ring-1 ring-current`
                            : "bg-sand text-taupe hover:bg-stone-soft"
                        }`}
                      >
                        {ITEM_STATUS_ICONS[s]} {s === "na" ? "N/A" : s}
                      </button>
                    ))}
                  </div>
                )}

                {/* Photo upload only when preparing to mark as failed */}
                {canEdit && item.status !== "fail" && (
                  <div className="mt-3">
                    <label className="mb-1 block text-[11px] font-medium text-taupe/70">Attach photos if failing (optional)</label>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      multiple
                      className="text-xs text-taupe/60 file:mr-2 file:rounded-md file:border-0 file:bg-sand file:px-2 file:py-1 file:text-xs file:font-medium file:text-taupe hover:file:bg-stone-soft"
                      onChange={(e) => {
                        const files = Array.from(e.target.files || []);
                        const readers = files.map((f) => new Promise<string>((resolve) => {
                          const r = new FileReader();
                          r.onload = () => resolve(String(r.result));
                          r.readAsDataURL(f);
                        }));
                        Promise.all(readers).then((result) => {
                          setFailPhotos((p) => ({
                            ...p,
                            [item.id]: [...(p[item.id] || []), ...result].slice(0, 4),
                          }));
                        });
                      }}
                    />
                    {failPhotos[item.id]?.length ? (
                      <div className="mt-1 flex flex-wrap gap-1">
                        {failPhotos[item.id].map((src, i) => (
                          <div key={i} className="relative h-10 w-10 overflow-hidden rounded border border-stone-soft">
                            <img src={src} alt="" className="h-full w-full object-cover" />
                            <button
                              onClick={() => setFailPhotos((p) => ({
                                ...p,
                                [item.id]: (p[item.id] || []).filter((_, j) => j !== i),
                              }))}
                              className="absolute -top-0.5 -right-0.5 flex h-3 w-3 items-center justify-center rounded-full bg-rose-500 text-[8px] text-white"
                            >✕</button>
                          </div>
                        ))}
                      </div>
                    ) : null}
                  </div>
                )}

                {item.photos.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {item.photos.map((src, i) => (
                      <a key={i} href={src} target="_blank" rel="noopener noreferrer" className="block h-16 w-16 overflow-hidden rounded-lg border border-stone-soft">
                        <img src={src} alt="" className="h-full w-full object-cover" />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </DetailModal>
  );
}
