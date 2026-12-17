"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { Department, MaintenanceRequest, Resident } from "@/lib/types";
import { btnGhost, btnPrimary, inputCls } from "@/components/ui";
import { useToast } from "@/components/toast";
import { apiSend } from "@/lib/api";
import { qk, useUsers } from "@/lib/queries";

export default function AddMaintenanceForm({
  residents,
  departments,
  onClose,
}: {
  residents: Resident[];
  departments: Department[];
  onClose: () => void;
}) {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const [dept, setDept] = useState("unassigned");
  const { data: allUsers = [] } = useUsers();
  const workers = allUsers.filter(
    (u) => u.role === "department_worker" && u.department === dept
  );

  const create = useMutation({
    mutationFn: (body: Record<string, unknown>) =>
      apiSend<MaintenanceRequest>("/api/maintenance", "POST", body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: qk.maintenance });
      toast.success("Maintenance request filed.");
      onClose();
    },
    onError: (err: Error) => setError(err.message),
  });

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = new FormData(e.currentTarget);
    const workerId = form.get("assigneeId");
    create.mutate({
      residentId: form.get("residentId"),
      title: form.get("title"),
      description: form.get("description"),
      department: form.get("department"),
      assigneeId:
        typeof workerId === "string" && workerId !== "unassigned"
          ? workerId
          : null,
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mb-6 rounded-xl border border-gold/30 bg-sand/50 p-5"
    >
      <h3 className="mb-4 text-sm font-semibold text-ink">
        New maintenance request
      </h3>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="text-xs font-medium text-taupe">
          Resident
          <select name="residentId" required className={inputCls}>
            <option value="">Select resident…</option>
            {residents.map((r) => (
              <option key={r.id} value={r.id}>
                {r.firstName} {r.lastName}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs font-medium text-taupe">
          Title
          <input name="title" required className={inputCls} placeholder="Leaky faucet" />
        </label>
        <label className="text-xs font-medium text-taupe sm:col-span-2">
          Description
          <textarea
            name="description"
            required
            rows={2}
            className={inputCls}
            placeholder="Describe the issue…"
          />
        </label>
        <label className="text-xs font-medium text-taupe">
          Department
          <select
            name="department"
            className={inputCls}
            defaultValue="unassigned"
            onChange={(e) => setDept(e.target.value)}
          >
            <option value="unassigned">Unassigned</option>
            {departments.map((d) => (
              <option key={d.id} value={d.name}>
                {d.name}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs font-medium text-taupe">
          Assign worker
          <select name="assigneeId" className={inputCls} defaultValue="unassigned">
            <option value="unassigned">Unassigned</option>
            {workers.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      {error && <p className="mt-3 text-sm text-rose-600">{error}</p>}
      <div className="mt-4 flex gap-2">
        <button type="submit" disabled={create.isPending} className={btnPrimary}>
          {create.isPending ? "Saving…" : "Create request"}
        </button>
        <button type="button" onClick={onClose} className={btnGhost}>
          Cancel
        </button>
      </div>
    </form>
  );
}
