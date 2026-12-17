"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { btnPrimary, inputCls } from "@/components/ui";
import { PlusIcon } from "@/components/icons";
import { useToast } from "@/components/toast";
import { apiSend } from "@/lib/api";
import { qk } from "@/lib/queries";
import type { Department } from "@/lib/types";

export default function AddDepartmentForm() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const create = useMutation({
    mutationFn: (body: Record<string, unknown>) =>
      apiSend<Department>("/api/departments", "POST", body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: qk.departments });
      queryClient.invalidateQueries({ queryKey: qk.inquiries });
      toast.success("Department created.");
      setOpen(false);
    },
    onError: (err: Error) => setError(err.message),
  });

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = new FormData(e.currentTarget);
    create.mutate({
      name: form.get("name"),
      description: form.get("description"),
      lead: form.get("lead"),
    });
  }

  return (
    <div className="flex items-center gap-2">
      {!open && (
        <button onClick={() => setOpen(true)} className={btnPrimary}>
          <PlusIcon width={15} height={15} />
          Add department
        </button>
      )}
      {open && (
        <form
          onSubmit={handleSubmit}
          className="w-full rounded-2xl border border-stone-soft bg-white p-5 shadow-sm"
        >
          <p className="mb-4 text-sm font-semibold text-ink">
            New department
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <label className="text-xs font-medium text-taupe">
              Department name
              <input
                name="name"
                required
                placeholder="e.g. Pest Control"
                className={`${inputCls} mt-1.5`}
              />
            </label>
            <label className="text-xs font-medium text-taupe">
              Team lead (optional)
              <input
                name="lead"
                placeholder="e.g. Alex Rivera"
                className={`${inputCls} mt-1.5`}
              />
            </label>
            <label className="text-xs font-medium text-taupe">
              Description (optional)
              <input
                name="description"
                placeholder="What this team handles"
                className={`${inputCls} mt-1.5`}
              />
            </label>
          </div>
          {error && (
            <p className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-600">
              {error}
            </p>
          )}
          <div className="mt-4 flex gap-2">
            <button
              type="submit"
              disabled={create.isPending}
              className={btnPrimary}
            >
              {create.isPending ? "Creating..." : "Create department"}
            </button>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setError(null);
              }}
              className="rounded-lg border border-stone-soft bg-white px-4 py-2 text-sm font-medium text-taupe transition-colors hover:border-gold/50 hover:text-ink"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
