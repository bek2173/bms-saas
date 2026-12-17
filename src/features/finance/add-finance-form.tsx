"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { btnGhost, btnPrimary, inputCls } from "@/components/ui";
import { useToast } from "@/components/toast";
import { apiSend } from "@/lib/api";
import { qk } from "@/lib/queries";
import type { FinanceRecord } from "@/lib/types";

export default function AddFinanceForm({ onClose }: { onClose: () => void }) {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);

  const create = useMutation({
    mutationFn: (body: Record<string, unknown>) =>
      apiSend<FinanceRecord>("/api/finance", "POST", body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: qk.finance });
      toast.success("Billing month added.");
      onClose();
    },
    onError: (err: Error) => setError(err.message),
  });

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = new FormData(e.currentTarget);
    create.mutate({
      month: form.get("month"),
      rentDue: Number(form.get("rentDue")),
      waterElectricity: Number(form.get("waterElectricity")),
      dueDate: form.get("dueDate"),
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mb-6 rounded-xl border border-gold/30 bg-sand/50 p-5"
    >
      <h3 className="mb-4 text-sm font-semibold text-ink">Add billing month</h3>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <label className="text-xs font-medium text-taupe">
          Month (YYYY-MM)
          <input
            name="month"
            required
            pattern="\d{4}-\d{2}"
            placeholder="2025-10"
            className={inputCls}
          />
        </label>
        <label className="text-xs font-medium text-taupe">
          Rent due ($)
          <input
            name="rentDue"
            type="number"
            min={0}
            required
            className={inputCls}
          />
        </label>
        <label className="text-xs font-medium text-taupe">
          Utilities ($)
          <input
            name="waterElectricity"
            type="number"
            min={0}
            required
            className={inputCls}
          />
        </label>
        <label className="text-xs font-medium text-taupe">
          Due date
          <input name="dueDate" type="date" required className={inputCls} />
        </label>
      </div>
      {error && <p className="mt-3 text-sm text-rose-600">{error}</p>}
      <div className="mt-4 flex gap-2">
        <button type="submit" disabled={create.isPending} className={btnPrimary}>
          {create.isPending ? "Saving…" : "Add month"}
        </button>
        <button type="button" onClick={onClose} className={btnGhost}>
          Cancel
        </button>
      </div>
    </form>
  );
}
